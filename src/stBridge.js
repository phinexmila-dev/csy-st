/**
 * SillyTavern 1.19.1 Host Bridge (Strictly Read-Only)
 * Syncs Character Card, Current User Persona, bounded World Info subset,
 * and recent ST chat floors without mutating ST state or calling ST generation APIs.
 */

const KNOWN_WI_DECORATORS = ['@@activate', '@@dont_activate'];
const MAX_WI_ENTRIES_HARD_CAP = 50;
const DEFAULT_WI_MAX_ENTRIES = 18;
const DEFAULT_WI_MAX_CHARS_PER_ENTRY = 1200;
const DEFAULT_WI_MAX_TOTAL_CHARS = 8000;
const REGEX_LITERAL_RE = /^\/(.+)\/([gimsuy]*)$/;

let cachedPersonasModule = null;
let cachedWorldInfoModule = null;
let cachedRegexModule = null;
let readOnlyModulesPromise = null;

function normalizeId(value) {
    if (value === null || value === undefined) return '';
    return String(value).trim();
}

function stripFileExtension(filename) {
    const clean = normalizeId(filename);
    if (!clean) return '';
    return clean.replace(/\.[^/.]+$/, '');
}

function escapeRegExp(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function isSTBrowserRuntime() {
    return (
        typeof window !== 'undefined'
        && typeof document !== 'undefined'
        && typeof location !== 'undefined'
        && /^https?:$/i.test(String(location.protocol || ''))
    );
}

/**
 * Optionally loads read-only ST modules (/scripts/personas.js, /scripts/world-info.js)
 * in a browser ST runtime so current persona ID, global WI, and aux charLore are accessible.
 * Never throws and never mutates ST module state.
 */
export async function primeSTReadOnlyModules(overrides = null) {
    if (overrides && typeof overrides === 'object') {
        return {
            personas: overrides.personas ?? null,
            worldInfo: overrides.worldInfo ?? null,
            regex: overrides.regex ?? null,
        };
    }

    if (cachedPersonasModule || cachedWorldInfoModule || cachedRegexModule) {
        return {
            personas: cachedPersonasModule,
            worldInfo: cachedWorldInfoModule,
            regex: cachedRegexModule,
        };
    }

    if (!isSTBrowserRuntime()) {
        return { personas: null, worldInfo: null, regex: null };
    }

    if (!readOnlyModulesPromise) {
        const personasPath = '/scripts/personas.js';
        const worldInfoPath = '/scripts/world-info.js';
        const regexPath = '/scripts/extensions/regex/engine.js';
        readOnlyModulesPromise = Promise.all([
            import(/* @vite-ignore */ personasPath).catch(() => null),
            import(/* @vite-ignore */ worldInfoPath).catch(() => null),
            import(/* @vite-ignore */ regexPath).catch(() => null),
        ]).then(([personas, worldInfo, regex]) => {
            cachedPersonasModule = personas || null;
            cachedWorldInfoModule = worldInfo || null;
            cachedRegexModule = regex || null;
            return {
                personas: cachedPersonasModule,
                worldInfo: cachedWorldInfoModule,
                regex: cachedRegexModule,
            };
        });
    }

    return readOnlyModulesPromise;
}

export function getSTContext() {
    if (typeof globalThis.SillyTavern?.getContext === 'function') {
        try {
            return globalThis.SillyTavern.getContext();
        } catch {
            return null;
        }
    }
    return null;
}

function resolveCurrentChatId(ctx, fallback = '') {
    if (typeof ctx?.getCurrentChatId === 'function') {
        // A present but empty/throwing live accessor means the host is between chats.
        // Do not resurrect the last chat from an old character object or context snapshot.
        try { return normalizeId(ctx.getCurrentChatId()); } catch { return ''; }
    }
    if (ctx && 'chatId' in ctx) return normalizeId(ctx.chatId);
    return normalizeId(fallback);
}

function buildAvatarUrl(ctx, type, file) {
    const clean = normalizeId(file);
    if (!clean || clean === 'none') return '';
    if (typeof ctx?.getThumbnailUrl === 'function') {
        try {
            const url = normalizeId(ctx.getThumbnailUrl(type, clean));
            if (url) return url;
        } catch {
            // Fall back to canonical path
        }
    }
    if (type === 'persona') {
        return `/User Avatars/${encodeURIComponent(clean)}`;
    }
    return `/characters/${encodeURIComponent(clean)}`;
}

function makeDisconnectedCharacterState({
    connected = false,
    isGroup = false,
    groupId = '',
    name = '未选择酒馆角色',
} = {}) {
    return {
        connected,
        hasActiveTarget: false,
        usable: false,
        charKey: '',
        scopeKey: '',
        chatId: '',
        isGroup,
        groupId,
        characterId: null,
        charaFilename: '',
        name,
        avatarUrl: '',
        description: '',
        personality: '',
        scenario: '',
        mesExample: '',
        firstMes: '',
        systemPrompt: '',
        worldName: '',
        groupMembers: [],
        disabledMembers: [],
    };
}

/**
 * Returns an isolated, read-only snapshot of the currently selected ST character or group.
 * Never falls back to a fake standalone chat bucket and never leaks stale state across transitions.
 */
export function getActiveCharacterState() {
    const ctx = getSTContext();
    if (!ctx) {
        return makeDisconnectedCharacterState({ connected: false, name: '未选择酒馆角色' });
    }

    // Group chat mode takes precedence over characterId (matches ST 1.19.1 getCurrentChatId & group peek behavior)
    const rawGroupId = normalizeId(ctx.groupId);
    if (rawGroupId) {
        const groups = Array.isArray(ctx.groups) ? ctx.groups : [];
        const group = groups.find(g => g && normalizeId(g.id) === rawGroupId) || null;
        if (!group) {
            return makeDisconnectedCharacterState({
                connected: true,
                isGroup: true,
                groupId: rawGroupId,
                name: '未选择群聊',
            });
        }

        const characters = Array.isArray(ctx.characters) ? ctx.characters : [];
        const disabledSet = new Set(
            (Array.isArray(group.disabled_members) ? group.disabled_members : [])
                .map(normalizeId)
                .filter(Boolean)
        );

        const activeMembers = [];
        const disabledMembers = [];

        for (const memberRef of (Array.isArray(group.members) ? group.members : [])) {
            const refKey = normalizeId(memberRef);
            if (!refKey) continue;

            const ch = characters.find(c =>
                c && (normalizeId(c.avatar) === refKey || normalizeId(c.name) === refKey)
            ) || null;

            const memberAvatar = normalizeId(ch?.avatar || refKey);
            const memberName = normalizeId(ch?.name || ch?.data?.name || refKey);
            const isDisabled = (
                disabledSet.has(refKey)
                || (memberAvatar && disabledSet.has(memberAvatar))
                || (memberName && disabledSet.has(memberName))
            );

            if (isDisabled) {
                disabledMembers.push({
                    name: memberName,
                    avatar: memberAvatar,
                });
                continue;
            }

            activeMembers.push({
                name: memberName,
                avatar: memberAvatar,
                charaFilename: stripFileExtension(memberAvatar),
                description: ch ? String(ch.description || ch.data?.description || '') : '',
                personality: ch ? String(ch.personality || ch.data?.personality || '') : '',
                scenario: ch ? String(ch.scenario || ch.data?.scenario || '') : '',
                mesExample: ch ? String(ch.mes_example || ch.data?.mes_example || '') : '',
                worldName: normalizeId(ch?.data?.extensions?.world),
            });
        }

        const canonicalGroupId = normalizeId(group.id);
        const chatId = resolveCurrentChatId(ctx, group.chat_id);
        const charKey = `st_group:${canonicalGroupId}`;
        const usable = Boolean(chatId);

        return {
            connected: true,
            hasActiveTarget: true,
            usable,
            charKey,
            scopeKey: usable ? `${charKey}::${chatId}` : '',
            chatId,
            isGroup: true,
            groupId: canonicalGroupId,
            characterId: null,
            charaFilename: '',
            name: normalizeId(group.name) || '酒馆群聊',
            avatarUrl: normalizeId(group.avatar_url),
            description: activeMembers
                .filter(m => m.description)
                .map(m => `【${m.name}】${m.description}`)
                .join('\n\n'),
            personality: activeMembers
                .filter(m => m.personality)
                .map(m => `${m.name}: ${m.personality}`)
                .join('\n'),
            scenario: '',
            mesExample: '',
            firstMes: '',
            systemPrompt: '',
            worldName: normalizeId(ctx.chatMetadata?.world_info),
            groupMembers: activeMembers,
            disabledMembers,
        };
    }

    // Single character mode
    const rawCharId = ctx.characterId;
    const hasCharId = rawCharId !== undefined && rawCharId !== null && String(rawCharId).trim() !== '';
    const ch = (hasCharId && Array.isArray(ctx.characters)) ? (ctx.characters[rawCharId] || null) : null;

    if (!ch || typeof ch !== 'object') {
        return makeDisconnectedCharacterState({
            connected: true,
            isGroup: false,
            name: '未选择角色',
        });
    }

    const data = ch.data && typeof ch.data === 'object' ? ch.data : {};
    const avatarFile = normalizeId(ch.avatar);
    const charaFilename = stripFileExtension(avatarFile);
    const avatarUrl = buildAvatarUrl(ctx, 'avatar', avatarFile);
    const chatId = resolveCurrentChatId(ctx, ch.chat);
    const worldName = normalizeId(data.extensions?.world) || normalizeId(ctx.chatMetadata?.world_info);
    const charKey = `st_char:${avatarFile || normalizeId(ch.name || data.name) || String(rawCharId)}`;
    const usable = Boolean(chatId);

    return {
        connected: true,
        hasActiveTarget: true,
        usable,
        charKey,
        scopeKey: usable ? `${charKey}::${chatId}` : '',
        chatId,
        isGroup: false,
        groupId: '',
        characterId: rawCharId,
        charaFilename,
        name: normalizeId(ch.name || data.name || ctx.name2) || '未命名角色',
        avatarUrl,
        description: String(ch.description || data.description || ''),
        personality: String(ch.personality || data.personality || ''),
        scenario: String(ch.scenario || data.scenario || ''),
        mesExample: String(ch.mes_example || data.mes_example || ''),
        firstMes: String(ch.first_mes || data.first_mes || ''),
        systemPrompt: String(data.system_prompt || ''),
        worldName,
        groupMembers: [],
        disabledMembers: [],
    };
}

function resolveCurrentPersonaKey(ctx, power, personasModule = null) {
    // 1. Authoritative ST 1.19.1 personas.js live export (user_avatar)
    const moduleKey = normalizeId(personasModule?.user_avatar ?? cachedPersonasModule?.user_avatar);
    if (moduleKey) return moduleKey;

    // 2. Direct context field if exposed by host/wrapper
    const ctxKey = normalizeId(ctx?.userAvatar ?? ctx?.user_avatar);
    if (ctxKey) return ctxKey;

    // 3. Read-only DOM selected persona container in ST UI
    if (typeof document !== 'undefined' && typeof document.querySelector === 'function') {
        try {
            const selectedEl = document.querySelector('#user_avatar_block .avatar-container.selected');
            const domKey = normalizeId(selectedEl?.getAttribute?.('data-avatar-id') ?? selectedEl?.dataset?.avatarId);
            if (domKey) return domKey;
        } catch {
            // Ignore DOM read errors
        }
    }

    // 4. Chat-locked persona in ST chat_metadata
    const chatLockedKey = normalizeId(ctx?.chatMetadata?.persona);
    if (chatLockedKey) return chatLockedKey;

    // 5. Infer unambiguously from power_user.personas matching current ctx.name1
    const currentName = normalizeId(ctx?.name1);
    const personasMap = power?.personas && typeof power.personas === 'object' ? power.personas : null;
    if (currentName && personasMap) {
        const matches = Object.entries(personasMap)
            .filter(([, pName]) => normalizeId(pName) === currentName)
            .map(([id]) => normalizeId(id))
            .filter(Boolean);

        if (matches.length === 1) {
            return matches[0];
        }
        if (matches.length > 1 && typeof power.persona_description === 'string') {
            const descMatches = matches.filter(id =>
                String(power.persona_descriptions?.[id]?.description ?? '') === power.persona_description
            );
            if (descMatches.length === 1) {
                return descMatches[0];
            }
        }
    }

    // Never fall back to power.default_persona as if it were the active persona
    return '';
}

/**
 * Reads the CURRENT active User Persona from SillyTavern (strictly read-only).
 * Exposes the current persona ID as personaKey and never substitutes default_persona.
 */
export function getActiveUserPersona({ stModules = null } = {}) {
    const ctx = getSTContext();
    if (!ctx) {
        return {
            personaKey: '',
            name: 'User',
            personaDescription: '',
            avatarUrl: '',
            lorebook: '',
        };
    }

    const power = ctx.powerUserSettings && typeof ctx.powerUserSettings === 'object'
        ? ctx.powerUserSettings
        : {};
    const personaKey = resolveCurrentPersonaKey(ctx, power, stModules?.personas || null);
    const descriptor = (personaKey && power.persona_descriptions && typeof power.persona_descriptions === 'object')
        ? (power.persona_descriptions[personaKey] || null)
        : null;

    const name = normalizeId(ctx.name1)
        || (personaKey ? normalizeId(power.personas?.[personaKey]) : '')
        || 'User';
    const personaDescription = typeof power.persona_description === 'string'
        ? power.persona_description
        : (typeof descriptor?.description === 'string' ? descriptor.description : '');
    const lorebook = normalizeId(power.persona_description_lorebook)
        || normalizeId(descriptor?.lorebook);
    const avatarUrl = personaKey ? buildAvatarUrl(ctx, 'persona', personaKey) : '';

    return {
        personaKey,
        name,
        personaDescription,
        avatarUrl,
        lorebook,
    };
}

function isHiddenOrSystemMessage(message, extra, swipeExtra) {
    if (message.is_system === true) return true;
    if (message.is_hidden === true) return true;
    if (extra.is_hidden === true || extra.hidden === true) return true;
    if (swipeExtra.is_hidden === true || swipeExtra.hidden === true) return true;
    if (extra.bbs_hidden === true || swipeExtra.bbs_hidden === true) return true;
    return false;
}

function isPrivateMessage(message, extra, swipeExtra) {
    if (message.is_private === true) return true;
    if (extra.is_private === true || extra.private === true) return true;
    if (swipeExtra.is_private === true || swipeExtra.private === true) return true;
    return false;
}

function isOmittedMessage(extra, swipeExtra) {
    if (extra.bbs_omit === true || swipeExtra.bbs_omit === true) return true;
    if (extra.bbs_internal_notice || swipeExtra.bbs_internal_notice) return true;
    return false;
}

function isNonDialogueSystemBanner(extra, swipeExtra) {
    if (extra.isSmallSys === true || swipeExtra.isSmallSys === true) return true;
    if (extra.type || swipeExtra.type) return true;
    return false;
}

function compileRegexString(raw) {
    const str = String(raw || '');
    if (!str) return null;
    try {
        const m = str.match(/^\/([\s\S]+)\/([gimsuyd]*)$/);
        if (m) return new RegExp(m[1], m[2]);
        return new RegExp(str, 'g');
    } catch {
        return null;
    }
}

/**
 * Strictly read-only inspection of current SillyTavern Regex scripts
 * (Global + Character Scoped + Preset). Never mutates Tavern's script objects.
 */
export function getSTRegexScripts(options = {}) {
    const ctx = getSTContext();
    if (!ctx) return [];
    const regexMod = options?.stModules?.regex || cachedRegexModule;
    const includeDisplayOnly = Boolean(options?.includeDisplayOnly);
    const out = [];
    const seen = new Set();

    const pushList = (list, scope) => {
        if (!Array.isArray(list)) return;
        for (let i = 0; i < list.length; i++) {
            const s = list[i];
            if (!s || typeof s !== 'object') continue;
            const markdownOnly = Boolean(s.markdownOnly);
            const promptOnly = Boolean(s.promptOnly);
            // Skip display-only ("只显示不修改") regexes by default so beautification/HTML rules never clutter or corrupt phone prompts
            if (!includeDisplayOnly && markdownOnly && !promptOnly) continue;
            const id = String(s.id || `${scope}_${i}_${s.scriptName || 'unnamed'}`);
            if (seen.has(id)) continue;
            seen.add(id);
            out.push({
                id,
                scriptName: String(s.scriptName || `未命名规则 #${i + 1}`),
                scope,
                findRegex: String(s.findRegex || ''),
                replaceString: String(s.replaceString ?? ''),
                tavernDisabled: Boolean(s.disabled),
                markdownOnly,
                promptOnly,
                placement: Array.isArray(s.placement) ? [...s.placement] : [],
                minDepth: s.minDepth ?? null,
                maxDepth: s.maxDepth ?? null,
                rawScript: s,
            });
        }
    };

    // 1. Global regex scripts
    pushList(ctx.extensionSettings?.regex, 'global');

    // 2. Preset regex scripts (if ST exposes getScriptsByType)
    if (typeof regexMod?.getScriptsByType === 'function') {
        try {
            const presetType = regexMod.SCRIPT_TYPES?.PRESET ?? 2;
            pushList(regexMod.getScriptsByType(presetType, { allowedOnly: false }), 'preset');
        } catch {
            // optional on older ST versions
        }
    }

    // 3. Character-scoped regex scripts
    const charId = ctx.characterId;
    const activeChar = Array.isArray(ctx.characters) && charId !== undefined && charId !== null
        ? ctx.characters[charId]
        : null;
    pushList(activeChar?.data?.extensions?.regex_scripts, 'character');

    return out;
}

function applyPhoneRegexScripts(text, scripts, overrides, { placement, characterOverride, isMarkdown, isPrompt, depth, regexMod }) {
    let out = text;
    const runNative = typeof regexMod?.runRegexScript === 'function' ? regexMod.runRegexScript : null;

    for (const item of scripts) {
        const enabled = Object.prototype.hasOwnProperty.call(overrides, item.id)
            ? Boolean(overrides[item.id])
            : !item.tavernDisabled;
        if (!enabled) continue;

        const matchesMode = (
            (item.markdownOnly && isMarkdown)
            || (item.promptOnly && isPrompt)
            || (!item.markdownOnly && !item.promptOnly && (!isMarkdown && !isPrompt || (item.tavernDisabled && isPrompt)))
        );
        if (!matchesMode) continue;

        if (typeof depth === 'number') {
            if (item.minDepth !== null && !Number.isNaN(Number(item.minDepth)) && Number(item.minDepth) >= -1 && depth < Number(item.minDepth)) continue;
            if (item.maxDepth !== null && !Number.isNaN(Number(item.maxDepth)) && Number(item.maxDepth) >= 0 && depth > Number(item.maxDepth)) continue;
        }

        if (item.placement.length > 0 && !item.placement.includes(placement)) continue;

        if (runNative && item.rawScript) {
            try {
                // Shallow clone with disabled:false so we NEVER mutate Tavern's script object.
                out = runNative({ ...item.rawScript, disabled: false }, out, { characterOverride });
            } catch {
                // skip faulty script
            }
        } else {
            const re = compileRegexString(item.findRegex);
            if (re) {
                try {
                    out = out.replace(re, item.replaceString);
                } catch {
                    // skip faulty script
                }
            }
        }
        if (typeof out !== 'string' || !out.trim()) return '';
    }
    return out;
}

/**
 * Strictly read-only inspection of hidden floors in ST's active chat.
 * Never mutates ctx.chat[i].is_system.
 */
export function getHiddenSTFloors() {
    const ctx = getSTContext();
    if (!ctx || !Array.isArray(ctx.chat)) return [];
    const charState = getActiveCharacterState();
    if (!charState.usable) return [];

    const hidden = [];
    for (let i = 0; i < ctx.chat.length; i++) {
        const m = ctx.chat[i];
        if (!m || typeof m !== 'object') continue;

        const hasValidSwipe = (
            Array.isArray(m.swipes)
            && Number.isInteger(m.swipe_id)
            && m.swipe_id >= 0
            && m.swipe_id < m.swipes.length
            && typeof m.swipes[m.swipe_id] === 'string'
        );
        const swipeInfo = (
            hasValidSwipe
            && Array.isArray(m.swipe_info)
            && m.swipe_info[m.swipe_id]
            && typeof m.swipe_info[m.swipe_id] === 'object'
        ) ? m.swipe_info[m.swipe_id] : null;
        const extra = m.extra && typeof m.extra === 'object' ? m.extra : {};
        const swipeExtra = swipeInfo?.extra && typeof swipeInfo.extra === 'object' ? swipeInfo.extra : {};

        if (isNonDialogueSystemBanner(extra, swipeExtra)) continue;
        if (!isHiddenOrSystemMessage(m, extra, swipeExtra)) continue;

        const rawText = hasValidSwipe ? m.swipes[m.swipe_id] : (typeof m.mes === 'string' ? m.mes : '');
        const cleanText = String(rawText).trim();
        const isUser = Boolean(m.is_user);
        hidden.push({
            floor: i,
            isUser,
            name: normalizeId(m.name) || (isUser ? (normalizeId(ctx.name1) || 'User') : (normalizeId(ctx.name2) || charState.name || 'Char')),
            preview: cleanText.replace(/\s+/g, ' ').slice(0, 120),
            fullLength: cleanText.length,
            sendDate: swipeInfo?.send_date || m.send_date || '',
        });
    }
    return hidden;
}

/**
 * Reads recent visible messages from ST's active chat (strictly read-only).
 * Respects selected swipe, filters out hidden/private/omitted/system floors,
 * supports unlimited floor counts (limit = Infinity), phone-only unhidden floors,
 * and phone-only Regex overrides without ever mutating Tavern state.
 */
export function getRecentSTFloors(limit = 6, options = {}) {
    const ctx = getSTContext();
    const isUnlimited = limit === Infinity;
    if (!ctx || !Array.isArray(ctx.chat) || (!isUnlimited && (!Number.isFinite(limit) || limit <= 0))) return [];

    const charState = getActiveCharacterState();
    if (!charState.usable) return [];

    const {
        includeHidden = false,
        unhiddenFloors = null,
        includePrivate = false,
        includeOmitted = false,
        applyRegex = true,
        regexOverrides = null,
        strictVisible = false,
        stModules = null,
        role = 'all',
        minFloor = 0,
        maxFloor = Infinity,
        maxCharsPerFloor = 0,
    } = options && typeof options === 'object' ? options : {};

    const unhiddenSet = unhiddenFloors instanceof Set
        ? unhiddenFloors
        : (Array.isArray(unhiddenFloors) && unhiddenFloors.length ? new Set(unhiddenFloors.map(Number)) : null);

    const regexMod = stModules?.regex || cachedRegexModule;
    const regexFn = typeof regexMod?.getRegexedString === 'function'
        ? regexMod.getRegexedString
        : (typeof ctx.getRegexedString === 'function' ? ctx.getRegexedString : null);
    const regexPlacement = regexMod?.regex_placement || { USER_INPUT: 1, AI_OUTPUT: 2 };
    const hasRegexOverrides = Boolean(regexOverrides && typeof regexOverrides === 'object' && Object.keys(regexOverrides).length > 0);
    const overrideScripts = hasRegexOverrides ? getSTRegexScripts({ stModules }) : null;

    const rawVisible = [];
    for (let i = 0; i < ctx.chat.length; i++) {
        if (i < minFloor || i > maxFloor) continue;
        const m = ctx.chat[i];
        if (!m || typeof m !== 'object') continue;

        const hasValidSwipe = (
            Array.isArray(m.swipes)
            && Number.isInteger(m.swipe_id)
            && m.swipe_id >= 0
            && m.swipe_id < m.swipes.length
            && typeof m.swipes[m.swipe_id] === 'string'
        );
        const swipeInfo = (
            hasValidSwipe
            && Array.isArray(m.swipe_info)
            && m.swipe_info[m.swipe_id]
            && typeof m.swipe_info[m.swipe_id] === 'object'
        ) ? m.swipe_info[m.swipe_id] : null;

        const extra = m.extra && typeof m.extra === 'object' ? m.extra : {};
        const swipeExtra = swipeInfo?.extra && typeof swipeInfo.extra === 'object' ? swipeInfo.extra : {};

        if (isNonDialogueSystemBanner(extra, swipeExtra)) continue;
        const isUnhiddenInPhone = unhiddenSet ? unhiddenSet.has(i) : false;
        if (!includeHidden && !isUnhiddenInPhone && isHiddenOrSystemMessage(m, extra, swipeExtra)) continue;
        if (!includePrivate && isPrivateMessage(m, extra, swipeExtra)) continue;
        if (!includeOmitted && isOmittedMessage(extra, swipeExtra)) continue;

        const isUser = Boolean(m.is_user);
        if (role === 'user' && !isUser) continue;
        if (role === 'assistant' && isUser) continue;

        const rawText = hasValidSwipe ? m.swipes[m.swipe_id] : (typeof m.mes === 'string' ? m.mes : '');
        const initialText = String(rawText).trim();
        if (!initialText) continue;

        rawVisible.push({
            floor: i,
            isUser,
            name: normalizeId(m.name) || (isUser ? (normalizeId(ctx.name1) || 'User') : (normalizeId(ctx.name2) || charState.name || 'Char')),
            rawText: initialText,
            sendDate: swipeInfo?.send_date || m.send_date || '',
        });
    }

    const visible = [];
    const totalVisible = rawVisible.length;
    for (let idx = 0; idx < totalVisible; idx++) {
        const item = rawVisible[idx];
        let text = item.rawText;

        if (applyRegex !== false && hasRegexOverrides && overrideScripts) {
            const depth = totalVisible - 1 - idx;
            const placement = item.isUser ? (regexPlacement.USER_INPUT ?? 1) : (regexPlacement.AI_OUTPUT ?? 2);
            const charOverride = item.isUser ? undefined : item.name;
            if (strictVisible) {
                text = applyPhoneRegexScripts(text, overrideScripts, regexOverrides, {
                    placement, characterOverride: charOverride, isMarkdown: true, isPrompt: false, depth, regexMod,
                });
                if (!text.trim()) continue;
            }
            text = applyPhoneRegexScripts(text, overrideScripts, regexOverrides, {
                placement, characterOverride: charOverride, isMarkdown: false, isPrompt: true, depth, regexMod,
            }).trim();
        } else if (applyRegex !== false && regexFn) {
            const depth = totalVisible - 1 - idx;
            const placement = item.isUser ? (regexPlacement.USER_INPUT ?? 1) : (regexPlacement.AI_OUTPUT ?? 2);
            try {
                if(strictVisible){
                    // Apply display-only cuts too, then prompt-only cuts to the *remaining* text.
                    text=regexFn(text,placement,{characterOverride:item.isUser?undefined:item.name,isMarkdown:true,isPrompt:false,depth});
                    if(typeof text!=='string'||!text.trim())continue;
                }
                const processed = regexFn(text, placement, {
                    characterOverride: item.isUser ? undefined : item.name,
                    isPrompt: true,
                    depth,
                });
                if (typeof processed === 'string') {
                    text = processed.trim();
                } else if(strictVisible)continue;
            } catch {
                if(strictVisible)continue; // never fall back to a floor whose visibility could not be verified
            }
        } else if(applyRegex !== false && strictVisible && isSTBrowserRuntime() && !regexFn){
            // A broken/absent engine must not inadvertently disclose raw stored chat.
            const el=document.querySelector(`#chat .mes[mesid="${item.floor}"] .mes_text`);if(!el||!el.getClientRects().length)continue;
            // The screen cannot prove that a prompt-only rule didn't cut additional content.
            if(!(ctx.extensionSettings?.disabledExtensions||[]).includes('regex'))continue;
            text=el.innerText||'';
        }

        if (!text) continue;
        if (Number.isFinite(maxCharsPerFloor) && maxCharsPerFloor > 0 && text.length > maxCharsPerFloor) {
            text = text.slice(0, Math.floor(maxCharsPerFloor));
        }

        visible.push({
            floor: item.floor,
            isUser: item.isUser,
            name: item.name,
            text,
            sendDate: item.sendDate,
        });
    }

    return isUnlimited ? visible : visible.slice(-Math.floor(limit));
}

function parseWIDecorators(content) {
    const text = String(content || '');
    if (!text.startsWith('@@')) {
        return { decorators: [], content: text };
    }

    const lines = text.split('\n');
    const decorators = [];
    let fallbacked = false;
    let bodyStart = lines.length;

    const isKnown = line => {
        const normalized = line.startsWith('@@@') ? line.slice(1) : line;
        return KNOWN_WI_DECORATORS.some(dec => normalized.startsWith(dec));
    };

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        if (line.startsWith('@@')) {
            if (line.startsWith('@@@') && !fallbacked) continue;
            if (isKnown(line)) {
                decorators.push(line.startsWith('@@@') ? line.slice(1) : line);
                fallbacked = false;
            } else {
                fallbacked = true;
            }
        } else {
            bodyStart = i;
            break;
        }
    }

    return {
        decorators,
        content: lines.slice(bodyStart).join('\n'),
    };
}

function isRegexKeyword(keyword) {
    return REGEX_LITERAL_RE.test(String(keyword || '').trim());
}

function matchPlainKeyword(haystack, rawNeedle, entry) {
    const needle = String(rawNeedle || '').trim();
    if (!needle || isRegexKeyword(needle)) return false;

    const caseSensitive = entry.caseSensitive === true;
    const h = caseSensitive ? haystack : haystack.toLowerCase();
    const n = caseSensitive ? needle : needle.toLowerCase();

    if (entry.matchWholeWords === true) {
        const parts = n.split(/\s+/);
        if (parts.length > 1) {
            return h.includes(n);
        }
        const re = new RegExp(`(?:^|\\W)(${escapeRegExp(n)})(?:$|\\W)`);
        return re.test(h);
    }

    return h.includes(n);
}

function evaluateCharacterFilter(entry, ctx, charState) {
    const filter = entry.characterFilter;
    if (!filter || typeof filter !== 'object') return { allowed: true, unsupported: false };

    const isExclude = Boolean(filter.isExclude);

    if (Array.isArray(filter.names) && filter.names.length > 0) {
        if (charState.isGroup || !charState.charaFilename) {
            return isExclude ? { allowed: true, unsupported: false } : { allowed: false, unsupported: true };
        }
        const included = filter.names.map(normalizeId).includes(charState.charaFilename);
        const filteredOut = isExclude ? included : !included;
        if (filteredOut) return { allowed: false, unsupported: false };
    }

    if (Array.isArray(filter.tags) && filter.tags.length > 0) {
        const tagMap = ctx?.tagMap && typeof ctx.tagMap === 'object' ? ctx.tagMap : null;
        const charAvatar = (!charState.isGroup && charState.characterId !== null && Array.isArray(ctx?.characters))
            ? normalizeId(ctx.characters[charState.characterId]?.avatar)
            : '';
        const tagList = (tagMap && charAvatar && Array.isArray(tagMap[charAvatar])) ? tagMap[charAvatar] : null;
        if (!tagList) {
            return isExclude ? { allowed: true, unsupported: false } : { allowed: false, unsupported: true };
        }
        const includesTag = tagList.some(tag => filter.tags.includes(tag));
        const filteredOut = isExclude ? includesTag : !includesTag;
        if (filteredOut) return { allowed: false, unsupported: false };
    }

    return { allowed: true, unsupported: false };
}

function evaluateSecondaryKeys(query, entry) {
    const secondary = Array.isArray(entry.keysecondary)
        ? entry.keysecondary.map(k => String(k || '').trim()).filter(Boolean)
        : [];
    if (entry.selective === false || secondary.length === 0) {
        return { matched: true, unsupported: false };
    }

    // Conservatively skip regex secondary keys rather than mis-evaluating NOT_ANY / AND_ALL
    if (secondary.some(isRegexKeyword)) {
        return { matched: false, unsupported: true };
    }

    const logic = entry.selectiveLogic ?? 0;
    let hasAny = false;
    let hasAll = true;
    for (const key of secondary) {
        const hit = matchPlainKeyword(query, key, entry);
        if (hit) hasAny = true;
        else hasAll = false;
    }

    switch (logic) {
        case 0: // AND_ANY
            return { matched: hasAny, unsupported: false };
        case 1: // NOT_ALL
            return { matched: !hasAll, unsupported: false };
        case 2: // NOT_ANY
            return { matched: !hasAny, unsupported: false };
        case 3: // AND_ALL
            return { matched: hasAll, unsupported: false };
        default:
            return { matched: false, unsupported: true };
    }
}

function collectActiveWorldBookSources(ctx, charState, userPersona, worldInfoModule) {
    const sources = {
        chat: [],
        persona: [],
        character: [],
        aux: [],
        global: [],
    };
    const bookNames = new Set();

    const addBook = (bucket, rawName) => {
        const name = normalizeId(rawName);
        if (!name) return;
        if (!sources[bucket].includes(name)) {
            sources[bucket].push(name);
        }
        bookNames.add(name);
    };

    // 1. Chat-bound world book
    addBook('chat', ctx.chatMetadata?.world_info);

    // 2. Current persona-bound world book (never default_persona)
    addBook('persona', userPersona.lorebook);

    // 3. Character primary world book(s) (enabled members only for groups)
    if (charState.isGroup) {
        for (const member of charState.groupMembers) {
            addBook('character', member.worldName);
        }
    } else if (charState.characterId !== null && Array.isArray(ctx.characters)) {
        const ch = ctx.characters[charState.characterId];
        addBook('character', ch?.data?.extensions?.world);
    }

    // 4. Auxiliary character lorebooks (world_info.charLore) where genuinely accessible
    const wiSettings = typeof worldInfoModule?.getWorldInfoSettings === 'function'
        ? worldInfoModule.getWorldInfoSettings()
        : null;
    const wiObj = worldInfoModule?.world_info || wiSettings?.world_info || ctx.worldInfo || null;
    const charLoreList = Array.isArray(wiObj?.charLore) ? wiObj.charLore : [];

    if (charLoreList.length > 0) {
        const targetFilenames = charState.isGroup
            ? charState.groupMembers.map(m => m.charaFilename).filter(Boolean)
            : (charState.charaFilename ? [charState.charaFilename] : []);

        for (const filename of targetFilenames) {
            const auxEntry = charLoreList.find(item => item && normalizeId(item.name) === filename);
            if (auxEntry && Array.isArray(auxEntry.extraBooks)) {
                for (const extraBook of auxEntry.extraBooks) {
                    addBook('aux', extraBook);
                }
            }
        }
    }

    // 5. Global selected world books (selected_world_info / globalSelect) where genuinely accessible
    const globalList = Array.isArray(worldInfoModule?.selected_world_info)
        ? worldInfoModule.selected_world_info
        : (Array.isArray(wiObj?.globalSelect)
            ? wiObj.globalSelect
            : (Array.isArray(ctx.selectedWorldInfo) ? ctx.selectedWorldInfo : []));

    for (const globalBook of globalList) {
        addBook('global', globalBook);
    }

    return {
        bookNames: Array.from(bookNames),
        sources,
    };
}

/**
 * Reads a bounded read-only subset of active ST World Info entries across
 * chat / current persona / character / auxiliary / global books where accessible.
 *
 * Contract:
 * - Constant entries + plain keyword matching only (not a full ST WI engine).
 * - Never wildcards non-constant entries on empty queryText.
 * - Never exposes private trigger keywords in returned comments or fields.
 * - Conservatively skips unsupported ST WI features (vectorized, outlets, triggers,
 *   recursion-delayed, timed delay, regex keys, unsatisfied character filters).
 */
export async function getActiveWorldInfoEntries({
    queryText = '',
    maxEntries = DEFAULT_WI_MAX_ENTRIES,
    maxCharsPerEntry = DEFAULT_WI_MAX_CHARS_PER_ENTRY,
    maxTotalChars = DEFAULT_WI_MAX_TOTAL_CHARS,
    stModules = null,
} = {}) {
    const emptyResult = {
        bookNames: [],
        entries: [],
        engine: 'bounded-readonly-subset',
        skippedUnsupportedCount: 0,
        sources: { chat: [], persona: [], character: [], aux: [], global: [] },
    };

    const ctx = getSTContext();
    if (!ctx || typeof ctx.loadWorldInfo !== 'function') {
        return emptyResult;
    }

    const charState = getActiveCharacterState();
    if (!charState.hasActiveTarget) {
        return emptyResult;
    }

    const modules = await primeSTReadOnlyModules(stModules);
    const userPersona = getActiveUserPersona({ stModules: modules });
    const { bookNames, sources } = collectActiveWorldBookSources(ctx, charState, userPersona, modules.worldInfo);

    if (bookNames.length === 0) {
        return { ...emptyResult, sources };
    }

    const query = String(queryText || '');
    const hasQuery = query.trim().length > 0;
    const boundedMaxEntries = Math.max(
        0,
        Math.min(MAX_WI_ENTRIES_HARD_CAP, Number.isFinite(Number(maxEntries)) ? Math.floor(Number(maxEntries)) : DEFAULT_WI_MAX_ENTRIES)
    );
    const boundedCharsPerEntry = Math.max(
        1,
        Number.isFinite(Number(maxCharsPerEntry)) ? Math.floor(Number(maxCharsPerEntry)) : DEFAULT_WI_MAX_CHARS_PER_ENTRY
    );
    const boundedTotalChars = Math.max(
        1,
        Number.isFinite(Number(maxTotalChars)) ? Math.floor(Number(maxTotalChars)) : DEFAULT_WI_MAX_TOTAL_CHARS
    );

    const matchedEntries = [];
    let skippedUnsupportedCount = 0;

    for (const bookName of bookNames) {
        try {
            const wi = await ctx.loadWorldInfo(bookName);
            if (!wi || !wi.entries) continue;

            const rawEntries = Array.isArray(wi.entries) ? wi.entries : Object.values(wi.entries);
            for (const entry of rawEntries) {
                if (!entry || typeof entry !== 'object') continue;
                if (entry.disable === true || entry.enabled === false) continue;

                // Conservatively skip unsupported ST WI engine features
                if (
                    entry.vectorized === true
                    || entry.position === 7
                    || (Array.isArray(entry.triggers) && entry.triggers.length > 0)
                    || Boolean(entry.delayUntilRecursion)
                    || (typeof entry.delay === 'number' && entry.delay > 0)
                    || (entry.useProbability === true && typeof entry.probability === 'number' && entry.probability <= 0)
                ) {
                    skippedUnsupportedCount += 1;
                    continue;
                }

                const charFilterResult = evaluateCharacterFilter(entry, ctx, charState);
                if (!charFilterResult.allowed) {
                    if (charFilterResult.unsupported) skippedUnsupportedCount += 1;
                    continue;
                }

                const parsed = parseWIDecorators(entry.content || '');
                if (parsed.decorators.includes('@@dont_activate')) continue;

                const cleanContent = parsed.content.trim();
                if (!cleanContent) continue;

                const constant = entry.constant === true || parsed.decorators.includes('@@activate');
                let matched = constant;

                if (!matched) {
                    if (!hasQuery) continue;

                    const primaryKeys = Array.isArray(entry.key)
                        ? entry.key
                        : (Array.isArray(entry.keys) ? entry.keys : []);
                    const nonEmptyKeys = primaryKeys.map(k => String(k || '').trim()).filter(Boolean);
                    if (nonEmptyKeys.length === 0) continue;

                    const plainKeys = nonEmptyKeys.filter(k => !isRegexKeyword(k));
                    if (plainKeys.length === 0) {
                        skippedUnsupportedCount += 1;
                        continue;
                    }

                    const primaryHit = plainKeys.some(k => matchPlainKeyword(query, k, entry));
                    if (!primaryHit) continue;

                    const secondaryResult = evaluateSecondaryKeys(query, entry);
                    if (!secondaryResult.matched) {
                        if (secondaryResult.unsupported) skippedUnsupportedCount += 1;
                        continue;
                    }

                    matched = true;
                }

                const clippedContent = cleanContent.length > boundedCharsPerEntry
                    ? cleanContent.slice(0, boundedCharsPerEntry)
                    : cleanContent;

                // Never fall back to entry.key / entry.keysecondary so private triggers are not exposed
                const safeComment = normalizeId(entry.comment) || '设定';
                const orderNum = Number(entry.order);

                matchedEntries.push({
                    book: bookName,
                    comment: safeComment,
                    constant,
                    order: Number.isFinite(orderNum) ? orderNum : 100,
                    content: clippedContent,
                });
            }
        } catch {
            // Skip unreadable world info gracefully
        }
    }

    matchedEntries.sort((a, b) => {
        if (a.constant !== b.constant) return a.constant ? -1 : 1;
        if (a.order !== b.order) return a.order - b.order;
        return a.book.localeCompare(b.book);
    });

    const bounded = [];
    let totalChars = 0;
    for (const item of matchedEntries) {
        if (bounded.length >= boundedMaxEntries) break;
        if (bounded.length > 0 && totalChars + item.content.length > boundedTotalChars) break;
        const remaining = boundedTotalChars - totalChars;
        const finalContent = item.content.length > remaining ? item.content.slice(0, remaining) : item.content;
        if (!finalContent) break;
        bounded.push({
            ...item,
            content: finalContent,
        });
        totalChars += finalContent.length;
    }

    return {
        bookNames,
        entries: bounded,
        engine: 'bounded-readonly-subset',
        skippedUnsupportedCount,
        sources,
    };
}

/**
 * Subscribe to ST 1.19.1 lifecycle events so the phone stays synchronized across
 * chat/character/group/persona/world-info/message transitions.
 */
export function subscribeSTEvents(onChange) {
    const ctx = getSTContext();
    if (!ctx?.eventSource || !ctx?.eventTypes || typeof onChange !== 'function') return () => {};

    // Warm read-only ST modules opportunistically in browser runtime
    primeSTReadOnlyModules().catch(() => {});

    const types = ctx.eventTypes;
    const events = Array.from(new Set([
        types.CHAT_CHANGED,
        types.CHAT_LOADED,
        types.CHAT_DELETED,
        types.CHAT_RENAMED,
        types.GROUP_UPDATED,
        types.GROUP_CHAT_CREATED,
        types.GROUP_CHAT_DELETED,
        types.CHARACTER_EDITED,
        types.CHARACTER_DELETED,
        types.CHARACTER_RENAMED,
        types.PERSONA_CHANGED,
        types.PERSONA_UPDATED,
        types.PERSONA_RENAMED,
        types.PERSONA_DELETED,
        types.WORLDINFO_SETTINGS_UPDATED,
        types.WORLDINFO_UPDATED,
        types.MESSAGE_SENT,
        types.MESSAGE_RECEIVED,
        types.MESSAGE_EDITED,
        types.MESSAGE_DELETED,
        types.MESSAGE_SWIPED,
        types.MESSAGE_UPDATED,
        types.USER_MESSAGE_RENDERED,
        types.CHARACTER_MESSAGE_RENDERED,
        types.GENERATION_ENDED,
    ].filter(Boolean)));

    const handlers = [];
    for (const ev of events) {
        const handler = (...args) => {
            try {
                onChange({ event: ev, args });
            } catch (err) {
                console.warn('[csy-st] ST event callback error:', err);
            }
        };
        ctx.eventSource.on(ev, handler);
        handlers.push([ev, handler]);
    }

    let cleaned = false;
    return () => {
        if (cleaned) return;
        cleaned = true;
        for (const [ev, handler] of handlers) {
            try {
                if (typeof ctx.eventSource.removeListener === 'function') {
                    ctx.eventSource.removeListener(ev, handler);
                } else if (typeof ctx.eventSource.off === 'function') {
                    ctx.eventSource.off(ev, handler);
                }
            } catch {
                // Ignore cleanup errors
            }
        }
    };
}
