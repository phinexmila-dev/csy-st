/**
 * Prompt Builder for CSY-ST
 * Assembles context cleanly:
 * - Character Card & User Persona from SillyTavern (read-only)
 * - World Info from SillyTavern (read-only) + Phone-only Extra Lore
 * - Offline Plot Context from BaiBaiBook + Recent ST Floors (read-only, NEVER saved to online memory)
 * - Online Memories & Online Chat History from CSY-ST IndexedDB (online only)
 */

import { cosineSimilarity } from './apiClient.js';

export function recallOnlineMemories({ memories, queryText = '', queryEmbedding = null, limit = 6 }) {
    if (!Array.isArray(memories) || memories.length === 0 || limit <= 0) return [];

    // Prefer vector cosine similarity when embeddings are available
    if (Array.isArray(queryEmbedding) && queryEmbedding.length > 0) {
        const scored = memories
            .filter(m => Array.isArray(m.embedding) && m.embedding.length === queryEmbedding.length)
            .map(m => ({ mem: m, score: cosineSimilarity(queryEmbedding, m.embedding) }))
            .sort((a, b) => b.score - a.score);
        if (scored.length > 0) {
            return scored.slice(0, limit).map(x => x.mem);
        }
    }

    // Fallback: keyword overlap + recency
    const q = String(queryText || '').toLowerCase();
    const tokens = q.split(/[\s,，。！？!?;；、]+/).filter(t => t.length >= 2);
    const scored = memories.map((m, idx) => {
        const hay = `${m.title || ''} ${m.content || ''} ${m.mood || ''}`.toLowerCase();
        let hits = 0;
        for (const t of tokens) {
            if (hay.includes(t)) hits += 1;
        }
        const recencyBoost = Math.max(0, 1 - idx * 0.08);
        return { mem: m, score: hits * 2 + recencyBoost };
    });

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, limit).map(x => x.mem);
}

export function buildCharacterBasePrompt({
    charState,
    charExtra,
    userPersona,
    userExtras,
    worldInfoEntries = [],
    baibaiContext = null,
    recentStFloors = [],
    recalledOnlineMemories = [],
    settings,
}) {
    const userName = userExtras?.nicknameOverride?.trim() || userPersona?.name || 'User';
    const charName = charState?.name || '角色';
    const sections = [];

    sections.push(
        `你正在手机聊天软件（CSY 小手机）里与「${userName}」进行线上互动。请完全以「${charName}」的身份、口吻和性格自然交流，像真人发手机消息一样回复，不要使用舞台剧本格式或旁白（除非角色本来就习惯这样发消息）。`
    );

    // 1. Character Card (synced from ST)
    const charParts = [];
    if (charState?.description) charParts.push(`角色设定：\n${charState.description}`);
    if (charState?.personality) charParts.push(`性格特点：\n${charState.personality}`);
    if (charState?.isGroup && charState.groupName) {
        sections.push(`这是「${charState.groupName}」的手机群聊。只代表「${charName}」发言，不替其他成员或用户说话。`);
    }
    if (charState?.mesExample) charParts.push(`口吻示例：\n${charState.mesExample.slice(0, 2400)}`);
    if (charState?.scenario) charParts.push(`基础背景：\n${charState.scenario}`);
    if (charExtra?.lifeProfile) charParts.push(`生活底稿（日常习惯与作息）：\n${charExtra.lifeProfile}`);
    if (charParts.length > 0) {
        sections.push(`## 角色资料（同步自酒馆）\n${charParts.join('\n\n')}`);
    }

    // 2. User Persona (synced from ST + phone extras)
    const userParts = [`用户称呼：${userName}`];
    if (userPersona?.personaDescription) userParts.push(`用户人设：${userPersona.personaDescription}`);
    if (userExtras?.extraBio) userParts.push(`补充说明：${userExtras.extraBio}`);
    sections.push(`## 互动对象（User）\n${userParts.join('\n')}`);

    // 3. World Info (synced from ST + phone online extra lore)
    if (settings?.sync?.includeStWorldInfo !== false && Array.isArray(worldInfoEntries) && worldInfoEntries.length > 0) {
        const wiLines = worldInfoEntries.map(e => `- [${e.comment}] ${e.content}`).join('\n');
        sections.push(`## 世界书设定（同步自酒馆）\n${wiLines}`);
    }
    if (charExtra?.onlineExtraLore?.trim()) {
        sections.push(`## 线上小手机补充设定\n${charExtra.onlineExtraLore.trim()}`);
    }

    // 4. Offline Plot Context (Strictly Read-Only from BaiBaiBook and/or ST Native Floors with Regex)
    const offlineParts = [];
    const preferNative = settings?.sync?.offlineSource === 'st_native';
    const hasBaiBai = !preferNative && settings?.sync?.includeBaiBaiBook !== false && baibaiContext?.available && baibaiContext?.chatMatched && baibaiContext?.formattedContext;
    if (hasBaiBai) {
        offlineParts.push(baibaiContext.formattedContext.slice(0, 14000));
        if (!baibaiContext.coverage?.complete) offlineParts.push('柏宝书尚未完整覆盖当前剧情；不以缺失或旧摘要补写事实，发生冲突以当前选中楼层为准。');
    }
    const allowFloors = Array.isArray(recentStFloors) && recentStFloors.length > 0 && (
        settings?.sync?.includeStRecentFloors !== false
        || (!preferNative && settings?.sync?.includeBaiBaiBook !== false && !baibaiContext?.available)
    );
    if (allowFloors) {
        const floorText = recentStFloors
            .map(f => `[第${f.floor}楼] ${f.name}: ${f.text.slice(0, 500)}`)
            .join('\n');
        const floorLabel = hasBaiBai
            ? '最近酒馆线下剧情原文（只读参考，已过滤隐藏与 Regex）：'
            : '当前酒馆线下楼层（原生上下文，已过滤隐藏楼层与 Regex 裁剪内容）：';
        offlineParts.push(`${floorLabel}\n${floorText}`);
    }
    if (offlineParts.length > 0) {
        const heading = hasBaiBai
            ? '## 线下剧情记忆（来自酒馆与柏宝书 · 只读参考）'
            : '## 线下剧情上下文（来自酒馆当前楼层 · 只读参考）';
        sections.push(
            `${heading}\n以下内容是你们在线下刚经历或此前发生过的事，请自然记得它们；但现在是在手机上聊天，不要重演线下场景。\n\n${offlineParts.join('\n\n')}`
        );
    }

    // 5. Online Memories (Strictly Online-Only from CSY-ST DB)
    if (Array.isArray(recalledOnlineMemories) && recalledOnlineMemories.length > 0) {
        const memLines = recalledOnlineMemories
            .map(m => `- (${m.date} · ${m.mood || '平静'}) ${m.title}：${m.content}`)
            .join('\n');
        sections.push(`## 线上专属记忆（小手机记忆库）\n${memLines}`);
    }

    return sections.join('\n\n---\n\n').replace(/\{\{(char|user)\}\}/gi, (_, which) => which.toLowerCase() === 'char' ? charName : userName);
}

export function buildOnlineChatMessages({ systemPrompt, onlineMessages, contextCount = 30 }) {
    const msgs = [{ role: 'system', content: systemPrompt }];
    const slice = (onlineMessages || []).slice(-Math.max(1, contextCount));
    for (const m of slice) {
        if (m.role === 'user' || m.role === 'assistant') {
            const prefix = m.type === 'transfer' ? '[转账] ' : (m.type === 'poke' ? '[拍了拍] ' : '');
            msgs.push({
                role: m.role,
                content: `${m.role === 'assistant' && m.meta?.speakerName ? `[${m.meta.speakerName}] ` : ''}${prefix}${m.content}`,
            });
        }
    }
    return msgs;
}

export function buildInnerVoiceMessages({ charName, userName, recentOnlineMessages, latestReply }) {
    const recent = (recentOnlineMessages || [])
        .slice(-6)
        .map(m => `${m.role === 'user' ? userName : charName}: ${m.content}`)
        .join('\n');
    return [
        {
            role: 'system',
            content: `你是「${charName}」的内心独白记录器。请根据最近几句手机聊天和角色刚刚发出的回复，写一段 1~3 句真实、细腻、没说出口的「心声」（第一人称），字数 40~100 字，不要加任何标签或解释。`,
        },
        {
            role: 'user',
            content: `最近聊天：\n${recent}\n\n角色刚刚发出的消息：\n${latestReply}`,
        },
    ];
}

/**
 * Online-only memory summarization prompt.
 * Strictly receives ONLY online phone messages (NEVER ST/BaiBaiBook offline text).
 */
export function buildOnlineMemorySummaryMessages({ charName, userName, onlineMessages }) {
    const lines = (onlineMessages || [])
        .filter(m => m.role === 'user' || m.role === 'assistant')
        .map(m => `${m.role === 'user' ? userName : charName}: ${m.content}`)
        .join('\n');

    return [
        {
            role: 'system',
            content: '你负责把「线上小手机聊天记录」整理成一条精炼的线上记忆归档。只总结提供的线上聊天，不要编造线下剧情。请严格返回 JSON：{"title":"简短标题(12字内)","mood":"2-4字情绪","content":"100-220字客观且有温度的线上记忆总结"}',
        },
        {
            role: 'user',
            content: `以下为「${userName}」与「${charName}」的线上聊天记录：\n${lines}`,
        },
    ];
}

export function buildMomentMessages({ baseSystemPrompt, charName, recentOnlineMessages }) {
    const recent = (recentOnlineMessages || [])
        .slice(-8)
        .map(m => `${m.role === 'user' ? 'User' : charName}: ${m.content}`)
        .join('\n');

    return [
        { role: 'system', content: baseSystemPrompt },
        {
            role: 'user',
            content: `请以「${charName}」的身份发一条新的朋友圈动态，可以自然呼应最近的线上聊天或线下近况。请严格返回 JSON：{"content":"朋友圈正文(30-140字)","location":"可选定位","mood":"2-4字心情"}\n\n近期线上聊天：\n${recent || '（暂无）'}`,
        },
    ];
}

export function buildMomentCommentReplyMessages({ baseSystemPrompt, charName, userName, momentContent, userComment }) {
    return [
        { role: 'system', content: baseSystemPrompt },
        {
            role: 'user',
            content: `你刚刚发了一条朋友圈：「${momentContent}」。\n「${userName}」在下面评论说：「${userComment}」。\n请以「${charName}」的口吻简短回复这条评论（1~2句话，不要加引号或前缀）。`,
        },
    ];
}

export function buildNewspaperOrDreamMessages({ baseSystemPrompt, kind = 'newspaper', charName, userName, recentOnlineMessages }) {
    const recent = (recentOnlineMessages || [])
        .slice(-12)
        .map(m => `${m.role === 'user' ? userName : charName}: ${m.content}`)
        .join('\n');

    if (kind === 'dream') {
        return [
            { role: 'system', content: baseSystemPrompt },
            {
                role: 'user',
                content: `请写一份「${charName}」昨晚的「清醒梦」梦境切片：它不是机械总结，而是把你们最近的线上互动与线下经历揉进潜意识里的意象与情绪回声。请严格返回 JSON：{"title":"梦境标题","content":"200-380字梦境正文"}\n\n近期线上聊天：\n${recent || '（暂无）'}`,
            },
        ];
    }

    return [
        { role: 'system', content: baseSystemPrompt },
        {
            role: 'user',
            content: `请为「${userName}」和「${charName}」生成一期风格轻松温暖的「昨日小报」，结合最近的线上互动和线下近况，包含头条、小花絮和今日天气/运势小贴士。请严格返回 JSON：{"title":"小报头版标题","content":"220-400字小报正文"}\n\n近期线上聊天：\n${recent || '（暂无）'}`,
        },
    ];
}

export function buildCheckPhoneMessages({ baseSystemPrompt, charName, userName, recentOnlineMessages }) {
    const recent = (recentOnlineMessages || [])
        .slice(-10)
        .map(m => `${m.role === 'user' ? userName : charName}: ${m.content}`)
        .join('\n');

    return [
        { role: 'system', content: baseSystemPrompt },
        {
            role: 'user',
            content: `「${userName}」偷偷看了一眼「${charName}」的手机。请根据角色当前的线上和线下状态，生成手机里的私密生活切片。请严格返回 JSON：{"notes":["备忘录1","备忘录2"],"searches":["最近搜索1","最近搜索2","最近搜索3"],"drafts":["没发出去的草稿1"],"music":"正在循环的歌名与歌手","summary":"一句话氛围总结"}\n\n近期线上聊天：\n${recent || '（暂无）'}`,
        },
    ];
}

export function buildDiaryReplyMessages({ baseSystemPrompt, charName, userName, userEntry }) {
    return [
        { role: 'system', content: baseSystemPrompt },
        {
            role: 'user',
            content: `「${userName}」在你们的交换日记本里写下了今天的一页：\n\n${userEntry}\n\n请以「${charName}」的身份，认真、温柔且符合人设地写一段交换日记回信（120~280字）。`,
        },
    ];
}

export function parseJsonSafe(raw, fallback) {
    const text = String(raw || '').trim();
    const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
    const candidate = fenced ? fenced[1].trim() : text;
    const start = candidate.indexOf('{');
    const end = candidate.lastIndexOf('}');
    if (start >= 0 && end > start) {
        try {
            return JSON.parse(candidate.slice(start, end + 1));
        } catch {
            return fallback;
        }
    }
    return fallback;
}
