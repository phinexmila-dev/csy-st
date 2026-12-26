/**
 * CSY-ST Local Storage Layer (IndexedDB with in-memory fallback for tests)
 * Strictly stores ONLY online phone data & independent API settings.
 * Offline ST/BaiBaiBook plot data is NEVER persisted into onlineMemories.
 */

const DB_NAME = 'csy_st_phone_db_v1';
const DB_VERSION = 2;

const STORES = [
    'settings',
    'charExtras',
    'contacts',
    'messages',
    'onlineMemories',
    'moments',
    'diaries',
    'newspapers',
    'phoneChecks',
];

export const DEFAULT_SETTINGS = {
    id: 'global',
    mainApi: {
        baseUrl: '',
        apiKey: '',
        model: '',
        temperature: 0.85,
        maxTokens: 2048,
    },
    subApi: {
        baseUrl: '',
        apiKey: '',
        model: '',
        temperature: 0.7,
        maxTokens: 1536,
        fallbackToMain: true,
    },
    embeddingApi: {
        enabled: false,
        baseUrl: '',
        apiKey: '',
        model: 'text-embedding-3-small',
    },
    ttsApi: {
        enabled: false,
        provider: 'openai',
        model: 'tts-1',
        baseUrl: '',
        apiKey: '',
        voice: '',
    },
    sync: {
        offlineSource: 'baibai', // 'baibai' (未开启时自动回退酒馆原生楼层) | 'st_native' (酒馆原生上下文含 Regex)
        includeStWorldInfo: true,
        includeBaiBaiBook: true,
        includeStRecentFloors: true,
        sendAllStFloors: false,
        applyStRegex: true,
        stripChainOfThought: true,
        stRecentFloorsCount: 6,
        memorySummaryFloorsCount: 20,
        phoneRegexOverrides: {},
        phoneUnhiddenFloorsByScope: {},
        onlineContextCount: 30,
        onlineMemoryRecallCount: 6,
    },
    autonomy: {
        enabled: true,
        triggerOnFloorRendered: true,
        mode: 'always', // 'always' (每层必联系) | 'strategy' (按冷却/每日上限/概率/未回复容忍策略)
        cooldownMinutes: 0,
        dailyLimit: 20,
        triggerProbability: 100,
        maxUnrepliedCount: 5,
        preferSubApi: false,
        allowedCharMap: {},
        runtimeStatsByScope: {},
    },
    customPrompts: {
        globalPresetId: '',
        applyToProactive: true,
        presets: [],
        charBindings: {},
        lastNativePrompt: '',
        lastNativePromptChar: '',
        lastNativePromptAt: 0,
    },
    behavior: {
        autoReplyOnSend: false,
        enableInnerVoice: true,
        showOfflineCoverageWarning: true,
    },
    userExtras: {
        nicknameOverride: '',
        extraBio: '',
        appearancePrompt: '',
    },
    ui: {
        orbX: null,
        orbY: null,
        theme: 'light',
    },
};

export const DEFAULT_CHAR_EXTRA = {
    lifeProfile: '',       // 生活底稿
    onlineExtraLore: '',   // 仅小手机线上生效的补充设定
    voiceId: '',           // 角色专属声线
    bubbleColor: '#6366f1',
    remarkName: '',
};

let dbPromise = null;
let accountHandle = '';
export function bindAccount(handle) {
    if (typeof handle !== 'string' || !handle.trim()) throw new Error('酒馆帐户尚未就绪，未打开小手机数据。');
    if (accountHandle && accountHandle !== handle) throw new Error('酒馆帐户已切换，请刷新页面重新打开小手机。');
    accountHandle = handle;
}
const memoryFallback = new Map();

function hasIndexedDB() {
    return typeof indexedDB !== 'undefined' && indexedDB !== null;
}

function getMemStore(storeName) {
    if (!memoryFallback.has(storeName)) {
        memoryFallback.set(storeName, new Map());
    }
    return memoryFallback.get(storeName);
}

export function resetMemoryFallbackForTest() {
    memoryFallback.clear();
}

function openDB() {
    if (!hasIndexedDB()) {
        if (typeof window !== 'undefined') return Promise.reject(new Error('浏览器没有可用的 IndexedDB，无法安全保存手机数据。'));
        return Promise.resolve(null); // Node-only test harness
    }
    if (typeof window !== 'undefined' && !accountHandle) return Promise.reject(new Error('请先等待酒馆帐户就绪。'));
    if (dbPromise) return dbPromise;

    dbPromise = new Promise((resolve, reject) => {
        const req = indexedDB.open(`${DB_NAME}:${encodeURIComponent(accountHandle || 'test')}`, DB_VERSION);
        req.onupgradeneeded = () => {
            const db = req.result;
            for (const name of STORES) {
                if (!db.objectStoreNames.contains(name)) {
                    const store = db.createObjectStore(name, { keyPath: 'id' });
                    if (['contacts', 'messages', 'onlineMemories', 'moments', 'diaries', 'newspapers', 'phoneChecks'].includes(name)) {
                        store.createIndex('by_charKey', 'charKey', { unique: false });
                    }
                }
            }
        };
        req.onsuccess = () => {
            const db = req.result;
            db.onversionchange = () => { db.close(); dbPromise = null; };
            resolve(db);
        };
        req.onerror = () => { dbPromise = null; reject(req.error || new Error('IndexedDB open failed')); };
    });
    return dbPromise;
}

async function idbGet(storeName, id) {
    const db = await openDB();
    if (!db) return getMemStore(storeName).get(id) ?? null;
    return new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, 'readonly');
        const req = tx.objectStore(storeName).get(id);
        req.onsuccess = () => resolve(req.result ?? null);
        req.onerror = () => reject(req.error);
    });
}

async function idbPut(storeName, value) {
    const db = await openDB();
    if (!db) {
        getMemStore(storeName).set(value.id, structuredClone(value));
        return value;
    }
    return new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, 'readwrite');
        tx.objectStore(storeName).put(value);
        tx.oncomplete = () => resolve(value);
        tx.onerror = () => reject(tx.error);
    });
}

async function idbDelete(storeName, id) {
    const db = await openDB();
    if (!db) {
        getMemStore(storeName).delete(id);
        return;
    }
    return new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, 'readwrite');
        tx.objectStore(storeName).delete(id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
    });
}

async function idbGetAll(storeName) {
    const db = await openDB();
    if (!db) return Array.from(getMemStore(storeName).values()).map(v => structuredClone(v));
    return new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, 'readonly');
        const req = tx.objectStore(storeName).getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => reject(req.error);
    });
}

async function idbGetByCharKey(storeName, charKey) {
    const db = await openDB();
    if (!db) {
        return Array.from(getMemStore(storeName).values())
            .filter(v => v.charKey === charKey)
            .map(v => structuredClone(v));
    }
    return new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, 'readonly');
        const idx = tx.objectStore(storeName).index('by_charKey');
        const req = idx.getAll(charKey);
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => reject(req.error);
    });
}

const REPLACE_MAP_KEYS = new Set(['phoneRegexOverrides', 'phoneUnhiddenFloorsByScope', 'allowedCharMap', 'runtimeStatsByScope', 'charBindings']);

function sanitizePlainMap(source) {
    const out = {};
    if (!source || typeof source !== 'object' || Array.isArray(source)) return out;
    for (const [k, v] of Object.entries(source)) {
        if (['__proto__', 'constructor', 'prototype'].includes(k)) continue;
        if (v !== undefined) out[k] = structuredClone(v);
    }
    return out;
}

function deepMerge(target, source) {
    if (!source || typeof source !== 'object') return structuredClone(target);
    const out = structuredClone(target);
    const isDynamicMap = Object.keys(target).length === 0;
    for (const [k, v] of Object.entries(source)) {
        if (['__proto__', 'constructor', 'prototype'].includes(k)) continue;
        if (!isDynamicMap && !Object.hasOwn(target, k)) continue;
        if (REPLACE_MAP_KEYS.has(k) && v && typeof v === 'object' && !Array.isArray(v)) {
            out[k] = sanitizePlainMap(v);
        } else if (v && typeof v === 'object' && !Array.isArray(v) && out[k] && typeof out[k] === 'object' && !Array.isArray(out[k])) {
            out[k] = deepMerge(out[k], v);
        } else if (v !== undefined) {
            out[k] = structuredClone(v);
        }
    }
    return out;
}

export function genId(prefix = 'id') {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return `${prefix}_${crypto.randomUUID()}`;
    }
    return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export async function getSettings() {
    const saved = await idbGet('settings', 'global');
    return deepMerge(DEFAULT_SETTINGS, saved || {});
}

export async function saveSettings(partial) {
    const current = await getSettings();
    const merged = deepMerge(current, partial);
    merged.id = 'global';
    await idbPut('settings', merged);
    return merged;
}

export async function getCharExtra(charKey) {
    const saved = await idbGet('charExtras', charKey);
    return { ...DEFAULT_CHAR_EXTRA, ...(saved || {}), id: charKey };
}

export async function saveCharExtra(charKey, partial) {
    const current = await getCharExtra(charKey);
    const next = { ...current, ...partial, id: charKey, updatedAt: Date.now() };
    await idbPut('charExtras', next);
    return next;
}

// --- Contacts (per ST world/chat scope, for simulator & multi-character cards) ---
export async function getContacts(scopeKey) {
    const rows = await idbGetByCharKey('contacts', scopeKey);
    return rows.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
}

export async function saveContact(scopeKey, contact) {
    const name = String(contact?.name || '').trim();
    if (!name) throw new Error('联系人名称不能为空。');
    const record = {
        id: contact.id || genId('ct'),
        charKey: scopeKey,
        kind: contact.kind === 'group' ? 'group' : 'contact',
        name,
        alias: String(contact.alias || '').trim(),
        persona: String(contact.persona || '').trim(),
        lifeProfile: String(contact.lifeProfile || ''),
        onlineExtraLore: String(contact.onlineExtraLore || ''),
        voiceId: String(contact.voiceId || '').trim(),
        bubbleColor: /^#[0-9a-f]{6}$/i.test(contact.bubbleColor || '') ? contact.bubbleColor : '#6366f1',
        avatarUrl: String(contact.avatarUrl || '').trim(),
        members: Array.isArray(contact.members) ? contact.members.map(String).filter(Boolean) : [],
        source: String(contact.source || 'manual'),
        isHostDefault: Boolean(contact.isHostDefault),
        hidden: Boolean(contact.hidden),
        createdAt: Number.isFinite(contact.createdAt) ? contact.createdAt : Date.now(),
        updatedAt: Date.now(),
    };
    await idbPut('contacts', record);
    return record;
}

export async function deleteContact(id) {
    await idbDelete('contacts', id);
}

// --- Online Messages (strictly online phone chat) ---
export async function getMessages(charKey) {
    const rows = await idbGetByCharKey('messages', charKey);
    return rows.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
}

export async function addMessage(charKey, msg) {
    const record = {
        id: msg.id || genId('msg'),
        charKey,
        role: msg.role || 'user', // 'user' | 'assistant' | 'system'
        type: msg.type || 'text', // 'text' | 'transfer' | 'poke' | 'voice'
        content: String(msg.content ?? ''),
        innerVoice: msg.innerVoice || '',
        meta: msg.meta || {},
        createdAt: msg.createdAt || Date.now(),
    };
    await idbPut('messages', record);
    return record;
}

export async function updateMessage(record) {
    await idbPut('messages', record);
    return record;
}

export async function deleteMessage(id) {
    await idbDelete('messages', id);
}

export async function clearMessages(charKey) {
    const rows = await getMessages(charKey);
    for (const r of rows) await idbDelete('messages', r.id);
}

// --- Online Memories (strictly online phone memories, NEVER offline ST plot) ---
export async function getOnlineMemories(charKey) {
    const rows = await idbGetByCharKey('onlineMemories', charKey);
    return rows.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

export async function addOnlineMemory(charKey, mem) {
    const record = {
        id: mem.id || genId('mem'),
        charKey,
        scope: 'online', // explicit guard: always online-only
        date: mem.date || new Date().toISOString().slice(0, 10),
        title: String(mem.title || '线上记忆').trim(),
        content: String(mem.content || '').trim(),
        mood: String(mem.mood || '平静').trim(),
        sourceMsgIds: Array.isArray(mem.sourceMsgIds) ? mem.sourceMsgIds : [],
        embedding: Array.isArray(mem.embedding) ? mem.embedding : null,
        createdAt: mem.createdAt || Date.now(),
    };
    await idbPut('onlineMemories', record);
    return record;
}

export async function deleteOnlineMemory(id) {
    await idbDelete('onlineMemories', id);
}

// --- Moments ---
export async function getMoments(charKey) {
    const rows = await idbGetByCharKey('moments', charKey);
    return rows.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

export async function saveMoment(charKey, moment) {
    const record = {
        id: moment.id || genId('mom'),
        charKey,
        authorName: moment.authorName || '',
        content: String(moment.content || ''),
        location: moment.location || '',
        mood: moment.mood || '',
        liked: Boolean(moment.liked),
        comments: Array.isArray(moment.comments) ? moment.comments : [],
        createdAt: moment.createdAt || Date.now(),
    };
    await idbPut('moments', record);
    return record;
}

export async function deleteMoment(id) {
    await idbDelete('moments', id);
}

// --- Exchange Diaries ---
export async function getDiaries(charKey) {
    const rows = await idbGetByCharKey('diaries', charKey);
    return rows.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

export async function saveDiary(charKey, diary) {
    const record = {
        id: diary.id || genId('dia'),
        charKey,
        date: diary.date || new Date().toISOString().slice(0, 10),
        userEntry: String(diary.userEntry || ''),
        charReply: String(diary.charReply || ''),
        mood: diary.mood || '',
        createdAt: diary.createdAt || Date.now(),
    };
    await idbPut('diaries', record);
    return record;
}

export async function deleteDiary(id) {
    await idbDelete('diaries', id);
}

// --- Yesterday Newspaper & Lucid Dream ---
export async function getNewspapers(charKey) {
    const rows = await idbGetByCharKey('newspapers', charKey);
    return rows.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

export async function saveNewspaper(charKey, item) {
    const record = {
        id: item.id || genId('news'),
        charKey,
        kind: item.kind || 'newspaper', // 'newspaper' | 'dream'
        title: String(item.title || ''),
        content: String(item.content || ''),
        date: item.date || new Date().toISOString().slice(0, 10),
        createdAt: item.createdAt || Date.now(),
    };
    await idbPut('newspapers', record);
    return record;
}

export async function deleteNewspaper(id) {
    await idbDelete('newspapers', id);
}

// --- Check Phone ---
export async function getPhoneChecks(charKey) {
    const rows = await idbGetByCharKey('phoneChecks', charKey);
    return rows.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

export async function savePhoneCheck(charKey, item) {
    const record = {
        id: item.id || genId('chk'),
        charKey,
        notes: Array.isArray(item.notes) ? item.notes : [],
        searches: Array.isArray(item.searches) ? item.searches : [],
        drafts: Array.isArray(item.drafts) ? item.drafts : [],
        music: String(item.music || ''),
        summary: String(item.summary || ''),
        createdAt: item.createdAt || Date.now(),
    };
    await idbPut('phoneChecks', record);
    return record;
}

// --- Backup & Restore ---
export async function exportAllData({ includeApiKeys = false } = {}) {
    const dump = {
        schema: 'csy-st-backup-v1',
        exportedAt: new Date().toISOString(),
        stores: {},
    };
    for (const store of STORES) {
        let rows = await idbGetAll(store);
        if (store === 'settings' && !includeApiKeys) {
            rows = rows.map(s => {
                const clone = structuredClone(s);
                if (clone.mainApi) clone.mainApi.apiKey = '';
                if (clone.subApi) clone.subApi.apiKey = '';
                if (clone.embeddingApi) clone.embeddingApi.apiKey = '';
                if (clone.ttsApi) clone.ttsApi.apiKey = '';
                return clone;
            });
        }
        dump.stores[store] = rows;
    }
    return dump;
}

// A portable backup is data, not authority to change which server receives the user's key.
export async function importAllData(dump) {
    if (dump?.schema !== 'csy-st-backup-v1' || !dump.stores || typeof dump.stores !== 'object') throw new Error('不是 CSY 小手机备份。');
    const validated = [];
    const fields = {
        charExtras: Object.keys(DEFAULT_CHAR_EXTRA),
        contacts: ['kind','name','alias','persona','lifeProfile','onlineExtraLore','voiceId','bubbleColor','avatarUrl','members','source','isHostDefault','hidden'],
        messages: ['role','type','content','innerVoice','meta'],
        onlineMemories: ['date','title','content','mood','sourceMsgIds','embedding','scope'],
        moments: ['authorName','content','location','mood','liked','comments'],
        diaries: ['date','userEntry','charReply','mood'],
        newspapers: ['date','title','content','kind'],
        phoneChecks: ['notes','searches','drafts','music','summary'],
    };
    for (const store of Object.keys(fields)) {
        const rows = dump.stores[store] ?? [];
        if (!Array.isArray(rows) || rows.length > 100000) throw new Error('备份记录格式无效。');
        for (const r of rows) {
            if (!r || typeof r.id !== 'string' || r.id.length > 4096) throw new Error('备份记录缺少标识。');
            if (store !== 'charExtras') {
                let scope; try { scope = JSON.parse(r.charKey); } catch { /* A legacy character-only row has no trustworthy chat attribution. */ }
                const validScopeLen = store === 'contacts' ? (scope?.length === 3) : (scope?.length === 3 || scope?.length === 4);
                if (!/^[A-Za-z0-9_-]{1,150}$/.test(r.id) || !Array.isArray(scope) || !validScopeLen || !scope.every(v => typeof v === 'string' && v.length)) throw new Error('备份缺少有效的聊天/身份归属，未导入。');
            }
            const row = { id: r.id, ...(store === 'charExtras' ? {} : { charKey: r.charKey }), createdAt: Number.isFinite(r.createdAt) ? r.createdAt : Date.now() };
            for (const k of fields[store]) if (Object.hasOwn(r,k)) row[k] = r[k];
            if (store === 'contacts' && (typeof row.name !== 'string' || !row.name.trim())) throw new Error('备份中的联系人无效。');
            if (store === 'messages' && (!['user','assistant'].includes(row.role) || typeof row.content !== 'string')) throw new Error('备份中的消息无效。');
            if (store === 'onlineMemories') { row.scope = 'online'; row.sourceMsgIds = Array.isArray(row.sourceMsgIds) ? row.sourceMsgIds : []; }
            if (store === 'charExtras') for (const k of fields.charExtras) row[k] = typeof row[k] === 'string' ? row[k] : DEFAULT_CHAR_EXTRA[k];
            if (store === 'moments') row.comments = Array.isArray(row.comments) ? row.comments.filter(x => x && typeof x.text === 'string') : [];
            if (store === 'phoneChecks') for (const k of ['notes','searches','drafts']) row[k] = Array.isArray(row[k]) ? row[k].map(String) : [];
            validated.push([store,row]);
        }
    }
    // Only restore online records and character extras. All device/provider preferences remain local.
    const db = await openDB();
    if (!db) { for (const [name,row] of validated) getMemStore(name).set(row.id, structuredClone(row)); return validated.length; }
    if (!validated.length) return 0;
    await new Promise((resolve,reject) => {
        const tx = db.transaction([...new Set(validated.map(([name]) => name))], 'readwrite');
        tx.oncomplete = resolve; tx.onabort = tx.onerror = () => reject(tx.error || new Error('备份导入失败。'));
        for (const [name,row] of validated) tx.objectStore(name).put(row);
    });
    return validated.length;
}

export async function clearCharData(charKey) {
    for (const store of ['messages', 'onlineMemories', 'moments', 'diaries', 'newspapers', 'phoneChecks']) {
        const rows = await idbGetByCharKey(store, charKey);
        for (const r of rows) await idbDelete(store, r.id);
    }
}
