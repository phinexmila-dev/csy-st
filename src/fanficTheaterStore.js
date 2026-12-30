// Persistent local storage for CSY Fanfic Theater (Forum / AO3 / Found Phone).
// Scoped per SillyTavern session/character key so different stories never mix.

export const THEATER_STORAGE_PREFIX = 'csy_st_fanfic_theater_v1:';
export const THEATER_PRESETS_KEY = 'csy_st_fanfic_theater_presets_v1';

const RATINGS = new Set(['G', 'T', 'M', 'E']);
const REL_TYPES = new Set(['CP', 'CB']);
const POSTER_TYPES = new Set(['user', 'char', 'netizen']);
const FOUND_MSG_TYPES = new Set(['text', 'photo', 'voice', 'location', 'redpacket', 'transfer', 'call']);
const SENDER_ROLES = new Set(['user', 'char', 'other']);

export function makeId(prefix = 'ft') {
  const rand = typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function'
    ? Array.from(crypto.getRandomValues(new Uint32Array(2)), n => n.toString(36)).join('')
    : Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}

export function emptyTheaterState() {
  return {
    version: 1,
    forum: [],
    ao3: [],
    foundPhone: [],
  };
}

export function emptyPresetsState() {
  return {
    version: 1,
    setting: [],
    style: [],
  };
}

function getStorage(storage) {
  return storage || (typeof localStorage !== 'undefined' ? localStorage : null);
}

function safeParse(raw, fallback) {
  if (!raw || typeof raw !== 'string') return fallback;
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function scopeTheaterKey(scopeKey = 'global') {
  const clean = String(scopeKey || 'global').trim() || 'global';
  return `${THEATER_STORAGE_PREFIX}${clean}`;
}

export function loadTheaterState(scopeKey = 'global', storage = null) {
  const s = getStorage(storage);
  if (!s) return emptyTheaterState();
  const data = safeParse(s.getItem(scopeTheaterKey(scopeKey)), null);
  if (!data) return emptyTheaterState();
  return {
    version: 1,
    forum: Array.isArray(data.forum) ? data.forum : [],
    ao3: Array.isArray(data.ao3) ? data.ao3 : [],
    foundPhone: Array.isArray(data.foundPhone) ? data.foundPhone : [],
  };
}

export function saveTheaterState(scopeKey = 'global', state, storage = null) {
  const s = getStorage(storage);
  if (!s) return false;
  const normalized = {
    version: 1,
    forum: Array.isArray(state?.forum) ? state.forum : [],
    ao3: Array.isArray(state?.ao3) ? state.ao3 : [],
    foundPhone: Array.isArray(state?.foundPhone) ? state.foundPhone : [],
  };
  s.setItem(scopeTheaterKey(scopeKey), JSON.stringify(normalized));
  return true;
}

export function loadTheaterPresets(storage = null) {
  const s = getStorage(storage);
  if (!s) return emptyPresetsState();
  const data = safeParse(s.getItem(THEATER_PRESETS_KEY), null);
  if (!data) return emptyPresetsState();
  return {
    version: 1,
    setting: Array.isArray(data.setting) ? data.setting : [],
    style: Array.isArray(data.style) ? data.style : [],
  };
}

export function saveTheaterPresets(presets, storage = null) {
  const s = getStorage(storage);
  if (!s) return false;
  const normalized = {
    version: 1,
    setting: Array.isArray(presets?.setting) ? presets.setting : [],
    style: Array.isArray(presets?.style) ? presets.style : [],
  };
  s.setItem(THEATER_PRESETS_KEY, JSON.stringify(normalized));
  return true;
}

export function upsertPreset(presets, kind, { id, name, text }) {
  const bucket = kind === 'style' ? 'style' : 'setting';
  const cleanName = String(name || '').trim();
  const cleanText = String(text || '').trim();
  if (!cleanName) throw new Error('请先填写方案名称。');
  if (!cleanText) throw new Error('方案内容不能为空。');
  const next = {
    ...presets,
    setting: [...(presets?.setting || [])],
    style: [...(presets?.style || [])],
  };
  const now = Date.now();
  const existingIdx = id ? next[bucket].findIndex(x => x.id === id) : next[bucket].findIndex(x => x.name === cleanName);
  if (existingIdx >= 0) {
    next[bucket][existingIdx] = { ...next[bucket][existingIdx], name: cleanName, text: cleanText, updatedAt: now };
    return { presets: next, preset: next[bucket][existingIdx] };
  }
  const preset = { id: makeId('pr'), name: cleanName, text: cleanText, updatedAt: now };
  next[bucket].unshift(preset);
  return { presets: next, preset };
}

export function deletePreset(presets, kind, id) {
  const bucket = kind === 'style' ? 'style' : 'setting';
  return {
    ...presets,
    setting: [...(presets?.setting || [])],
    style: [...(presets?.style || [])],
    [bucket]: (presets?.[bucket] || []).filter(x => x.id !== id),
  };
}

// --- Forum ---

export function normalizeForumComment(raw = {}) {
  return {
    id: raw.id || makeId('fc'),
    author: String(raw.author || '路人网友').trim() || '路人网友',
    isChar: Boolean(raw.isChar),
    isUser: Boolean(raw.isUser),
    replyToAuthor: String(raw.replyToAuthor || '').trim(),
    replyToSnippet: String(raw.replyToSnippet || '').trim().slice(0, 120),
    content: String(raw.content || '').trim(),
    likes: Math.max(0, Number(raw.likes) || 0),
    liked: Boolean(raw.liked),
    time: String(raw.time || '刚刚').trim() || '刚刚',
  };
}

export function normalizeForumPost(raw = {}) {
  const posterType = POSTER_TYPES.has(raw.posterType) ? raw.posterType : 'netizen';
  return {
    id: raw.id || makeId('fp'),
    board: String(raw.board || '吃瓜综合版').trim() || '吃瓜综合版',
    title: String(raw.title || '无题热帖').trim() || '无题热帖',
    posterType,
    posterName: String(raw.posterName || (posterType === 'netizen' ? '匿名网友' : '楼主')).trim(),
    content: String(raw.content || '').trim(),
    likes: Math.max(0, Number(raw.likes) || 0),
    liked: Boolean(raw.liked),
    comments: Array.isArray(raw.comments) ? raw.comments.map(normalizeForumComment).filter(c => c.content) : [],
    premise: String(raw.premise || '').trim(),
    style: String(raw.style || '').trim(),
    charNames: Array.isArray(raw.charNames) ? raw.charNames.map(String).filter(Boolean) : [],
    createdAt: Number(raw.createdAt) || Date.now(),
  };
}

export function addForumPost(state, rawPost) {
  const post = normalizeForumPost(rawPost);
  return { state: { ...state, forum: [post, ...(state.forum || [])] }, post };
}

export function appendForumComments(state, postId, rawComments) {
  const added = (Array.isArray(rawComments) ? rawComments : []).map(normalizeForumComment).filter(c => c.content);
  const forum = (state.forum || []).map(p => (
    p.id === postId ? { ...p, comments: [...(p.comments || []), ...added] } : p
  ));
  return { state: { ...state, forum }, added };
}

export function toggleForumLike(state, postId, commentId = null) {
  const forum = (state.forum || []).map(p => {
    if (p.id !== postId) return p;
    if (!commentId) {
      const liked = !p.liked;
      return { ...p, liked, likes: Math.max(0, (p.likes || 0) + (liked ? 1 : -1)) };
    }
    return {
      ...p,
      comments: (p.comments || []).map(c => {
        if (c.id !== commentId) return c;
        const liked = !c.liked;
        return { ...c, liked, likes: Math.max(0, (c.likes || 0) + (liked ? 1 : -1)) };
      }),
    };
  });
  return { ...state, forum };
}

// --- AO3 ---

export function countWords(text = '') {
  const clean = String(text || '').trim();
  if (!clean) return 0;
  const cjk = (clean.match(/[\u4e00-\u9fff\u3400-\u4dbf]/g) || []).length;
  const words = (clean.replace(/[\u4e00-\u9fff\u3400-\u4dbf]/g, ' ').match(/[A-Za-z0-9_'-]+/g) || []).length;
  return cjk + words;
}

export function normalizeAo3Chapter(raw = {}, fallbackNumber = 1) {
  const content = String(raw.content || '').trim();
  return {
    id: raw.id || makeId('ch'),
    number: Math.max(1, Number(raw.number) || fallbackNumber),
    title: String(raw.title || `第 ${fallbackNumber} 章`).trim() || `第 ${fallbackNumber} 章`,
    content,
    wordCount: countWords(content),
    createdAt: Number(raw.createdAt) || Date.now(),
  };
}

export function normalizeAo3Work(raw = {}) {
  const rating = RATINGS.has(String(raw.rating || '').toUpperCase()) ? String(raw.rating).toUpperCase() : 'T';
  const relationshipType = REL_TYPES.has(String(raw.relationshipType || '').toUpperCase()) ? String(raw.relationshipType).toUpperCase() : 'CP';
  const chapters = Array.isArray(raw.chapters)
    ? raw.chapters.map((c, idx) => normalizeAo3Chapter(c, idx + 1)).filter(c => c.content)
    : [];
  const tags = Array.isArray(raw.tags)
    ? raw.tags.map(t => String(t).trim()).filter(Boolean)
    : String(raw.tags || '').split(/[,，、/]/).map(t => t.trim()).filter(Boolean);
  return {
    id: raw.id || makeId('ao3'),
    title: String(raw.title || '无题同人').trim() || '无题同人',
    author: String(raw.author || 'Anonymous').trim() || 'Anonymous',
    rating,
    relationshipType,
    allowCharPairings: Boolean(raw.allowCharPairings),
    fandom: String(raw.fandom || 'Original Work').trim() || 'Original Work',
    relationships: Array.isArray(raw.relationships) ? raw.relationships.map(String).filter(Boolean) : [],
    characters: Array.isArray(raw.characters) ? raw.characters.map(String).filter(Boolean) : [],
    tags,
    summary: String(raw.summary || '').trim(),
    chapters,
    kudos: Math.max(0, Number(raw.kudos) || 0),
    kudosGiven: Boolean(raw.kudosGiven),
    comments: Array.isArray(raw.comments)
      ? raw.comments.map(c => ({
        id: c.id || makeId('ac'),
        author: String(c.author || 'Guest').trim() || 'Guest',
        isChar: Boolean(c.isChar),
        content: String(c.content || '').trim(),
        createdAt: Number(c.createdAt) || Date.now(),
      })).filter(c => c.content)
      : [],
    premise: String(raw.premise || '').trim(),
    style: String(raw.style || '').trim(),
    createdAt: Number(raw.createdAt) || Date.now(),
  };
}

export function addAo3Work(state, rawWork) {
  const work = normalizeAo3Work(rawWork);
  return { state: { ...state, ao3: [work, ...(state.ao3 || [])] }, work };
}

export function appendAo3Chapter(state, workId, rawChapter, extraComments = []) {
  let added = null;
  const ao3 = (state.ao3 || []).map(w => {
    if (w.id !== workId) return w;
    const nextNum = (w.chapters?.length || 0) + 1;
    added = normalizeAo3Chapter({ ...rawChapter, number: nextNum }, nextNum);
    const comments = [
      ...(w.comments || []),
      ...(Array.isArray(extraComments) ? extraComments : []).map(c => ({
        id: c.id || makeId('ac'),
        author: String(c.author || 'Guest').trim() || 'Guest',
        isChar: Boolean(c.isChar),
        content: String(c.content || '').trim(),
        createdAt: Number(c.createdAt) || Date.now(),
      })).filter(c => c.content),
    ];
    return { ...w, chapters: [...(w.chapters || []), added], comments };
  });
  return { state: { ...state, ao3 }, chapter: added };
}

export function toggleAo3Kudos(state, workId) {
  const ao3 = (state.ao3 || []).map(w => {
    if (w.id !== workId) return w;
    const kudosGiven = !w.kudosGiven;
    return { ...w, kudosGiven, kudos: Math.max(0, (w.kudos || 0) + (kudosGiven ? 1 : -1)) };
  });
  return { ...state, ao3 };
}

export function addAo3Comment(state, workId, comment) {
  const entry = {
    id: makeId('ac'),
    author: String(comment?.author || 'Reader').trim() || 'Reader',
    isChar: Boolean(comment?.isChar),
    content: String(comment?.content || '').trim(),
    createdAt: Date.now(),
  };
  if (!entry.content) return { state, comment: null };
  const ao3 = (state.ao3 || []).map(w => (
    w.id === workId ? { ...w, comments: [...(w.comments || []), entry] } : w
  ));
  return { state: { ...state, ao3 }, comment: entry };
}

// --- Found Phone (捡手机聊天体) ---

export function normalizeFoundMessage(raw = {}) {
  const senderRole = SENDER_ROLES.has(raw.senderRole) ? raw.senderRole : 'char';
  const type = FOUND_MSG_TYPES.has(raw.type) ? raw.type : 'text';
  return {
    id: raw.id || makeId('fm'),
    senderRole,
    senderName: String(raw.senderName || (senderRole === 'user' ? '我' : 'TA')).trim(),
    type,
    content: String(raw.content || '').trim(),
    amount: raw.amount != null && String(raw.amount).trim() !== '' ? String(raw.amount).trim() : '',
    note: String(raw.note || '').trim(),
    duration: String(raw.duration || '').trim(),
    time: String(raw.time || '').trim(),
  };
}

export function normalizeFoundChat(raw = {}) {
  return {
    id: raw.id || makeId('fph'),
    title: String(raw.title || '新聊天体').trim() || '新聊天体',
    userName: String(raw.userName || '我').trim() || '我',
    charName: String(raw.charName || 'TA').trim() || 'TA',
    otherName: String(raw.otherName || '路人').trim() || '路人',
    premise: String(raw.premise || '').trim(),
    style: String(raw.style || '').trim(),
    messages: Array.isArray(raw.messages) ? raw.messages.map(normalizeFoundMessage) : [],
    createdAt: Number(raw.createdAt) || Date.now(),
  };
}

export function addFoundChat(state, rawChat) {
  const chat = normalizeFoundChat(rawChat);
  return { state: { ...state, foundPhone: [chat, ...(state.foundPhone || [])] }, chat };
}

export function appendFoundMessages(state, chatId, rawMessages) {
  const added = (Array.isArray(rawMessages) ? rawMessages : []).map(normalizeFoundMessage);
  const foundPhone = (state.foundPhone || []).map(c => (
    c.id === chatId ? { ...c, messages: [...(c.messages || []), ...added] } : c
  ));
  return { state: { ...state, foundPhone }, added };
}

export function updateFoundMessage(state, chatId, msgId, patch) {
  const foundPhone = (state.foundPhone || []).map(c => {
    if (c.id !== chatId) return c;
    return {
      ...c,
      messages: (c.messages || []).map(m => (
        m.id === msgId ? normalizeFoundMessage({ ...m, ...patch, id: m.id }) : m
      )),
    };
  });
  return { ...state, foundPhone };
}

export function deleteFoundMessage(state, chatId, msgId) {
  const foundPhone = (state.foundPhone || []).map(c => (
    c.id === chatId ? { ...c, messages: (c.messages || []).filter(m => m.id !== msgId) } : c
  ));
  return { ...state, foundPhone };
}

export function deleteTheaterItem(state, section, itemId) {
  if (!['forum', 'ao3', 'foundPhone'].includes(section)) return state;
  return { ...state, [section]: (state[section] || []).filter(x => x.id !== itemId) };
}

export function exportTheaterBundle(state, presets, scopeKey = 'global') {
  return JSON.stringify({
    kind: 'csy-st-fanfic-theater',
    version: 1,
    scopeKey,
    exportedAt: new Date().toISOString(),
    data: {
      forum: state?.forum || [],
      ao3: state?.ao3 || [],
      foundPhone: state?.foundPhone || [],
    },
    presets: {
      setting: presets?.setting || [],
      style: presets?.style || [],
    },
  }, null, 2);
}

export function importTheaterBundle(jsonText) {
  const parsed = JSON.parse(String(jsonText || ''));
  if (!parsed || typeof parsed !== 'object') throw new Error('备份文件格式无效。');
  const src = parsed.data && typeof parsed.data === 'object' ? parsed.data : parsed;
  const forum = Array.isArray(src.forum) ? src.forum.map(normalizeForumPost) : [];
  const ao3 = Array.isArray(src.ao3) ? src.ao3.map(normalizeAo3Work) : [];
  const foundPhone = Array.isArray(src.foundPhone) ? src.foundPhone.map(normalizeFoundChat) : [];
  const presets = parsed.presets && typeof parsed.presets === 'object'
    ? {
      version: 1,
      setting: Array.isArray(parsed.presets.setting) ? parsed.presets.setting : [],
      style: Array.isArray(parsed.presets.style) ? parsed.presets.style : [],
    }
    : null;
  return {
    data: { version: 1, forum, ao3, foundPhone },
    presets,
    counts: { forum: forum.length, ao3: ao3.length, foundPhone: foundPhone.length },
  };
}
