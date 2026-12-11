/** Phone actions: take one immutable host/online snapshot, verify its identity across
 * every async boundary, and always persist under the captured thread (never a live selection). */
import * as db from './db.js';
import { getSTContext, getActiveCharacterState, getActiveUserPersona, getActiveWorldInfoEntries, getRecentSTFloors } from './stBridge.js';
import { readBaiBaiOfflineContext } from './baibaiBridge.js';
import { chatCompletion, createEmbedding, createSpeech } from './apiClient.js';
import * as prompt from './promptBuilder.js';

const emptyOnline = () => ({ messages: [], onlineMemories: [], moments: [], diaries: [], newspapers: [], phoneChecks: [] });
const noBook = () => ({ available: false, chatMatched: false, coverage: { complete: false, missingAiFloors: [] }, formattedContext: '' });
const noWorld = () => ({ bookNames: [], entries: [] });
const userName = s => s.settings.userExtras?.nicknameOverride?.trim() || s.userPersona.name || 'User';
const changed = () => Object.assign(new Error('酒馆聊天、身份或当前剧情已切换；未把结果写入新会话。请重新操作。'), { code: 'CSY_CONTEXT_CHANGED' });
export function makeScope(ch, persona) {
    if (!ch?.connected || !ch.chatId || !ch.charKey || ['st_none', 'standalone_demo'].includes(ch.charKey)) return '';
    return JSON.stringify([ch.charKey, String(ch.chatId), String(persona?.personaKey || persona?.name || 'User')]);
}
export function makeThreadScope(scopeKey, contactId = '') {
    if (!scopeKey) return '';
    const cid = String(contactId || '').trim();
    if (!cid || cid === '__host__') return scopeKey;
    try {
        const parts = JSON.parse(scopeKey);
        if (Array.isArray(parts) && parts.length === 3) return JSON.stringify([...parts, cid]);
    } catch { /* fallback */ }
    return scopeKey;
}
function hostIdentity() {
    const charState = getActiveCharacterState();
    const userPersona = getActiveUserPersona();
    return { charState, userPersona, scopeKey: makeScope(charState, userPersona) };
}
function blank(id) {
    return {
        ...id,
        ...emptyOnline(),
        contacts: [],
        activeContact: null,
        hostContactHidden: false,
        threadKey: id.scopeKey || '',
        displayName: id.charState?.name || '未选择酒馆角色',
        charExtra: structuredClone(db.DEFAULT_CHAR_EXTRA),
        baibai: noBook(),
        worldInfo: noWorld(),
        recentStFloors: [],
        effectiveOfflineMode: 'none',
    };
}
const floorSignature = list => JSON.stringify(list.map(f => [f.floor, f.name, f.text]));
function asRecord(raw, fallback) {
    const v = prompt.parseJsonSafe(raw, fallback);
    return v && typeof v === 'object' && !Array.isArray(v) ? v : fallback;
}

export class PhoneController {
    constructor({ fetchImpl = globalThis.fetch } = {}) {
        this.fetchImpl = fetchImpl;
        this.listeners = new Set();
        this.ticket = 0;
        this.epoch = 0;
        this.active = null;
        this.activeContactId = '';
        this.state = { ...blank(hostIdentity()), settings: structuredClone(db.DEFAULT_SETTINGS), busy: false, busyLabel: '' };
    }
    subscribe(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
    emit() { for (const fn of this.listeners) fn(this.state); }
    destroy() { this.active?.abort(); this.epoch++; this.ticket++; this.listeners.clear(); }
    assertScope(key = this.state.scopeKey) {
        if (!key) throw new Error('请先在酒馆打开一个角色或群组的聊天，再使用小手机。');
        if (hostIdentity().scopeKey !== key) throw changed();
        return key;
    }
    observeHost() {
        const id = hostIdentity();
        if (id.scopeKey !== this.state.scopeKey) {
            this.ticket++; this.epoch++; this.active?.abort();
            this.activeContactId = '';
            this.state = { ...this.state, ...blank(id) };
            this.emit();
        }
    }
    async snapshot(id, query, { offline = true } = {}) {
        const settings = await db.getSettings();
        const key = id.scopeKey;
        if (hostIdentity().scopeKey !== key) throw changed();
        if (!key) return { ...blank(id), settings };
        const allContacts = await db.getContacts(key);
        const hostMeta = allContacts.find(c => c.isHostDefault) || null;
        const contacts = allContacts.filter(c => !c.isHostDefault);
        const hostContactHidden = Boolean(hostMeta?.hidden);
        let activeContact = null;
        if (this.activeContactId && this.activeContactId !== '__host__') {
            activeContact = contacts.find(c => c.id === this.activeContactId) || null;
        }
        if (!activeContact && hostContactHidden && contacts.length > 0) {
            activeContact = contacts[0];
            this.activeContactId = activeContact.id;
        }
        const threadKey = makeThreadScope(key, activeContact?.id || '');
        const displayName = activeContact
            ? (activeContact.alias?.trim() || activeContact.name)
            : (hostMeta?.alias?.trim() || id.charState.name);
        const sync = settings.sync;
        const host = getSTContext();
        const preferNative = sync.offlineSource === 'st_native';
        const wantsBaiBai = offline && !preferNative && sync.includeBaiBaiBook !== false;
        const baibai = wantsBaiBai ? readBaiBaiOfflineContext(id.charState.chatId, {
            expectedGroupId: id.charState.groupId || '', expectedCharacterName: id.charState.isGroup ? '' : host?.name2,
            expectedChatLength: Array.isArray(host?.chat) ? host.chat.length : undefined,
        }) : noBook();
        const baibaiActive = Boolean(baibai.available && baibai.chatMatched);
        // When BaiBaiBook is selected but not enabled/detected, automatically fall back to current ST floors (hidden & Regex filtered).
        const fallbackToNative = wantsBaiBai && !baibai.available;
        const floorLimit = Math.max(0, Number(sync.stRecentFloorsCount ?? 6));
        const shouldReadFloors = offline && (
            (preferNative && sync.includeStRecentFloors !== false)
            || fallbackToNative
            || (!preferNative && sync.includeStRecentFloors)
        );
        const recentStFloors = shouldReadFloors
            ? getRecentSTFloors(floorLimit || (fallbackToNative ? 6 : 0), { applyRegex: sync.applyStRegex !== false })
            : [];
        const effectiveOfflineMode = !offline ? 'none'
            : (preferNative ? (shouldReadFloors ? 'st_native' : 'none')
                : (baibaiActive ? 'baibai' : (fallbackToNative ? 'st_native_fallback' : (shouldReadFloors ? 'st_native' : 'none'))));
        const [baseCharExtra, messages, onlineMemories, moments, diaries, newspapers, phoneChecks] = await Promise.all([
            db.getCharExtra(id.charState.charKey), db.getMessages(threadKey), db.getOnlineMemories(threadKey), db.getMoments(key), db.getDiaries(threadKey), db.getNewspapers(threadKey), db.getPhoneChecks(threadKey),
        ]);
        const charExtra = activeContact
            ? {
                ...db.DEFAULT_CHAR_EXTRA,
                lifeProfile: activeContact.lifeProfile || '',
                onlineExtraLore: activeContact.onlineExtraLore || '',
                voiceId: activeContact.voiceId || '',
                bubbleColor: activeContact.bubbleColor || '#6366f1',
                remarkName: activeContact.alias || '',
            }
            : baseCharExtra;
        if (hostIdentity().scopeKey !== key) throw changed();
        const search = [query ?? '', ...messages.slice(-4).map(m => m.content), ...recentStFloors.slice(-3).map(f => f.text)].join('\n').slice(-12000);
        const worldInfo = offline && sync.includeStWorldInfo ? await getActiveWorldInfoEntries({ queryText: search }) : noWorld();
        if (hostIdentity().scopeKey !== key) throw changed();
        return { ...id, settings, contacts, activeContact, hostContactHidden, threadKey, displayName, charExtra, messages, onlineMemories, moments, diaries, newspapers, phoneChecks, recentStFloors, baibai, worldInfo, effectiveOfflineMode };
    }
    async refreshAll() {
        this.observeHost();
        const t = ++this.ticket;
        try {
            const data = await this.snapshot(hostIdentity());
            if (t === this.ticket) { this.state = { ...this.state, ...data }; this.emit(); }
        } catch (e) { if (e.code !== 'CSY_CONTEXT_CHANGED') throw e; this.observeHost(); }
        return this.state;
    }
    async run(label, query, work, { offline = true, key = this.state.scopeKey } = {}) {
        this.assertScope(key);
        if (this.active) throw new Error('小手机正在处理上一项操作，请稍候。');
        const abort = new AbortController();
        const epoch = this.epoch;
        const id = hostIdentity();
        this.active = abort;
        this.state = { ...this.state, busy: true, busyLabel: label }; this.emit();
        try {
            const s = await this.snapshot(id, query, { offline });
            const expectedContactId = this.activeContactId;
            const stamp = floorSignature(s.recentStFloors);
            const guard = () => {
                if (epoch !== this.epoch || abort.signal.aborted || hostIdentity().scopeKey !== key || this.activeContactId !== expectedContactId) throw changed();
                if (offline && s.recentStFloors.length > 0 && floorSignature(getRecentSTFloors(Math.max(1, Number(s.settings.sync.stRecentFloorsCount ?? 6) || 6), { applyRegex: s.settings.sync.applyStRegex !== false })) !== stamp) throw changed();
            };
            const guardedFetch = async (url, init = {}) => {
                guard();
                const signal = init.signal && typeof AbortSignal.any === 'function' ? AbortSignal.any([init.signal, abort.signal]) : (init.signal || abort.signal);
                const fn = this.fetchImpl;
                const response = await fn.call(globalThis, url, { ...init, signal });
                guard(); return response;
            };
            const model = async (role, messages, maxTokens) => {
                guard();
                const r = await chatCompletion({ settings: s.settings, role, messages, maxTokens, signal: abort.signal, fetchImpl: guardedFetch });
                guard(); return r;
            };
            const base = async (queryText, ch = s.charState, contactOverride = s.activeContact, phoneGroup = null) => {
                let vector = null;
                if (s.settings.embeddingApi.enabled && s.onlineMemories.length && queryText?.trim()) {
                    try { vector = await createEmbedding(s.settings, queryText, guardedFetch); } catch { guard(); }
                }
                guard();
                return prompt.buildCharacterBasePrompt({ charState: ch, charExtra: s.charExtra, activeContact: contactOverride, phoneGroup, userPersona: s.userPersona, userExtras: s.settings.userExtras,
                    worldInfoEntries: s.worldInfo.entries, baibaiContext: s.baibai, recentStFloors: s.recentStFloors, settings: s.settings,
                    recalledOnlineMemories: prompt.recallOnlineMemories({ memories: s.onlineMemories, queryText, queryEmbedding: vector, limit: s.settings.sync.onlineMemoryRecallCount }),
                });
            };
            guard();
            return await work({ s, key, threadKey: s.threadKey, base, model, guard, guardedFetch });
        } finally {
            this.active = null;
            this.state = { ...this.state, busy: false, busyLabel: '' };
            this.emit();
            await this.refreshAll();
        }
    }
    async selectContact(contactId = '') {
        this.assertScope(this.state.scopeKey);
        const nextId = String(contactId || '');
        if (nextId !== this.activeContactId) {
            this.ticket++; this.epoch++; this.active?.abort();
            this.activeContactId = nextId;
        }
        return this.refreshAll();
    }
    async addContact(input, { select = true } = {}) {
        const scope = this.assertScope(this.state.scopeKey);
        const record = await db.saveContact(scope, input);
        if (select) {
            this.ticket++; this.epoch++; this.active?.abort();
            this.activeContactId = record.id;
        }
        await this.refreshAll();
        return record;
    }
    async updateContact(contactId, patch) {
        const scope = this.assertScope(this.state.scopeKey);
        const all = await db.getContacts(scope);
        const existing = all.find(c => c.id === contactId);
        if (!existing) throw new Error('找不到该联系人。');
        const updated = await db.saveContact(scope, { ...existing, ...patch, id: existing.id });
        await this.refreshAll();
        return updated;
    }
    async deleteContact(contactId) {
        const scope = this.assertScope(this.state.scopeKey);
        await db.deleteContact(contactId);
        await db.clearCharData(makeThreadScope(scope, contactId));
        if (this.activeContactId === contactId) {
            this.ticket++; this.epoch++; this.active?.abort();
            this.activeContactId = '';
        }
        await this.refreshAll();
    }
    async setHostContactHidden(hidden) {
        const scope = this.assertScope(this.state.scopeKey);
        const all = await db.getContacts(scope);
        const existing = all.find(c => c.isHostDefault);
        await db.saveContact(scope, {
            ...(existing || {}),
            id: existing?.id || db.genId('host'),
            name: this.state.charState.name || '酒馆角色',
            isHostDefault: true,
            source: 'host',
            hidden: Boolean(hidden),
        });
        if (hidden && (!this.activeContactId || this.activeContactId === '__host__')) {
            const firstCustom = all.find(c => !c.isHostDefault);
            if (firstCustom) this.activeContactId = firstCustom.id;
        }
        await this.refreshAll();
    }
    async importContactsFromBaiBai() {
        const scope = this.assertScope(this.state.scopeKey);
        const s = await this.snapshot(hostIdentity());
        const npcs = Array.isArray(s.baibai?.snapshot?.npcs) ? s.baibai.snapshot.npcs : [];
        if (!npcs.length) throw new Error('柏宝书当前快照里还没有已记录的 NPC。');
        const existingNames = new Set(s.contacts.map(c => c.name.trim().toLowerCase()));
        const added = [];
        for (const npc of npcs) {
            const name = String(npc?.name || '').trim();
            if (!name || existingNames.has(name.toLowerCase())) continue;
            const persona = [npc.relation && `关系：${npc.relation}`, npc.affinityNote].filter(Boolean).join('；');
            const rec = await db.saveContact(scope, { name, persona, source: 'baibai' });
            existingNames.add(name.toLowerCase());
            added.push(rec);
        }
        await this.refreshAll();
        return added;
    }
    async scanContactsFromHost() {
        return this.run('正在从剧情与卡片识别角色…', '', async ({ s, key, model, guard }) => {
            const floors = getRecentSTFloors(10, { applyRegex: s.settings.sync.applyStRegex !== false });
            const existingNames = s.contacts.map(c => c.name);
            const msgs = prompt.buildContactScanMessages({ charState: s.charState, recentStFloors: floors, existingNames });
            const r = await model('sub', msgs, 650);
            const parsed = asRecord(r.content, { contacts: [] });
            const list = Array.isArray(parsed.contacts) ? parsed.contacts : [];
            const seen = new Set(existingNames.map(n => n.trim().toLowerCase()));
            const added = [];
            guard();
            for (const item of list.slice(0, 8)) {
                const name = String(item?.name || '').trim();
                if (!name || seen.has(name.toLowerCase())) continue;
                const rec = await db.saveContact(key, { name, persona: String(item?.persona || '').trim(), source: 'ai_scan' });
                seen.add(name.toLowerCase());
                added.push(rec);
            }
            return added;
        }, { offline: true });
    }
    async sendUserMessage(content, { type = 'text', meta = {}, speaker = '', scopeKey = this.state.scopeKey } = {}) {
        const text = String(content ?? '').trim(); if (!text) return null;
        this.assertScope(scopeKey);
        const threadKey = makeThreadScope(scopeKey, this.activeContactId);
        const msg = await db.addMessage(threadKey, { role: 'user', type, content: text, meta });
        await this.refreshAll();
        if (this.state.scopeKey === scopeKey && this.state.settings.behavior.autoReplyOnSend && !this.active) await this.triggerCharReply(speaker, scopeKey);
        return msg;
    }
    async triggerCharReply(speaker = '', key = this.state.scopeKey) {
        const query = this.state.messages.slice(-4).map(m => m.content).join(' ');
        return this.run('正在等角色回复…', query, async ({ s, threadKey, base, model, guard }) => {
            let ch = s.charState;
            let contactForPrompt = s.activeContact;
            let phoneGroup = null;
            let speakerName = s.displayName;
            let speakerKey = s.activeContact?.id || ch.avatar || '';

            if (s.activeContact?.kind === 'group') {
                const memberContacts = s.activeContact.members
                    .map(mid => s.contacts.find(c => c.id === mid && c.kind === 'contact'))
                    .filter(Boolean);
                const chosen = speaker ? memberContacts.find(m => m.id === speaker) : memberContacts[0];
                if (!chosen) throw new Error('该手机群聊没有可发言的联系人成员，请先添加成员。');
                contactForPrompt = chosen;
                phoneGroup = { name: s.activeContact.name, memberNames: memberContacts.map(m => m.alias || m.name) };
                speakerName = chosen.alias || chosen.name;
                speakerKey = chosen.id;
            } else if (!s.activeContact && ch.isGroup) {
                const members = ch.groupMembers.filter(m => !m.disabled);
                const member = speaker ? members.find(m => m.avatar === speaker) : members[0];
                if (!member) throw new Error('群聊没有可回复的成员，请选择一位已启用的角色。');
                ch = { ...ch, ...member, name: member.name, groupName: ch.name, scenario: member.scenario || '' };
                speakerName = member.name;
                speakerKey = member.avatar || '';
            }
            const sys = await base(query, ch, contactForPrompt, phoneGroup);
            const msgs = prompt.buildOnlineChatMessages({ systemPrompt: sys, onlineMessages: s.messages, contextCount: s.settings.sync.onlineContextCount });
            if (msgs.at(-1).role !== 'user') msgs.push({ role: 'user', content: '请主动发一条自然的线上消息。' });
            const r = await model('main', msgs);
            let innerVoice = '';
            if (s.settings.behavior.enableInnerVoice) {
                try { innerVoice = (await model('sub', prompt.buildInnerVoiceMessages({ charName: speakerName, userName: userName(s), recentOnlineMessages: s.messages, latestReply: r.content }), 220)).content; }
                catch { guard(); /* Optional: a missing sub API must not erase a valid main reply. */ }
            }
            guard(); return db.addMessage(threadKey, { role: 'assistant', type: 'text', content: r.content, innerVoice, meta: { model: r.model, speakerName, speakerKey } });
        }, { key });
    }
    async archiveOnlineMemory(lastN = 20) {
        return this.run('正在归档线上聊天…', '', async ({ s, threadKey, model, guard, guardedFetch }) => {
            const archived = new Set(s.onlineMemories.flatMap(m => m.sourceMsgIds || []));
            const online = s.messages.filter(m => ['assistant', 'user'].includes(m.role) && !archived.has(m.id)).slice(0, Math.max(1, Math.min(80, lastN)));
            if (!online.length) throw new Error('没有尚待归档的线上消息。');
            const r = await model('sub', prompt.buildOnlineMemorySummaryMessages({ charName: s.displayName, userName: userName(s), onlineMessages: online }), 600);
            const item = asRecord(r.content, { title: '线上对话归档', content: r.content });
            let embedding = null;
            if (s.settings.embeddingApi.enabled) {
                try { embedding = await createEmbedding(s.settings, `${item.title || ''} ${item.content || r.content}`, guardedFetch); } catch { guard(); }
            }
            guard(); return db.addOnlineMemory(threadKey, { title: item.title, mood: item.mood, content: item.content || r.content, sourceMsgIds: online.map(m => m.id), embedding });
        }, { offline: false });
    }
    async generateMoment() {
        const q = '朋友圈 近况 日常';
        return this.run('正在刷动态…', q, async ({ s, key, base, model, guard }) => {
            const msgs = prompt.buildMomentMessages({ baseSystemPrompt: await base(q), charName: s.displayName, recentOnlineMessages: s.messages });
            const r = await model('sub', msgs, 450); const x = asRecord(r.content, { content: r.content });
            guard(); return db.saveMoment(key, { content: x.content || r.content, location: x.location, mood: x.mood, authorName: s.displayName });
        });
    }
    async commentOnMoment(id, text) {
        const q = String(text ?? '').trim(); if (!q) return null;
        return this.run('正在等评论回复…', q, async ({ s, key, base, model, guard }) => {
            const moment = s.moments.find(m => m.id === id); if (!moment) throw new Error('此动态已不存在。');
            const comments = [...moment.comments, { author: userName(s), text: q, createdAt: Date.now() }];
            await db.saveMoment(key, { ...moment, comments }); guard();
            const msgs = prompt.buildMomentCommentReplyMessages({ baseSystemPrompt: await base(q), charName: s.displayName, userName: userName(s), momentContent: moment.content, userComment: q });
            const r = await model('sub', msgs, 220); guard();
            return db.saveMoment(key, { ...moment, comments: [...comments, { author: s.displayName, text: r.content, createdAt: Date.now() }] });
        });
    }
    async generateNewspaperOrDream(kind = 'newspaper') {
        const q = kind === 'dream' ? '昨晚 梦境' : '昨日 发生';
        return this.run('正在写这一期…', q, async ({ s, threadKey, base, model, guard }) => {
            const msgs = prompt.buildNewspaperOrDreamMessages({ baseSystemPrompt: await base(q), kind, charName: s.displayName, userName: userName(s), recentOnlineMessages: s.messages });
            const r = await model('sub', msgs, 900); const x = asRecord(r.content, {});
            guard(); return db.saveNewspaper(threadKey, { kind, title: x.title || (kind === 'dream' ? '清醒梦' : '昨日小报'), content: x.content || r.content });
        });
    }
    async generatePhoneCheck() {
        const q = '备忘录 搜索 草稿';
        return this.run('正在生成虚构的手机片段…', q, async ({ s, threadKey, base, model, guard }) => {
            const msgs = prompt.buildCheckPhoneMessages({ baseSystemPrompt: await base(q), charName: s.displayName, userName: userName(s), recentOnlineMessages: s.messages });
            const r = await model('sub', msgs, 700); const x = asRecord(r.content, { summary: r.content });
            guard(); return db.savePhoneCheck(threadKey, x);
        });
    }
    async submitDiary(text) {
        const q = String(text ?? '').trim(); if (!q) throw new Error('请先写一段日记。');
        return this.run('正在等日记回信…', q, async ({ s, threadKey, base, model, guard }) => {
            const msgs = prompt.buildDiaryReplyMessages({ baseSystemPrompt: await base(q), charName: s.displayName, userName: userName(s), userEntry: q });
            const r = await model('main', msgs, 700); guard(); return db.saveDiary(threadKey, { userEntry: q, charReply: r.content });
        });
    }
    async speakMessage(id) {
        return this.run('正用独立语音 API 合成…', '', async ({ s, guardedFetch, guard }) => {
            const m = s.messages.find(x => x.id === id && x.role === 'assistant'); if (!m) throw new Error('找不到这条角色消息。');
            const speakerContact = m.meta?.speakerKey ? s.contacts.find(c => c.id === m.meta.speakerKey) : null;
            const voiceId = speakerContact?.voiceId || s.charExtra.voiceId;
            const audio = await createSpeech(s.settings, m.content, voiceId, guardedFetch);
            guard(); return audio;
        }, { offline: false });
    }
}
