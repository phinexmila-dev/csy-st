// Prompt builder, JSON parser, worldbook reader, and API runner for CSY Fanfic Theater.

import { scopeNames, scopedStorage } from './originalStorage.js';
import { getActiveCharacterState, getActiveUserPersona, getActiveWorldInfoEntries } from './stBridge.js';

function parseJson(raw) {
  if (!raw || typeof raw !== 'string') return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function stripThinking(text = '') {
  let out = String(text || '');
  out = out.replace(/<think>[\s\S]*?<\/think>/gi, '');
  out = out.replace(/<thinking>[\s\S]*?<\/thinking>/gi, '');
  out = out.replace(/^[\s\S]*?<\/think>/i, '');
  return out.trim();
}

export function extractJsonPayload(text = '') {
  const cleaned = stripThinking(text);
  const direct = parseJson(cleaned);
  if (direct !== null) return direct;

  const fenced = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced?.[1]) {
    const inside = parseJson(fenced[1].trim());
    if (inside !== null) return inside;
  }

  const firstObj = cleaned.indexOf('{');
  const lastObj = cleaned.lastIndexOf('}');
  if (firstObj !== -1 && lastObj > firstObj) {
    const slice = parseJson(cleaned.slice(firstObj, lastObj + 1));
    if (slice !== null) return slice;
  }

  const firstArr = cleaned.indexOf('[');
  const lastArr = cleaned.lastIndexOf(']');
  if (firstArr !== -1 && lastArr > firstArr) {
    const slice = parseJson(cleaned.slice(firstArr, lastArr + 1));
    if (slice !== null) return slice;
  }

  throw new Error('模型返回的内容不是有效 JSON，请重试或换一个更听指令的模型。');
}

export function extractAssistantTextFromResponse(data) {
  if (!data || typeof data !== 'object') return '';
  const choice = data.choices?.[0];
  if (choice?.message?.content) {
    if (typeof choice.message.content === 'string') return choice.message.content;
    if (Array.isArray(choice.message.content)) {
      return choice.message.content.map(part => (typeof part === 'string' ? part : part?.text || '')).join('');
    }
  }
  if (typeof choice?.text === 'string') return choice.text;
  if (Array.isArray(data.content)) {
    return data.content.map(part => (typeof part === 'string' ? part : part?.text || '')).join('');
  }
  if (Array.isArray(data.candidates?.[0]?.content?.parts)) {
    return data.candidates[0].content.parts.map(p => p?.text || '').join('');
  }
  return '';
}

export async function resolveTheaterApiConfig({
  account,
  scopeKey,
  storage = globalThis.localStorage,
  preference = 'auto',
} = {}) {
  if (!storage || !scopeKey) return null;
  const names = await scopeNames(account || 'default', scopeKey);
  const scoped = scopedStorage(storage, names, true).facade;

  const rawMainPrimary = parseJson(scoped.getItem('os_main_chat_provider_config'));
  const rawMainFallback = parseJson(scoped.getItem('os_api_config'));
  const rawMain = (rawMainPrimary?.baseUrl && rawMainPrimary?.model) ? rawMainPrimary : rawMainFallback;
  const mainCfg = (rawMain?.baseUrl && rawMain?.model)
    ? {
      role: 'main',
      label: `主 API · ${rawMain.model}`,
      baseUrl: String(rawMain.baseUrl).trim().replace(/\/+$/, ''),
      apiKey: String(rawMain.apiKey || '').trim(),
      model: String(rawMain.model).trim(),
      maxTokens: Number(rawMain.maxTokens ?? rawMain.max_tokens) || 4096,
    }
    : null;

  const rawSubPool = parseJson(scoped.getItem('os_sub_api_pool'));
  const activePoolItem = Array.isArray(rawSubPool)
    ? rawSubPool.find(x => x && x.enabled !== false && x.config?.baseUrl && x.config?.model)
    : null;
  const rawSub = activePoolItem?.config || parseJson(scoped.getItem('os_sub_api_config'));
  const subCfg = (rawSub?.baseUrl && rawSub?.model)
    ? {
      role: 'sub',
      label: `副 API · ${rawSub.model}`,
      baseUrl: String(rawSub.baseUrl).trim().replace(/\/+$/, ''),
      apiKey: String(rawSub.apiKey || '').trim(),
      model: String(rawSub.model).trim(),
      maxTokens: Number(rawSub.maxTokens ?? rawSub.max_tokens) || 4096,
    }
    : null;

  if (preference === 'main') return mainCfg || subCfg;
  if (preference === 'sub') return subCfg || mainCfg;
  return subCfg || mainCfg;
}

export function buildChatCompletionsUrl(baseUrl) {
  const clean = String(baseUrl || '').trim().replace(/\/+$/, '');
  if (!clean) throw new Error('API 地址为空，请先在小手机设置中配置主 API 或副 API。');
  if (/\/chat\/completions$/i.test(clean)) return clean;
  if (/\/v1$/i.test(clean)) return `${clean}/chat/completions`;
  return `${clean}/v1/chat/completions`;
}

export async function callTheaterLLM({
  apiConfig,
  systemPrompt,
  userPrompt,
  temperature = 0.85,
  fetchImpl = globalThis.fetch,
  signal,
}) {
  if (!apiConfig?.baseUrl || !apiConfig?.model) {
    throw new Error('未检测到可用的主/副 API，请先在 CSY 小手机设置中填好接口地址与模型。');
  }
  const url = buildChatCompletionsUrl(apiConfig.baseUrl);
  const headers = { 'Content-Type': 'application/json' };
  if (apiConfig.apiKey) headers.Authorization = `Bearer ${apiConfig.apiKey}`;
  const res = await fetchImpl(url, {
    method: 'POST',
    headers,
    signal,
    body: JSON.stringify({
      model: apiConfig.model,
      temperature,
      max_tokens: Math.max(2048, Number(apiConfig.maxTokens) || 4096),
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    }),
  });
  if (!res.ok) {
    let detail = '';
    try {
      detail = (await res.text()).slice(0, 200);
    } catch { /* ignore */ }
    throw new Error(`接口请求失败 (${res.status})${detail ? `: ${detail}` : ''}`);
  }
  const data = await res.json();
  const text = extractAssistantTextFromResponse(data);
  if (!text.trim()) throw new Error('接口返回了空内容，请重试。');
  return text;
}

export function getHostContextSnapshot() {
  let charName = '角色';
  let charDesc = '';
  let userName = '我';
  let userDesc = '';
  try {
    const c = getActiveCharacterState();
    if (c?.name) charName = String(c.name).trim();
    if (c?.description) charDesc = String(c.description).trim().slice(0, 900);
  } catch { /* ignore */ }
  try {
    const u = getActiveUserPersona();
    if (u?.name) userName = String(u.name).trim();
    if (u?.description) userDesc = String(u.description).trim().slice(0, 500);
  } catch { /* ignore */ }
  return { charName, charDesc, userName, userDesc };
}

export async function loadWorldbookPickerEntries() {
  try {
    const entries = await getActiveWorldInfoEntries({ limit: 80 });
    if (!Array.isArray(entries)) return [];
    return entries
      .map((e, idx) => ({
        id: String(e.uid ?? e.id ?? idx),
        title: String(e.comment || e.title || (Array.isArray(e.key) ? e.key.join(', ') : e.key) || `条目 ${idx + 1}`).trim(),
        content: String(e.content || '').trim(),
      }))
      .filter(e => e.content);
  } catch {
    return [];
  }
}

// --- Prompt Builders ---

export function buildForumPostPrompts({
  board = '吃瓜综合版',
  posterType = 'netizen',
  charNames = [],
  userName = '我',
  charDesc = '',
  premise = '',
  style = '',
  commentCount = 8,
}) {
  const charsText = charNames.length ? charNames.join('、') : '角色';
  const posterGuide = posterType === 'char'
    ? `楼主是角色「${charsText}」本人，以第一人称发帖。`
    : posterType === 'user'
      ? `楼主是用户「${userName}」，以第一人称发帖。`
      : `发帖人是「网友发送」：请根据故事梗概自行决定发帖人是普通网友、陌生人，还是两人共同的朋友，并给楼主起一个自然的网名。`;

  const systemPrompt = [
    '你是中文同人论坛体创作引擎。你必须只输出合法 JSON 对象，不要包含多余解释文字。',
    '要求：',
    '1. 帖文和评论要自然、有活人感、有网感，避免尴尬说教或 AI 腔。',
    '2. 角色（isChar: true）会按人设出现在评论区，并挑 1~3 条网友评论做带引用的楼中楼回复（填写 replyToAuthor 与 replyToSnippet）。',
    '3. 网友/路人使用自然随机网名，isChar=false 且 isUser=false。',
    '输出 JSON 格式：',
    '{"board":"版块名","title":"帖子标题","posterName":"楼主网名","content":"主楼正文","likes":123,"comments":[{"author":"发言人","isChar":false,"isUser":false,"replyToAuthor":"","replyToSnippet":"","content":"评论正文","likes":12,"time":"3分钟前"}]}',
  ].join('\n');

  const userPrompt = [
    `版块：${board}`,
    `参与角色：${charsText}`,
    `用户：${userName}`,
    charDesc ? `角色人设参考：\n${charDesc}` : '',
    `发帖身份规则：${posterGuide}`,
    premise ? `故事梗概 / 吃瓜前提：\n${premise}` : '请结合角色人设自由发挥一个有趣的论坛热帖。',
    style ? `文风要求：\n${style}` : '',
    `请生成 1 篇主楼 + ${Math.max(4, Math.min(20, Number(commentCount) || 8))} 条评论（含楼中楼引用回复）。`,
  ].filter(Boolean).join('\n\n');

  return { systemPrompt, userPrompt };
}

export function buildForumContinuePrompts({ post, userPromptNote = '', count = 5 }) {
  const recent = (post.comments || []).slice(-10).map(c => (
    `${c.author}${c.isChar ? '[角色]' : ''}${c.replyToAuthor ? ` 回复 ${c.replyToAuthor}` : ''}：${c.content}`
  )).join('\n');

  const systemPrompt = [
    '你是中文同人论坛体续楼引擎。只输出合法 JSON 对象。',
    '要求：延续前文氛围与人设，角色可以继续挑网友评论做带引用的楼中楼回复（填写 replyToAuthor 与 replyToSnippet）。',
    '输出 JSON 格式：{"comments":[{"author":"发言人","isChar":false,"isUser":false,"replyToAuthor":"","replyToSnippet":"","content":"评论正文","likes":5,"time":"刚刚"}]}',
  ].join('\n');

  const userPrompt = [
    `标题：${post.title}`,
    `楼主：${post.posterName}`,
    `主楼：${post.content}`,
    post.charNames?.length ? `参与角色：${post.charNames.join('、')}` : '',
    `已有评论（最近）：\n${recent || '暂无'}`,
    userPromptNote ? `续楼方向提示：${userPromptNote}` : '',
    `请续写 ${Math.max(2, Math.min(12, Number(count) || 5))} 条新评论。`,
  ].filter(Boolean).join('\n\n');

  return { systemPrompt, userPrompt };
}

export function buildAo3WorkPrompts({
  rating = 'T',
  relationshipType = 'CP',
  allowCharPairings = false,
  characters = [],
  userName = '我',
  fandom = 'Original Work',
  tags = '',
  charDesc = '',
  premise = '',
  style = '',
  wordTarget = 1200,
}) {
  const chars = characters.length ? characters : ['角色'];
  const relRule = allowCharPairings
    ? `关系类型：${relationshipType}（${relationshipType === 'CP' ? '恋爱/暧昧向' : '友情/搭档/亲情向'}）。允许角色之间互配，也可包含与「${userName}」的互动。`
    : `关系类型：${relationshipType}（${relationshipType === 'CP' ? '恋爱/暧昧向' : '友情/搭档/亲情向'}）。严格只写「角色 × ${userName}」的关系线，禁止角色之间互相配对或拉郎。`;

  const systemPrompt = [
    '你是 AO3 风格中文同人作品创作引擎。只输出合法 JSON 对象，不要包含解释。',
    '输出 JSON 格式：',
    '{"title":"作品标题","author":"作者笔名","fandom":"原作/世界观","relationships":["角色A/你"],"tags":["标签1","标签2"],"summary":"简介","chapterTitle":"第一章标题","content":"第一章正文","kudos":88,"comments":[{"author":"读者网名","isChar":false,"content":"读者评论"}]}',
  ].join('\n');

  const userPrompt = [
    `分级：${rating}（G=全年龄, T=青少年, M=成熟, E=成人向）`,
    `原作/圈子：${fandom}`,
    `角色：${chars.join('、')}`,
    `用户：${userName}`,
    relRule,
    tags ? `期望标签：${tags}` : '',
    charDesc ? `角色人设参考：\n${charDesc}` : '',
    premise ? `剧情梗概/设定：\n${premise}` : '请自由创作一个张力十足、贴合人设的开篇章节。',
    style ? `文风参考：\n${style}` : '',
    `目标字数：约 ${Math.max(400, Math.min(4000, Number(wordTarget) || 1200))} 字。同时附带 2~3 条拟真的 AO3 读者评论。`,
  ].filter(Boolean).join('\n\n');

  return { systemPrompt, userPrompt };
}

export function buildAo3ChapterPrompts({ work, direction = '', wordTarget = 1200 }) {
  const lastChapter = work.chapters?.[work.chapters.length - 1];
  const nextNum = (work.chapters?.length || 0) + 1;
  const relRule = work.allowCharPairings
    ? `关系类型：${work.relationshipType}，允许角色间互动。`
    : `关系类型：${work.relationshipType}，严格保持「角色 × 用户」主线，不要乱拉郎。`;

  const systemPrompt = [
    '你是 AO3 同人小说续章引擎。只输出合法 JSON 对象。',
    '输出 JSON 格式：{"chapterTitle":"章节标题","content":"本章正文","comments":[{"author":"读者网名","isChar":false,"content":"追更评论"}]}',
  ].join('\n');

  const userPrompt = [
    `作品：《${work.title}》`,
    `分级：${work.rating} | ${relRule}`,
    `标签：${(work.tags || []).join('、')}`,
    `简介：${work.summary}`,
    work.style ? `文风要求：\n${work.style}` : '',
    lastChapter ? `上一章（${lastChapter.title}）结尾：\n${lastChapter.content.slice(-900)}` : '',
    direction ? `本章走向提示：${direction}` : '',
    `请续写第 ${nextNum} 章，约 ${Math.max(400, Math.min(4000, Number(wordTarget) || 1200))} 字，并附带 1~2 条追更读者评论。`,
  ].filter(Boolean).join('\n\n');

  return { systemPrompt, userPrompt };
}

export function buildFoundPhonePrompts({
  userName = '我',
  charName = 'TA',
  otherName = '路人',
  charDesc = '',
  premise = '',
  style = '',
  msgCount = 12,
  existingMessages = [],
}) {
  const isContinue = existingMessages.length > 0;
  const history = isContinue
    ? existingMessages.slice(-14).map(m => `${m.senderName}(${m.senderRole})[${m.type}]: ${m.content || m.note || m.amount || m.duration}`).join('\n')
    : '';

  const systemPrompt = [
    '你是「捡手机」同人聊天体创作引擎。注意：捡手机只是一种微信聊天记录形式的同人产出体裁，不要强行写成“在某地捡到丢了的手机”，直接按用户给的前提剧情和两人关系写聊天记录。',
    '只输出合法 JSON 对象。',
    '支持的消息类型 type：',
    '- text：普通文字（填 content）',
    '- photo：照片描述（填 content 描述画面）',
    '- voice：语音条（填 content 为语音转写文字，duration 如 "6\\""）',
    '- location：定位卡片（填 content 为地点名，note 为补充说明）',
    '- redpacket：红包（填 amount 如 "88.00"，note 为祝福语）',
    '- transfer：转账（填 amount 如 "520.00"，note 为备注）',
    '- call：语音/视频通话记录（填 duration 如 "12:34"，note 为状态如 "已接听"）',
    'senderRole 只能是 "user" | "char" | "other"。',
    '输出 JSON 格式：{"title":"聊天标题","messages":[{"senderRole":"char","senderName":"名字","type":"text","content":"内容","amount":"","note":"","duration":"","time":"22:14"}]}',
  ].join('\n');

  const userPrompt = [
    `user：${userName} | char：${charName} | other：${otherName}`,
    charDesc ? `角色人设参考：\n${charDesc}` : '',
    premise ? `前提剧情与关系：\n${premise}` : '请创作一段自然有画面感、有张力的聊天记录。',
    style ? `文风/语气要求：\n${style}` : '',
    isContinue ? `已有聊天记录（请自然衔接续写）：\n${history}` : '',
    `请${isContinue ? '续写' : '生成'}约 ${Math.max(4, Math.min(24, Number(msgCount) || 12))} 条消息，可适当穿插 1~2 条照片/语音/红包/转账/定位/通话等丰富气泡。`,
  ].filter(Boolean).join('\n\n');

  return { systemPrompt, userPrompt };
}

export async function generateForumPost(params) {
  const { systemPrompt, userPrompt } = buildForumPostPrompts(params);
  const raw = await callTheaterLLM({ apiConfig: params.apiConfig, systemPrompt, userPrompt, fetchImpl: params.fetchImpl, signal: params.signal });
  const json = extractJsonPayload(raw);
  return {
    ...json,
    posterType: params.posterType || 'netizen',
    premise: params.premise || '',
    style: params.style || '',
    charNames: params.charNames || [],
  };
}

export async function continueForumReplies(params) {
  const { systemPrompt, userPrompt } = buildForumContinuePrompts(params);
  const raw = await callTheaterLLM({ apiConfig: params.apiConfig, systemPrompt, userPrompt, fetchImpl: params.fetchImpl, signal: params.signal });
  const json = extractJsonPayload(raw);
  return Array.isArray(json) ? json : (Array.isArray(json?.comments) ? json.comments : []);
}

export async function generateAo3Work(params) {
  const { systemPrompt, userPrompt } = buildAo3WorkPrompts(params);
  const raw = await callTheaterLLM({ apiConfig: params.apiConfig, systemPrompt, userPrompt, fetchImpl: params.fetchImpl, signal: params.signal });
  const json = extractJsonPayload(raw);
  return {
    ...json,
    rating: json.rating || params.rating || 'T',
    relationshipType: params.relationshipType || 'CP',
    allowCharPairings: Boolean(params.allowCharPairings),
    characters: params.characters || [],
    premise: params.premise || '',
    style: params.style || '',
    chapters: [{ title: json.chapterTitle || '第一章', content: json.content || '' }],
  };
}

export async function generateAo3Chapter(params) {
  const { systemPrompt, userPrompt } = buildAo3ChapterPrompts(params);
  const raw = await callTheaterLLM({ apiConfig: params.apiConfig, systemPrompt, userPrompt, fetchImpl: params.fetchImpl, signal: params.signal });
  const json = extractJsonPayload(raw);
  return {
    chapter: {
      title: json.chapterTitle || `第 ${(params.work?.chapters?.length || 0) + 1} 章`,
      content: json.content || '',
    },
    comments: Array.isArray(json.comments) ? json.comments : [],
  };
}

export async function generateFoundPhoneChat(params) {
  const { systemPrompt, userPrompt } = buildFoundPhonePrompts(params);
  const raw = await callTheaterLLM({ apiConfig: params.apiConfig, systemPrompt, userPrompt, fetchImpl: params.fetchImpl, signal: params.signal });
  const json = extractJsonPayload(raw);
  return {
    title: json.title || params.title || `${params.charName || 'TA'} 的聊天体`,
    messages: Array.isArray(json) ? json : (Array.isArray(json?.messages) ? json.messages : []),
  };
}
