import * as db from './db.js';
import { getSTContext, getActiveCharacterState, getActiveUserPersona, getRecentSTFloors, getActiveWorldInfoEntries } from './stBridge.js';
import { readBaiBaiOfflineContext } from './baibaiBridge.js';
import { readMyriadKnotsOfflineContext } from './myriadKnotsBridge.js';
import { makeScope, makeThreadScope } from './phoneController.js';
import { scopeNames, scopedStorage } from './originalStorage.js';
import { stripChainOfThought, sanitizeChatJsonPayload, extractChainOfThought, normalizeChatJsonPayloadForFolding } from './originalNetwork.js';
import { resolveEffectiveCustomPrompt, applyCustomPromptToMessages } from './originalCustomPromptEngine.js';
import { buildEndpointUrl } from './apiClient.js';

const bounded = (s, n) => String(s ?? '').slice(0, n);
const MAX_OFFLINE_FLOOR_CHARS = 200000;
const stripHtmlNoise = s => String(s ?? '').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '').trim();
const PROACTIVE_MAX_TOKENS_FLOOR = 10000;
const PROACTIVE_MAX_CONCURRENCY = 3;

function detectTruncation(data) {
    const openaiReason = data?.choices?.[0]?.finish_reason;
    const anthropicReason = data?.stop_reason;
    const geminiReason = data?.candidates?.[0]?.finishReason;
    const finishReason = String(openaiReason || anthropicReason || geminiReason || '').trim();
    const lower = finishReason.toLowerCase();
    const truncated = lower === 'length' || lower === 'max_tokens';
    return { truncated, finishReason };
}

function extractAssistantReply(data, shouldStripCot) {
    const { truncated, finishReason } = detectTruncation(data);
    const cloned = structuredClone(data);
    const payload = shouldStripCot
        ? sanitizeChatJsonPayload(cloned)
        : normalizeChatJsonPayloadForFolding(cloned);

    let raw = '';
    let thinking = '';

    const choiceMsg = payload?.choices?.[0]?.message;
    if (choiceMsg) {
        if (!shouldStripCot && typeof choiceMsg.reasoning_content === 'string') {
            thinking = choiceMsg.reasoning_content.trim();
        }
        if (typeof choiceMsg.content === 'string') {
            raw = choiceMsg.content;
        } else if (Array.isArray(choiceMsg.content)) {
            raw = choiceMsg.content
                .map(part => (typeof part === 'string' ? part : (typeof part?.text === 'string' ? part.text : '')))
                .join('');
        }
    } else if (Array.isArray(payload?.content)) {
        const thinkParts = [];
        const textParts = [];
        for (const part of payload.content) {
            if (!part) continue;
            if (part.type === 'thinking' || part.type === 'redacted_thinking') {
                if (!shouldStripCot && (part.thinking || part.text)) {
                    thinkParts.push(String(part.thinking || part.text).trim());
                }
            } else if (typeof part.text === 'string') {
                textParts.push(part.text);
            }
        }
        raw = textParts.join('');
        if (!shouldStripCot && thinkParts.length) thinking = thinkParts.join('\n\n');
    } else if (Array.isArray(payload?.candidates?.[0]?.content?.parts)) {
        const thinkParts = [];
        const textParts = [];
        for (const part of payload.candidates[0].content.parts) {
            if (!part) continue;
            if (part.thought) {
                if (!shouldStripCot && typeof part.text === 'string') thinkParts.push(part.text.trim());
            } else if (typeof part.text === 'string') {
                textParts.push(part.text);
            }
        }
        raw = textParts.join('');
        if (!shouldStripCot && thinkParts.length) thinking = thinkParts.join('\n\n');
    }

    const extracted = extractChainOfThought(raw);
    const content = (shouldStripCot ? stripChainOfThought(raw) : extracted.content).trim();
    if (!shouldStripCot && extracted.thinking) {
        thinking = [thinking, extracted.thinking].filter(Boolean).join('\n\n').trim();
    }
    return {
        content,
        thinking: shouldStripCot ? '' : thinking,
        truncated,
        finishReason,
    };
}

function todayKey(now = Date.now()) {
    const d = new Date(now);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function parseJson(raw) {
    if (!raw || typeof raw !== 'string') return null;
    try {
        return JSON.parse(raw);
    } catch {
        return null;
    }
}

/**
 * Resolves the phone's independently configured Main/Sub API from scoped localStorage
 * (and falls back to db.getSettings() if the user saved via extension settings).
 * NEVER uses SillyTavern's built-in generation API.
 */
export async function resolvePhoneLlmConfig({ account, scopeKey, preferSubApi = false, storage = globalThis.localStorage } = {}) {
    const settings = await db.getSettings();
    let mainCfg = null;
    let subCfg = null;

    if (storage && account && scopeKey) {
        try {
            const names = await scopeNames(account, scopeKey);
            const scoped = scopedStorage(storage, names, true).facade;
            const rawMainPrimary = parseJson(scoped.getItem('os_main_chat_provider_config'));
            const rawMainFallback = parseJson(scoped.getItem('os_api_config'));
            const rawMain = (rawMainPrimary?.baseUrl && rawMainPrimary?.model) ? rawMainPrimary : rawMainFallback;
            if (rawMain?.baseUrl && rawMain?.model) {
                const rawMaxTokens = Number(rawMain.maxTokens ?? rawMain.max_tokens);
                mainCfg = {
                    baseUrl: String(rawMain.baseUrl).trim(),
                    apiKey: String(rawMain.apiKey || '').trim(),
                    model: String(rawMain.model).trim(),
                    temperature: Number.isFinite(Number(rawMain.temperature)) ? Number(rawMain.temperature) : 0.82,
                    maxTokens: Number.isFinite(rawMaxTokens) && rawMaxTokens > 0 ? rawMaxTokens : undefined,
                };
            }
            const rawSubPool = parseJson(scoped.getItem('os_sub_api_pool'));
            const activePoolItem = Array.isArray(rawSubPool) ? rawSubPool.find(x => x && x.enabled !== false && x.config?.baseUrl && x.config?.model) : null;
            const rawSub = activePoolItem?.config || parseJson(scoped.getItem('os_sub_api_config'));
            if (rawSub?.baseUrl && rawSub?.model) {
                const rawMaxTokens = Number(rawSub.maxTokens ?? rawSub.max_tokens);
                subCfg = {
                    baseUrl: String(rawSub.baseUrl).trim(),
                    apiKey: String(rawSub.apiKey || '').trim(),
                    model: String(rawSub.model).trim(),
                    temperature: Number.isFinite(Number(rawSub.temperature)) ? Number(rawSub.temperature) : 0.8,
                    maxTokens: Number.isFinite(rawMaxTokens) && rawMaxTokens > 0 ? rawMaxTokens : undefined,
                };
            } else {
                const sbUrl = scoped.getItem('sub_api_base_url');
                const sbModel = scoped.getItem('sub_api_model');
                if (sbUrl && sbModel) {
                    subCfg = {
                        baseUrl: String(sbUrl).trim(),
                        apiKey: String(scoped.getItem('sub_api_key') || '').trim(),
                        model: String(sbModel).trim(),
                        temperature: 0.8,
                    };
                }
            }
        } catch {
            // fallback to db settings below
        }
    }

    if (!mainCfg && settings.mainApi?.baseUrl && settings.mainApi?.model) {
        const mainMax = Number(settings.mainApi.maxTokens);
        mainCfg = {
            baseUrl: settings.mainApi.baseUrl.trim(),
            apiKey: (settings.mainApi.apiKey || '').trim(),
            model: settings.mainApi.model.trim(),
            temperature: Number(settings.mainApi.temperature ?? 0.82),
            maxTokens: Number.isFinite(mainMax) && mainMax > 0 ? mainMax : undefined,
        };
    }
    if (!subCfg && settings.subApi?.enabled && settings.subApi?.baseUrl && settings.subApi?.model) {
        const subMax = Number(settings.subApi.maxTokens);
        subCfg = {
            baseUrl: settings.subApi.baseUrl.trim(),
            apiKey: (settings.subApi.apiKey || '').trim(),
            model: settings.subApi.model.trim(),
            temperature: Number(settings.subApi.temperature ?? 0.8),
            maxTokens: Number.isFinite(subMax) && subMax > 0 ? subMax : undefined,
        };
    }

    return preferSubApi ? (subCfg || mainCfg) : (mainCfg || subCfg);
}

/**
 * Lists all candidate characters for the current Tavern chat (excluding preset-sully-v2
 * and respecting host contact hidden state) along with their autonomy enabled status.
 */
export async function getAutonomyCharactersForScope(scopeKey) {
    const char = getActiveCharacterState();
    const [settings, contacts, extra] = await Promise.all([
        db.getSettings(),
        scopeKey ? db.getContacts(scopeKey) : Promise.resolve([]),
        char?.charKey ? db.getCharExtra(char.charKey) : Promise.resolve(db.DEFAULT_CHAR_EXTRA),
    ]);
    const allowedMap = settings.autonomy?.allowedCharMap && typeof settings.autonomy.allowedCharMap === 'object'
        ? settings.autonomy.allowedCharMap
        : {};
    const hostMeta = contacts.find(c => c.isHostDefault);
    const customContacts = contacts.filter(c => !c.isHostDefault && c.kind !== 'group');
    const list = [];

    const isAllowed = (id, isDefaultFirst = false) => {
        const key = `${scopeKey || 'global'}::${id}`;
        if (Object.prototype.hasOwnProperty.call(allowedMap, key)) return Boolean(allowedMap[key]);
        if (Object.prototype.hasOwnProperty.call(allowedMap, id)) return Boolean(allowedMap[id]);
        return isDefaultFirst;
    };

    if (char?.usable && !char.isGroup && !hostMeta?.hidden) {
        const id = 'st:host';
        list.push({
            id,
            name: hostMeta?.alias?.trim() || char.name,
            avatar: char.avatarUrl || '',
            persona: [char.description, char.personality, char.scenario, char.systemPrompt, extra?.lifeProfile, extra?.onlineExtraLore].filter(Boolean).join('\n'),
            enabled: isAllowed(id, true),
        });
    }

    if (char?.usable && char.isGroup) {
        char.groupMembers.forEach((m, idx) => {
            const id = 'st:member:' + m.avatar;
            list.push({
                id,
                name: m.name,
                avatar: m.avatar ? '/characters/' + encodeURIComponent(m.avatar) : '',
                persona: [m.description, m.personality, m.scenario].filter(Boolean).join('\n'),
                enabled: isAllowed(id, idx === 0),
            });
        });
    }

    customContacts.forEach((c, idx) => {
        const id = 'st:npc:' + c.id;
        list.push({
            id,
            name: c.alias?.trim() || c.name,
            avatar: c.avatarUrl || '',
            persona: [c.persona, c.lifeProfile, c.onlineExtraLore].filter(Boolean).join('\n'),
            enabled: isAllowed(id, list.length === 0 && idx === 0),
        });
    });

    return list;
}

async function readRecentScopedMessages(names, charId, limit = 10) {
    if (typeof indexedDB === 'undefined') return [];
    const dbName = names.scope + 'AetherOS_Data';
    return new Promise(resolve => {
        const req = indexedDB.open(dbName);
        req.onerror = () => resolve([]);
        req.onsuccess = () => {
            const idb = req.result;
            if (!idb.objectStoreNames.contains('messages')) {
                idb.close();
                resolve([]);
                return;
            }
            try {
                const tx = idb.transaction('messages', 'readonly');
                const getAll = tx.objectStore('messages').getAll();
                getAll.onsuccess = () => {
                    const all = Array.isArray(getAll.result) ? getAll.result : [];
                    const filtered = all
                        .filter(m => m && m.charId === charId && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
                        .sort((a, b) => Number(a.timestamp || 0) - Number(b.timestamp || 0));
                    idb.close();
                    resolve(filtered.slice(-limit));
                };
                getAll.onerror = () => { idb.close(); resolve([]); };
            } catch {
                idb.close();
                resolve([]);
            }
        };
    });
}

async function writeProactiveMessageToOriginalDb({ names, charCard, content, thinking = '', truncated = false, backendMessageId, timestamp }) {
    if (typeof indexedDB === 'undefined') return false;
    const dbName = names.scope + 'AetherOS_Data';

    // Open the scoped AetherOS_Data directly so this works even when the phone iframe is closed!
    return new Promise((resolve, reject) => {
        const req = indexedDB.open(dbName);
        req.onerror = () => reject(req.error || new Error('Failed to open scoped AetherOS_Data'));
        req.onsuccess = () => {
            const idb = req.result;
            const stores = ['messages', 'scheduled_messages', 'characters'].filter(s => idb.objectStoreNames.contains(s));
            if (!stores.includes('messages') && !stores.includes('scheduled_messages')) {
                idb.close();
                resolve(false);
                return;
            }
            const tx = idb.transaction(stores, 'readwrite');
            if (stores.includes('characters')) {
                const cStore = tx.objectStore('characters');
                const getReq = cStore.get(charCard.id);
                getReq.onsuccess = () => {
                    // Preserve user-customized character name/avatar/persona if the card already exists
                    if (getReq.result) return;
                    cStore.put({
                        createdAt: timestamp,
                        id: charCard.id,
                        name: charCard.name,
                        avatar: charCard.avatar || '',
                        description: charCard.persona || '',
                        persona: charCard.persona || '',
                        runtimeProfile: 'message',
                    });
                };
            }
            if (stores.includes('scheduled_messages')) {
                tx.objectStore('scheduled_messages').put({
                    id: `scheduled:${backendMessageId}`,
                    charId: charCard.id,
                    role: 'assistant',
                    type: 'text',
                    content,
                    dueAt: timestamp,
                    createdAt: timestamp,
                    identityId: 'identity_default',
                    metadata: {
                        source: 'st_floor_proactive',
                        interaction: 'proactive',
                        backendMessageId,
                        ...(thinking ? { thinking } : {}),
                        ...(truncated ? { truncated: true } : {}),
                    },
                });
            } else {
                tx.objectStore('messages').add({
                    charId: charCard.id,
                    role: 'assistant',
                    type: 'text',
                    content,
                    timestamp,
                    identityId: 'identity_default',
                    metadata: {
                        source: 'st_floor_proactive',
                        interaction: 'proactive',
                        backendMessageId,
                        ...(thinking ? { thinking } : {}),
                        ...(truncated ? { truncated: true } : {}),
                    },
                });
            }
            tx.oncomplete = () => { idb.close(); resolve(true); };
            tx.onerror = () => { idb.close(); resolve(false); };
        };
    });
}

export class FloorProactiveEngine {
    constructor({ account, ui, fetchImpl = globalThis.fetch, randomFn = Math.random } = {}) {
        this.account = account || 'default-user';
        this.ui = ui;
        this.fetchImpl = fetchImpl;
        this.randomFn = randomFn;
        this.processedFloorKeys = new Set();
        this.inFlight = false;
        this.pendingRecheck = false;
        this.debounceTimer = null;
        this.recheckTimer = null;
    }

    destroy() {
        clearTimeout(this.debounceTimer);
        clearTimeout(this.recheckTimer);
        this.pendingRecheck = false;
    }

    onSTEvent(ev) {
        const ctx = getSTContext();
        const types = ctx?.eventTypes;
        if (!types) return;
        const triggerEvents = new Set([
            types.CHARACTER_MESSAGE_RENDERED,
            types.MESSAGE_RECEIVED,
            types.GENERATION_ENDED,
        ].filter(Boolean));
        if (!triggerEvents.has(ev?.event)) return;

        clearTimeout(this.debounceTimer);
        this.debounceTimer = setTimeout(() => {
            this.checkAndTriggerLatestFloor().catch(err => {
                console.warn('[csy-st] Floor proactive check failed:', err?.message || err);
            });
        }, 380);
    }

    async checkAndTriggerLatestFloor({ force = false } = {}) {
        if (this.inFlight) {
            this.pendingRecheck = true;
            return [{ triggered: false, reason: 'busy' }];
        }
        const ctx = getSTContext();
        if (!ctx || !Array.isArray(ctx.chat) || ctx.chat.length === 0) {
            return [{ triggered: false, reason: 'no_chat' }];
        }
        const charState = getActiveCharacterState();
        const userPersona = getActiveUserPersona();
        const scopeKey = makeScope(charState, userPersona);
        if (!scopeKey) return [{ triggered: false, reason: 'no_scope' }];

        const settings = await db.getSettings();
        const auto = settings.autonomy || db.DEFAULT_SETTINGS.autonomy;
        if (!auto.enabled || !auto.triggerOnFloorRendered) {
            return [{ triggered: false, reason: 'disabled' }];
        }

        // Inspect the newest floor in Tavern's active chat
        const lastIdx = ctx.chat.length - 1;
        const lastMsg = ctx.chat[lastIdx];
        if (!lastMsg || lastMsg.is_user || lastMsg.is_system || lastMsg.extra?.isSmallSys) {
            return [{ triggered: false, reason: 'latest_not_ai_floor' }];
        }

        const swipeId = Number.isInteger(lastMsg.swipe_id) ? lastMsg.swipe_id : 0;
        const rawFloorText = Array.isArray(lastMsg.swipes) && typeof lastMsg.swipes[swipeId] === 'string'
            ? lastMsg.swipes[swipeId]
            : String(lastMsg.mes || '');
        if (!rawFloorText.trim()) return [{ triggered: false, reason: 'empty_floor' }];

        const floorKey = `${scopeKey}::floor:${lastIdx}:swipe:${swipeId}`;

        const candidates = (await getAutonomyCharactersForScope(scopeKey)).filter(c => c.enabled);
        if (candidates.length === 0) {
            return [{ triggered: false, reason: 'no_allowed_character' }];
        }

        const llmCfg = await resolvePhoneLlmConfig({
            account: this.account,
            scopeKey,
            preferSubApi: Boolean(auto.preferSubApi),
        });
        if (!llmCfg?.baseUrl || !llmCfg?.model) {
            return [{ triggered: false, reason: 'no_phone_api_configured' }];
        }

        this.inFlight = true;
        try {
            const now = Date.now();
            const statsMap = auto.runtimeStatsByScope && typeof auto.runtimeStatsByScope === 'object'
                ? { ...auto.runtimeStatsByScope }
                : {};
            const names = await scopeNames(this.account, scopeKey);

            // Build shared offline context once per floor using user's selected Tavern Memory Settings
            const sync = settings.sync;
            const rawSummaryCount = Number(sync.memorySummaryFloorsCount ?? 20);
            const summaryFloorsLimit = Math.max(0, Number.isFinite(rawSummaryCount) ? Math.floor(rawSummaryCount) : 20);
            const wantPlugin = sync.offlineSource !== 'st_native' && sync.includeBaiBaiBook !== false;
            const book = wantPlugin
                ? readBaiBaiOfflineContext(charState.chatId, {
                    expectedGroupId: charState.groupId || '',
                    expectedCharacterName: charState.isGroup ? '' : ctx?.name2,
                    expectedChatLength: ctx?.chat?.length,
                    maxSummaryFloors: summaryFloorsLimit,
                })
                : null;
            const mk = wantPlugin
                ? readMyriadKnotsOfflineContext(charState.chatId, { maxSummaryFloors: summaryFloorsLimit })
                : null;
            const baibaiReady = Boolean(book?.available && book.chatMatched && book.formattedContext);
            const mkReady = Boolean(mk?.available && mk.chatMatched && mk.formattedContext);
            const bookReady = baibaiReady || mkReady;
            const unhiddenFloors = Array.isArray(sync.phoneUnhiddenFloorsByScope?.[scopeKey])
                ? sync.phoneUnhiddenFloorsByScope[scopeKey]
                : [];
            const regexOverrides = sync.phoneRegexOverrides && typeof sync.phoneRegexOverrides === 'object'
                ? sync.phoneRegexOverrides
                : {};
            const floorLimit = sync.sendAllStFloors
                ? Infinity
                : Math.max(0, Number(sync.stRecentFloorsCount ?? 6) || 0);
            const visibleFloors = (floorLimit === Infinity || floorLimit > 0)
                ? getRecentSTFloors(floorLimit, {
                    applyRegex: sync.applyStRegex !== false,
                    regexOverrides,
                    unhiddenFloors,
                    strictVisible: false,
                })
                : [];
            const newestVisible = visibleFloors[visibleFloors.length - 1];
            const latestFloorFilteredText = newestVisible
                ? `[第${newestVisible.floor}楼] ${newestVisible.name}: ${bounded(stripHtmlNoise(newestVisible.text), MAX_OFFLINE_FLOOR_CHARS)}`
                : `[第${lastIdx}楼] ${lastMsg.name || candidates[0].name}: ${bounded(stripHtmlNoise(rawFloorText), MAX_OFFLINE_FLOOR_CHARS)}`;

            const offlineSections = [];
            if (baibaiReady) {
                offlineSections.push('【柏宝书剧情摘要】\n' + bounded(stripHtmlNoise(book.formattedContext), MAX_OFFLINE_FLOOR_CHARS));
            } else if (mkReady) {
                offlineSections.push('【千千结剧情记忆】\n' + bounded(stripHtmlNoise(mk.formattedContext), MAX_OFFLINE_FLOOR_CHARS));
            }
            if (visibleFloors.length) {
                offlineSections.push(
                    (bookReady ? '【酒馆最新实时楼层】\n' : '【酒馆最近楼层正文】\n')
                    + visibleFloors.map(f => `[第${f.floor}楼] ${f.name}: ${bounded(stripHtmlNoise(f.text), MAX_OFFLINE_FLOOR_CHARS)}`).join('\n\n'),
                );
            }
            if (sync.includeStWorldInfo !== false) {
                const wi = await getActiveWorldInfoEntries({ queryText: latestFloorFilteredText.slice(-8000) });
                if (wi.entries.length) {
                    offlineSections.push('相关世界书：\n' + wi.entries.slice(0, 12).map(e => bounded(stripHtmlNoise(e.content), 4000)).join('\n'));
                }
            }

            const userName = userPersona?.name || 'User';
            const endpoint = buildEndpointUrl(llmCfg.baseUrl, '/chat/completions');
            const headers = { 'Content-Type': 'application/json' };
            if (llmCfg.apiKey) headers.Authorization = `Bearer ${llmCfg.apiKey}`;
            const proactiveMaxTokens = Math.max(Number(llmCfg.maxTokens) || 0, PROACTIVE_MAX_TOKENS_FLOOR);

            const results = new Array(candidates.length);
            let statsDirty = false;
            const shouldStripCot = sync.stripChainOfThought !== false;

            const processCandidate = async (targetChar, index) => {
                const charFloorKey = `${floorKey}::${targetChar.id}`;
                const statKey = `${scopeKey}::${targetChar.id}`;
                const prevStat = statsMap[statKey] || { lastAt: 0, day: todayKey(now), todayCount: 0, lastFloorKey: '' };

                if (!force && (this.processedFloorKeys.has(charFloorKey) || prevStat.lastFloorKey === floorKey)) {
                    this.processedFloorKeys.add(charFloorKey);
                    results[index] = { triggered: false, charId: targetChar.id, charName: targetChar.name, reason: 'already_triggered_for_floor' };
                    return;
                }

                const recentOnline = await readRecentScopedMessages(names, targetChar.id, 10);

                // If mode === 'strategy', enforce cooldown, daily limit, probability, and unreplied tolerance per contact
                if (auto.mode === 'strategy' && !force) {
                    const cooldownMs = Math.max(0, Number(auto.cooldownMinutes || 0)) * 60_000;
                    if (cooldownMs > 0 && prevStat.lastAt > 0 && now - prevStat.lastAt < cooldownMs) {
                        results[index] = { triggered: false, charId: targetChar.id, charName: targetChar.name, reason: 'cooldown' };
                        return;
                    }
                    const curDay = todayKey(now);
                    const countToday = prevStat.day === curDay ? Number(prevStat.todayCount || 0) : 0;
                    const dailyLimit = Math.max(1, Number(auto.dailyLimit ?? 20));
                    if (countToday >= dailyLimit) {
                        results[index] = { triggered: false, charId: targetChar.id, charName: targetChar.name, reason: 'daily_limit' };
                        return;
                    }
                    const maxUnreplied = Math.max(1, Number(auto.maxUnrepliedCount ?? 5));
                    let trailingAi = 0;
                    for (let i = recentOnline.length - 1; i >= 0; i--) {
                        if (recentOnline[i].role === 'assistant') trailingAi++;
                        else break;
                    }
                    if (trailingAi >= maxUnreplied) {
                        results[index] = { triggered: false, charId: targetChar.id, charName: targetChar.name, reason: 'unreplied_limit' };
                        return;
                    }
                    const prob = Math.min(100, Math.max(1, Number(auto.triggerProbability ?? 100)));
                    if (prob < 100 && this.randomFn() * 100 > prob) {
                        this.processedFloorKeys.add(charFloorKey);
                        results[index] = { triggered: false, charId: targetChar.id, charName: targetChar.name, reason: 'probability_skip' };
                        return;
                    }
                }

                const sysPrompt = [
                    `你是 ${targetChar.name}。请严格保持你的角色性格与说话语气，在手机聊天软件（Messages）上给 ${userName} 主动发一条简短自然的线上消息。`,
                    targetChar.persona && `【你的角色设定】\n${bounded(targetChar.persona, 3500)}`,
                    userPersona?.personaDescription && `【${userName} 的人设】\n${bounded(userPersona.personaDescription, 1200)}`,
                    offlineSections.length && `【酒馆刚才发生的线下剧情参考（只读）】\n${offlineSections.join('\n\n')}`,
                    `【刚才最新一楼的剧情】\n${latestFloorFilteredText}`,
                    `【要求】\n1. 这是该楼剧情刚结束时你主动在手机上发给 ${userName} 的消息（例如对刚才经历的事延续互动、关心、吐槽、分享念头或日常问候）。\n2. 只输出你发送的消息正文（1~2句自然口语，不要带角色名前缀、引号、旁白动作描写或思考过程）。`,
                ].filter(Boolean).join('\n\n');

                let apiMessages = [
                    { role: 'system', content: sysPrompt },
                    ...recentOnline.slice(-6).map(m => ({ role: m.role, content: bounded(m.content, 400) })),
                    {
                        role: 'user',
                        content: `（系统提示：酒馆第 ${lastIdx} 楼剧情已结束，请以 ${targetChar.name} 的身份主动给 ${userName} 发一条手机消息。）`,
                    },
                ];

                if (settings.customPrompts?.applyToProactive !== false) {
                    const resolvedPrompt = resolveEffectiveCustomPrompt(settings.customPrompts, {
                        scopeKey,
                        charId: targetChar.id,
                        charName: targetChar.name,
                        userName,
                    });
                    if (resolvedPrompt) {
                        const preservedOffline = offlineSections.length
                            ? `【酒馆刚才发生的线下剧情参考（只读）】\n${offlineSections.join('\n\n')}\n\n【刚才最新一楼的剧情】\n${latestFloorFilteredText}`
                            : `【刚才最新一楼的剧情】\n${latestFloorFilteredText}`;
                        apiMessages = applyCustomPromptToMessages(apiMessages, resolvedPrompt, {
                            preservedOfflineContext: preservedOffline,
                        });
                    }
                }

                try {
                    const res = await this.fetchImpl(endpoint, {
                        method: 'POST',
                        headers,
                        credentials: 'omit',
                        redirect: 'error',
                        body: JSON.stringify({
                            model: llmCfg.model,
                            messages: apiMessages,
                            temperature: llmCfg.temperature ?? 0.82,
                            max_tokens: proactiveMaxTokens,
                            stream: false,
                        }),
                    });
                    if (!res.ok) {
                        throw new Error(`HTTP ${res.status}`);
                    }
                    const data = await res.json();
                    const { content: cleanReply, thinking, truncated, finishReason } = extractAssistantReply(data, shouldStripCot);
                    if (truncated) {
                        console.warn(`[csy-st] Proactive reply for ${targetChar.name} was truncated by provider (finish_reason=${finishReason}, requested max_tokens=${proactiveMaxTokens}, model=${llmCfg.model}).`);
                    }
                    if (!cleanReply) {
                        results[index] = {
                            triggered: false,
                            charId: targetChar.id,
                            charName: targetChar.name,
                            reason: truncated ? 'truncated_empty_reply' : 'empty_reply',
                            truncated,
                            finishReason,
                        };
                        return;
                    }

                    // Verify user is still on the same Tavern chat branch before writing
                    if (makeScope(getActiveCharacterState(), getActiveUserPersona()) !== scopeKey) {
                        results[index] = { triggered: false, charId: targetChar.id, charName: targetChar.name, reason: 'scope_changed' };
                        return;
                    }

                    const rawMsgKey = `proactive:${charFloorKey}`;
                    const backendMessageId = `csy-st-v1:${rawMsgKey}`;
                    const ts = Date.now();

                    // Also persist into db.js messages store so seed() includes it if AetherOS_Data wasn't initialized yet
                    // (Skip for native ST group members so individual DM proactive messages don't leak into st:group)
                    if (!targetChar.id.startsWith('st:member:')) {
                        const contactId = targetChar.id.startsWith('st:npc:') ? targetChar.id.slice('st:npc:'.length) : '';
                        const threadKey = makeThreadScope(scopeKey, contactId);
                        await db.addMessage(threadKey, {
                            id: rawMsgKey,
                            role: 'assistant',
                            type: 'text',
                            content: cleanReply,
                            createdAt: ts,
                            meta: {
                                source: 'st_floor_proactive',
                                floor: lastIdx,
                                speakerKey: targetChar.id,
                                ...(thinking ? { thinking } : {}),
                                ...(truncated ? { truncated: true, finishReason } : {}),
                            },
                        });
                    }

                    await writeProactiveMessageToOriginalDb({
                        names,
                        charCard: targetChar,
                        content: cleanReply,
                        thinking,
                        truncated,
                        backendMessageId,
                        timestamp: ts,
                    });

                    this.processedFloorKeys.add(charFloorKey);
                    const curDay = todayKey(ts);
                    const nextCount = (prevStat.day === curDay ? Number(prevStat.todayCount || 0) : 0) + 1;
                    statsMap[statKey] = {
                        lastAt: ts,
                        day: curDay,
                        todayCount: nextCount,
                        lastFloorKey: floorKey,
                        lastPreview: bounded(cleanReply, 60),
                        lastTruncated: truncated,
                        lastFinishReason: finishReason || '',
                    };
                    statsDirty = true;

                    // Notify UI: wake open phone frame immediately or increment unread badge on butterfly orb
                    this.ui?.notifyProactiveMessage?.({
                        charId: targetChar.id,
                        charName: targetChar.name,
                        content: cleanReply,
                        truncated,
                    });

                    results[index] = {
                        triggered: true,
                        charId: targetChar.id,
                        charName: targetChar.name,
                        content: cleanReply,
                        thinking,
                        truncated,
                        finishReason,
                        floor: lastIdx,
                    };
                } catch (err) {
                    console.warn(`[csy-st] Proactive message failed for ${targetChar.name}:`, err?.message || err);
                    results[index] = {
                        triggered: false,
                        charId: targetChar.id,
                        charName: targetChar.name,
                        reason: 'request_failed',
                        error: err?.message || String(err),
                    };
                }
            };

            // Bounded concurrency pool (up to PROACTIVE_MAX_CONCURRENCY) for multi-contact broadcasts
            const workerCount = Math.min(PROACTIVE_MAX_CONCURRENCY, candidates.length);
            let cursor = 0;
            const workers = Array.from({ length: workerCount }, async () => {
                while (cursor < candidates.length) {
                    const idx = cursor++;
                    await processCandidate(candidates[idx], idx);
                }
            });
            await Promise.all(workers);

            if (statsDirty) {
                await db.saveSettings({
                    autonomy: {
                        ...auto,
                        runtimeStatsByScope: statsMap,
                    },
                });
            }

            return results.filter(Boolean);
        } finally {
            this.inFlight = false;
            if (this.pendingRecheck) {
                this.pendingRecheck = false;
                clearTimeout(this.recheckTimer);
                this.recheckTimer = setTimeout(() => {
                    this.checkAndTriggerLatestFloor().catch(err => {
                        console.warn('[csy-st] Pending floor proactive recheck failed:', err?.message || err);
                    });
                }, 120);
            }
        }
    }
}
