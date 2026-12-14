export const PROMPT_MODES = Object.freeze([
    { id: 'system_append', label: '系统尾注（推荐）', desc: '追加到系统提示词末尾，保留原有记忆召回、线下剧情和转账/互动格式' },
    { id: 'system_prepend', label: '系统开头', desc: '插入到系统提示词最前面，强化最高优先级文风与人设约束' },
    { id: 'depth0_post', label: '破甲后置 (Depth 0)', desc: '紧贴最新对话末尾注入，专门压制模型拒答与刻板惯性' },
    { id: 'system_override', label: '强力覆写', desc: '替换原版冗长呆板的系统规则，仅保留你的自定义 Prompt 与酒馆线下剧情参考' },
]);

const VALID_MODES = new Set(PROMPT_MODES.map(m => m.id));

export const DEFAULT_CUSTOM_PROMPTS = Object.freeze({
    globalPresetId: '',
    applyToProactive: true,
    presets: [],
    charBindings: {},
    lastNativePrompt: '',
    lastNativePromptChar: '',
    lastNativePromptAt: 0,
});

export function normalizePromptPreset(raw, fallbackId = '') {
    if (!raw || typeof raw !== 'object') return null;
    const id = String(raw.id || fallbackId || `pm_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`).trim();
    const name = String(raw.name || '').trim().slice(0, 60) || '未命名 Prompt';
    const mode = VALID_MODES.has(raw.mode) ? raw.mode : 'system_append';
    const content = String(raw.content ?? '').slice(0, 60000);
    const updatedAt = Number.isFinite(Number(raw.updatedAt)) ? Number(raw.updatedAt) : Date.now();
    return { id, name, mode, content, updatedAt };
}

export function normalizeCustomPromptsState(raw) {
    const src = raw && typeof raw === 'object' ? raw : {};
    const seen = new Set();
    const presets = [];
    for (const item of Array.isArray(src.presets) ? src.presets : []) {
        const norm = normalizePromptPreset(item);
        if (!norm || seen.has(norm.id)) continue;
        seen.add(norm.id);
        presets.push(norm);
    }
    const rawGlobal = String(src.globalPresetId || '').trim();
    const globalPresetId = rawGlobal && seen.has(rawGlobal) ? rawGlobal : '';
    const charBindings = {};
    if (src.charBindings && typeof src.charBindings === 'object' && !Array.isArray(src.charBindings)) {
        for (const [k, v] of Object.entries(src.charBindings)) {
            if (!k || ['__proto__', 'constructor', 'prototype'].includes(k)) continue;
            const val = String(v || '').trim();
            if (val === '__off__' || (val && seen.has(val))) {
                charBindings[k] = val;
            }
        }
    }
    return {
        globalPresetId,
        applyToProactive: src.applyToProactive !== false,
        presets,
        charBindings,
        lastNativePrompt: typeof src.lastNativePrompt === 'string' ? src.lastNativePrompt.slice(0, 40000) : '',
        lastNativePromptChar: typeof src.lastNativePromptChar === 'string' ? src.lastNativePromptChar.slice(0, 80) : '',
        lastNativePromptAt: Number.isFinite(Number(src.lastNativePromptAt)) ? Number(src.lastNativePromptAt) : 0,
    };
}

/**
 * Extracts the raw native system prompt text from a parsed provider request payload
 * (OpenAI/DeepSeek `messages`, Anthropic `system`, or Gemini `systemInstruction`),
 * stripping any internal bridge marker tag.
 */
export function extractNativeSystemPromptFromPayload(payload, stripMarker = '') {
    if (!payload || typeof payload !== 'object') return '';
    const flatten = val => {
        if (typeof val === 'string') return val;
        if (Array.isArray(val)) {
            return val.map(p => (typeof p === 'string' ? p : (typeof p?.text === 'string' ? p.text : ''))).filter(Boolean).join('\n');
        }
        return '';
    };
    let raw = '';
    if (typeof payload.system === 'string' || Array.isArray(payload.system)) {
        raw = flatten(payload.system);
    } else if (Array.isArray(payload.messages)) {
        const sysMsgs = payload.messages.filter(m => m && m.role === 'system');
        raw = sysMsgs.map(m => flatten(m.content)).filter(Boolean).join('\n\n');
    } else if (Array.isArray(payload.contents) && Array.isArray(payload.systemInstruction?.parts)) {
        raw = payload.systemInstruction.parts.map(p => (typeof p?.text === 'string' ? p.text : '')).filter(Boolean).join('\n\n');
    }
    if (stripMarker && raw.includes(stripMarker)) {
        raw = raw.split(stripMarker).join('');
    }
    return raw.trim();
}

export function interpolatePromptVariables(text, { charName = '', userName = '' } = {}) {
    let out = String(text ?? '');
    if (charName) out = out.replace(/\{\{\s*char\s*\}\}/gi, charName);
    if (userName) out = out.replace(/\{\{\s*user\s*\}\}/gi, userName);
    return out.trim();
}

export function getCharBindingValue(customPrompts, { scopeKey = '', charId = '' } = {}) {
    const state = normalizeCustomPromptsState(customPrompts);
    if (!charId) return '__inherit__';
    const scopedKey = scopeKey ? `${scopeKey}::${charId}` : '';
    if (scopedKey && Object.prototype.hasOwnProperty.call(state.charBindings, scopedKey)) {
        return state.charBindings[scopedKey];
    }
    if (Object.prototype.hasOwnProperty.call(state.charBindings, charId)) {
        return state.charBindings[charId];
    }
    return '__inherit__';
}

export function resolveEffectiveCustomPrompt(customPrompts, { scopeKey = '', charId = '', charName = '', userName = '' } = {}) {
    const state = normalizeCustomPromptsState(customPrompts);
    const binding = getCharBindingValue(state, { scopeKey, charId });
    if (binding === '__off__') return null;
    const presetId = binding !== '__inherit__' ? binding : state.globalPresetId;
    if (!presetId) return null;
    const preset = state.presets.find(p => p.id === presetId);
    if (!preset) return null;
    const content = interpolatePromptVariables(preset.content, { charName, userName });
    if (!content) return null;
    return {
        id: preset.id,
        name: preset.name,
        mode: preset.mode,
        content,
        source: binding !== '__inherit__' ? 'character' : 'global',
    };
}

function appendToMessageContent(orig, addition, prepend = false) {
    if (typeof orig === 'string') {
        if (!orig.trim()) return addition;
        return prepend ? `${addition}\n\n${orig}` : `${orig}\n\n${addition}`;
    }
    if (Array.isArray(orig)) {
        const block = { type: 'text', text: addition };
        return prepend ? [block, ...orig] : [...orig, block];
    }
    return addition;
}

/**
 * Applies a resolved custom prompt to a chat completion messages array (OpenAI / DeepSeek format).
 * Returns a new array without mutating the caller's array.
 */
export function applyCustomPromptToMessages(messages, resolvedPrompt, { preservedOfflineContext = '' } = {}) {
    if (!Array.isArray(messages) || !resolvedPrompt?.content) return messages;
    const out = messages.map(m => (m && typeof m === 'object' ? { ...m } : m));
    const { mode, content } = resolvedPrompt;

    if (mode === 'depth0_post') {
        out.push({ role: 'system', content });
        return out;
    }

    const sysIdx = out.findIndex(m => m && m.role === 'system');
    if (mode === 'system_override') {
        const combined = preservedOfflineContext
            ? `${content}\n\n${preservedOfflineContext.trim()}`
            : content;
        if (sysIdx >= 0) {
            out[sysIdx] = { ...out[sysIdx], content: combined };
        } else {
            out.unshift({ role: 'system', content: combined });
        }
        return out;
    }

    const isPrepend = mode === 'system_prepend';
    if (sysIdx >= 0) {
        out[sysIdx] = {
            ...out[sysIdx],
            content: appendToMessageContent(out[sysIdx].content, content, isPrepend),
        };
    } else {
        out.unshift({ role: 'system', content });
    }
    return out;
}

/**
 * Applies a resolved custom prompt to a full parsed provider JSON payload
 * (supports OpenAI/DeepSeek `messages`, Anthropic `system` + `messages`, and Gemini `systemInstruction` + `contents`).
 */
export function applyCustomPromptToPayload(payload, resolvedPrompt, { preservedOfflineContext = '' } = {}) {
    if (!payload || typeof payload !== 'object' || !resolvedPrompt?.content) return payload;
    const { mode, content } = resolvedPrompt;

    // 1. OpenAI / DeepSeek / OpenRouter Chat Completions
    if (Array.isArray(payload.messages)) {
        // Anthropic Messages API has top-level `system` alongside `messages` (no system role in messages)
        const isAnthropicShape = typeof payload.system === 'string' || Array.isArray(payload.system);
        if (isAnthropicShape) {
            if (mode === 'depth0_post') {
                return {
                    ...payload,
                    messages: [...payload.messages, { role: 'user', content: `[System Directive]\n${content}` }],
                };
            }
            const nextSystem = mode === 'system_override'
                ? (preservedOfflineContext ? `${content}\n\n${preservedOfflineContext.trim()}` : content)
                : appendToMessageContent(payload.system, content, mode === 'system_prepend');
            return { ...payload, system: nextSystem };
        }
        return {
            ...payload,
            messages: applyCustomPromptToMessages(payload.messages, resolvedPrompt, { preservedOfflineContext }),
        };
    }

    // 2. Gemini generateContent / streamGenerateContent
    if (Array.isArray(payload.contents)) {
        if (mode === 'depth0_post') {
            return {
                ...payload,
                contents: [...payload.contents, { role: 'user', parts: [{ text: `[System Directive]\n${content}` }] }],
            };
        }
        const existingParts = Array.isArray(payload.systemInstruction?.parts)
            ? payload.systemInstruction.parts
            : [];
        const existingText = existingParts.map(p => (typeof p?.text === 'string' ? p.text : '')).filter(Boolean).join('\n\n');
        const nextText = mode === 'system_override'
            ? (preservedOfflineContext ? `${content}\n\n${preservedOfflineContext.trim()}` : content)
            : (mode === 'system_prepend'
                ? (existingText ? `${content}\n\n${existingText}` : content)
                : (existingText ? `${existingText}\n\n${content}` : content));
        return {
            ...payload,
            systemInstruction: { parts: [{ text: nextText }] },
        };
    }

    return payload;
}
