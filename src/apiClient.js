/**
 * Independent Built-in API Client for CSY-ST
 * Uses CSY-ST's own Main API, Sub API, Embedding API, and TTS API configurations.
 * Explicitly NEVER routes through SillyTavern's built-in LLM generation API.
 */

const DEFAULT_TIMEOUT_MS = 60_000;

const KNOWN_ENDPOINT_SUFFIXES = [
    '/chat/completions',
    '/embeddings',
    '/audio/speech',
    '/models',
    '/completions',
];

function isFinitePositiveNumber(value) {
    return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

function resolveTimeoutMs(explicitTimeout, configTimeout) {
    if (isFinitePositiveNumber(explicitTimeout)) return explicitTimeout;
    if (isFinitePositiveNumber(configTimeout)) return configTimeout;
    return DEFAULT_TIMEOUT_MS;
}

function sanitizeHeaderValue(value, label) {
    const str = String(value ?? '').trim();
    if (/[\r\n]/.test(str)) {
        throw new Error(`${label} 包含非法换行字符`);
    }
    return str;
}

function buildAuthHeaders(apiKey, extra = {}) {
    const headers = { ...extra };
    const cleanKey = sanitizeHeaderValue(apiKey, 'API Key');
    if (cleanKey) {
        headers.Authorization = `Bearer ${cleanKey}`;
    }
    return headers;
}

function sanitizeErrorText(rawText, knownSecrets = []) {
    let text = String(rawText ?? '');
    if (!text) return '';

    for (const secret of knownSecrets) {
        const clean = String(secret || '').trim();
        if (clean.length >= 4) {
            text = text.split(clean).join('[REDACTED]');
        }
    }

    // Redact Bearer / Basic tokens
    text = text.replace(/\b(Bearer|Basic)\s+[A-Za-z0-9._~+/=-]{4,}/gi, '$1 [REDACTED]');

    // Redact URL query-string credential parameters
    text = text.replace(
        /([?&](?:api_?key|key|token|access_token|secret|auth|authorization|password|passwd|sig|signature)=)[^&\s"'<>]+/gi,
        '$1[REDACTED]',
    );

    // Redact common key=value or key: value secret shapes
    text = text.replace(
        /(\b(?:api[_-]?key|x-api-key|authorization|access[_-]?token|secret[_-]?key|client[_-]?secret|password|passwd|token)\b\s*[:=]\s*["']?)[^\s"',;}{)\]]+/gi,
        '$1[REDACTED]',
    );

    // Redact common provider secret prefixes
    text = text.replace(
        /\b(?:sk-(?:proj-|ant-|live-|test-)?[A-Za-z0-9_-]{6,}|pk-(?:live-|test-)?[A-Za-z0-9_-]{6,}|rk-(?:live-|test-)?[A-Za-z0-9_-]{6,}|AIza[0-9A-Za-z_-]{12,}|gh[pousr]_[A-Za-z0-9]{12,}|xox[baprs]-[A-Za-z0-9-]{10,})\b/g,
        '[REDACTED]',
    );

    // Collapse whitespace & cap length
    return text.replace(/[\r\n\t]+/g, ' ').replace(/\s{2,}/g, ' ').trim().slice(0, 200);
}

async function readSanitizedErrorDetail(res, knownSecrets = []) {
    let raw = '';
    try {
        if (typeof res.json === 'function') {
            const j = await res.json();
            raw = j?.error?.message || j?.message || JSON.stringify(j);
        } else if (typeof res.text === 'function') {
            raw = await res.text();
        }
    } catch {
        try {
            raw = typeof res.text === 'function' ? await res.text() : '';
        } catch {
            raw = '';
        }
    }
    return sanitizeErrorText(raw, knownSecrets);
}

function createTimeoutController(externalSignal, timeoutMs) {
    const controller = new AbortController();
    let timedOut = false;

    const onExternalAbort = () => {
        if (!controller.signal.aborted) {
            controller.abort(externalSignal.reason);
        }
    };

    if (externalSignal) {
        if (externalSignal.aborted) {
            controller.abort(externalSignal.reason);
        } else if (typeof externalSignal.addEventListener === 'function') {
            externalSignal.addEventListener('abort', onExternalAbort, { once: true });
        }
    }

    const timer = setTimeout(() => {
        timedOut = true;
        if (!controller.signal.aborted) {
            controller.abort(new Error(`API 请求超时 (${timeoutMs}ms)`));
        }
    }, timeoutMs);

    if (typeof timer.unref === 'function') {
        timer.unref();
    }

    return {
        signal: controller.signal,
        isTimedOut: () => timedOut,
        cleanup: () => {
            clearTimeout(timer);
            if (externalSignal && typeof externalSignal.removeEventListener === 'function') {
                externalSignal.removeEventListener('abort', onExternalAbort);
            }
        },
    };
}

async function fetchWithGuard(fetchImpl, url, {
    method = 'GET',
    headers = {},
    body,
    signal,
    timeoutMs,
    knownSecrets = [],
} = {}) {
    if (typeof fetchImpl !== 'function') {
        throw new Error('当前环境缺少可用的 fetch 实现');
    }

    const effectiveTimeoutMs = resolveTimeoutMs(timeoutMs);
    const guard = createTimeoutController(signal, effectiveTimeoutMs);

    try {
        const init = {
            method,
            headers,
            credentials: 'omit',
            redirect: 'error',
            signal: guard.signal,
        };
        if (body !== undefined) {
            init.body = body;
        }

        const res = await fetchImpl(url, init);
        if (!res) {
            throw new Error('API 未返回有效响应');
        }
        if (res.redirected || res.type === 'opaqueredirect' || (res.status >= 300 && res.status < 400)) {
            throw new Error(`API 请求被重定向，已拒绝 (HTTP ${res.status || 302})`);
        }
        return res;
    } catch (err) {
        if (guard.isTimedOut()) {
            throw new Error(`API 请求超时 (${effectiveTimeoutMs}ms)`);
        }
        const safeMsg = sanitizeErrorText(err?.message || String(err || '网络请求失败'), knownSecrets);
        throw new Error(safeMsg || 'API 网络请求失败');
    } finally {
        guard.cleanup();
    }
}

function validateAndParseBaseUrl(baseUrl) {
    const base = normalizeBaseUrl(baseUrl);
    if (!base) {
        throw new Error('请先在设置中填写 API Base URL');
    }

    if (/[\s\\]/.test(base)) {
        throw new Error('API Base URL 包含非法空白或反斜杠');
    }

    if (!/^https?:\/\//i.test(base)) {
        throw new Error('API Base URL 必须是完整的 http:// 或 https:// 绝对地址');
    }

    // Reject path traversal segments before URL normalization collapses them
    const rawWithoutScheme = base.replace(/^https?:\/\//i, '');
    const rawPathStart = rawWithoutScheme.indexOf('/');
    if (rawPathStart !== -1) {
        const rawPathPart = rawWithoutScheme.slice(rawPathStart).split(/[?#]/)[0];
        if (/(^|\/)\.\.(\/|$)/.test(rawPathPart)) {
            throw new Error('API Base URL 不允许包含路径穿越片段 (..)');
        }
    }

    let parsed;
    try {
        parsed = new URL(base);
    } catch {
        throw new Error('API Base URL 格式无效');
    }

    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        throw new Error('API Base URL 仅支持 http:// 或 https:// 协议');
    }
    if (!parsed.hostname) {
        throw new Error('API Base URL 缺少有效主机名');
    }
    if (parsed.username || parsed.password) {
        throw new Error('API Base URL 不允许包含内嵌账号密码凭据');
    }
    if (parsed.search) {
        throw new Error('API Base URL 不允许包含查询参数或 URL 凭据');
    }
    if (parsed.hash) {
        throw new Error('API Base URL 不允许包含锚点 (#)');
    }

    const cleanPath = parsed.pathname.replace(/\/+$/, '');
    const lowerPath = cleanPath.toLowerCase();

    // Explicitly block SillyTavern built-in backend generation routes
    if (lowerPath === '/api/backends' || lowerPath.startsWith('/api/backends/') || lowerPath.includes('/api/backends/')) {
        throw new Error('禁止将小手机 API 指向 SillyTavern 内部 /api/backends 生成接口');
    }

    // In browser context, also block same-origin SillyTavern /api/* internal routes
    const currentOrigin = typeof globalThis.location === 'object' && globalThis.location?.origin
        ? String(globalThis.location.origin)
        : '';
    if (currentOrigin && parsed.origin === currentOrigin && (lowerPath === '/api' || lowerPath.startsWith('/api/'))) {
        throw new Error('禁止将小手机 API 指向当前酒馆宿主内部 /api 路由');
    }

    return { parsed, cleanPath };
}

export function normalizeBaseUrl(url) {
    const raw = String(url || '').trim().replace(/\/+$/, '');
    if (!raw) return '';
    return raw;
}

export function buildEndpointUrl(baseUrl, suffix) {
    const cleanSuffix = String(suffix || '').trim().replace(/\/+$/, '');
    if (!cleanSuffix || !cleanSuffix.startsWith('/') || cleanSuffix.includes('..') || /[?#\s\\]/.test(cleanSuffix)) {
        throw new Error('API 端点路径无效');
    }

    const { parsed, cleanPath } = validateAndParseBaseUrl(baseUrl);

    // Origin-only base URL defaults to /v1 + suffix
    if (!cleanPath) {
        return `${parsed.origin}/v1${cleanSuffix}`;
    }

    // If user pasted a full endpoint path (e.g. /v1/chat/completions or /api/paas/v4/chat/completions),
    // strip the known endpoint suffix first so /models and matching endpoints resolve safely.
    const lowerPath = cleanPath.toLowerCase();
    for (const known of KNOWN_ENDPOINT_SUFFIXES) {
        if (lowerPath.endsWith(known)) {
            const prefix = cleanPath.slice(0, cleanPath.length - known.length);
            return `${parsed.origin}${prefix}${cleanSuffix}`;
        }
    }

    // Preserve explicit custom prefix (e.g. /v1, /openai/v1, /api/paas/v4, /v1beta/openai)
    return `${parsed.origin}${cleanPath}${cleanSuffix}`;
}

export function resolveApiConfig(settings, role = 'main') {
    if (role === 'embedding') {
        const emb = settings?.embeddingApi || {};
        const baseUrl = normalizeBaseUrl(emb.baseUrl);
        const model = String(emb.model || '').trim();
        if (!emb.enabled || !baseUrl || !model) return null;
        validateAndParseBaseUrl(baseUrl);
        return {
            baseUrl,
            apiKey: sanitizeHeaderValue(emb.apiKey || '', 'Embedding API Key'),
            model,
            ...(isFinitePositiveNumber(emb.timeoutMs) ? { timeoutMs: emb.timeoutMs } : {}),
            usedRole: 'embedding',
        };
    }

    if (role === 'tts') {
        const tts = settings?.ttsApi || {};
        if (tts.enabled === false) {
            throw new Error('语音 TTS API 未启用，请先在「设置 → 语音 API」中开启');
        }
        const baseUrl = normalizeBaseUrl(tts.baseUrl);
        if (!baseUrl) {
            throw new Error('语音 TTS API 未配置 Base URL，请先在「设置 → 语音 API」中填写');
        }
        validateAndParseBaseUrl(baseUrl);
        return {
            baseUrl,
            apiKey: sanitizeHeaderValue(tts.apiKey || '', 'TTS API Key'),
            model: String(tts.model || '').trim() || 'tts-1',
            voice: String(tts.voice || '').trim() || 'alloy',
            ...(isFinitePositiveNumber(tts.timeoutMs) ? { timeoutMs: tts.timeoutMs } : {}),
            usedRole: 'tts',
        };
    }

    if (role === 'sub') {
        const sub = settings?.subApi || {};
        const baseUrl = normalizeBaseUrl(sub.baseUrl);
        const apiKey = sanitizeHeaderValue(sub.apiKey || '', '副 API Key');
        const model = String(sub.model || '').trim();

        const hasAnySubField = Boolean(baseUrl || apiKey || model);
        const hasFullSubConfig = Boolean(baseUrl && model);

        if (hasFullSubConfig) {
            validateAndParseBaseUrl(baseUrl);
            return {
                baseUrl,
                apiKey,
                model,
                temperature: Number(sub.temperature ?? 0.7),
                maxTokens: Number(sub.maxTokens ?? 1536),
                ...(isFinitePositiveNumber(sub.timeoutMs) ? { timeoutMs: sub.timeoutMs } : {}),
                usedRole: 'sub',
            };
        }

        if (hasAnySubField) {
            throw new Error('副 API 配置不完整，请同时填写 Base URL 和模型名称（或全部留空后再开启回退主 API）');
        }

        if (sub.fallbackToMain === true) {
            const main = settings?.mainApi || {};
            const mainBaseUrl = normalizeBaseUrl(main.baseUrl);
            const mainModel = String(main.model || '').trim();
            if (!mainBaseUrl || !mainModel) {
                throw new Error('副 API 已开启回退主 API，但主 API 尚未配置完整');
            }
            validateAndParseBaseUrl(mainBaseUrl);
            return {
                baseUrl: mainBaseUrl,
                apiKey: sanitizeHeaderValue(main.apiKey || '', '主 API Key'),
                model: mainModel,
                temperature: Number(sub.temperature ?? main.temperature ?? 0.7),
                maxTokens: Number(sub.maxTokens ?? main.maxTokens ?? 1536),
                ...(isFinitePositiveNumber(sub.timeoutMs ?? main.timeoutMs)
                    ? { timeoutMs: sub.timeoutMs ?? main.timeoutMs }
                    : {}),
                usedRole: 'main_fallback',
            };
        }

        throw new Error('副 API 未配置且未开启回退主 API，请在「设置 → API 配置」中填写');
    }

    if (role !== 'main') {
        throw new Error(`不支持的 API 角色: ${role}`);
    }

    const main = settings?.mainApi || {};
    const baseUrl = normalizeBaseUrl(main.baseUrl);
    const model = String(main.model || '').trim();
    if (!baseUrl || !model) {
        throw new Error('主 API 未配置，请先在「设置 → 主 API」填写 Base URL、Key 和模型名');
    }
    validateAndParseBaseUrl(baseUrl);
    return {
        baseUrl,
        apiKey: sanitizeHeaderValue(main.apiKey || '', '主 API Key'),
        model,
        temperature: Number(main.temperature ?? 0.85),
        maxTokens: Number(main.maxTokens ?? 2048),
        ...(isFinitePositiveNumber(main.timeoutMs) ? { timeoutMs: main.timeoutMs } : {}),
        usedRole: 'main',
    };
}

export async function chatCompletion({
    settings,
    role = 'main',
    messages,
    temperature,
    maxTokens,
    signal,
    timeoutMs,
    fetchImpl = globalThis.fetch,
}) {
    const cfg = resolveApiConfig(settings, role);
    const url = buildEndpointUrl(cfg.baseUrl, '/chat/completions');
    const headers = buildAuthHeaders(cfg.apiKey, { 'Content-Type': 'application/json' });

    const body = {
        model: cfg.model,
        messages,
        temperature: temperature ?? cfg.temperature,
        max_tokens: maxTokens ?? cfg.maxTokens,
        stream: false,
    };

    const res = await fetchWithGuard(fetchImpl, url, {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
        signal,
        timeoutMs: timeoutMs ?? cfg.timeoutMs,
        knownSecrets: [cfg.apiKey],
    });

    if (!res.ok) {
        const errDetail = await readSanitizedErrorDetail(res, [cfg.apiKey]);
        throw new Error(`API 请求失败 (HTTP ${res.status}): ${errDetail || res.statusText || 'Request failed'}`);
    }

    const data = await res.json();
    const content = data?.choices?.[0]?.message?.content;
    if (typeof content !== 'string') {
        throw new Error('API 返回格式异常：缺少 choices[0].message.content');
    }

    return {
        content: content.trim(),
        model: data.model || cfg.model,
        usedRole: cfg.usedRole,
        usage: data.usage || null,
    };
}

export async function fetchModels(apiConfig, fetchImpl = globalThis.fetch) {
    if (!apiConfig?.baseUrl) {
        throw new Error('请先在设置中填写 API Base URL');
    }
    const url = buildEndpointUrl(apiConfig.baseUrl, '/models');
    const apiKey = sanitizeHeaderValue(apiConfig.apiKey || '', 'API Key');
    const headers = buildAuthHeaders(apiKey);

    const res = await fetchWithGuard(fetchImpl, url, {
        method: 'GET',
        headers,
        timeoutMs: apiConfig.timeoutMs,
        knownSecrets: [apiKey],
    });

    if (!res.ok) {
        const errDetail = await readSanitizedErrorDetail(res, [apiKey]);
        throw new Error(
            errDetail
                ? `拉取模型列表失败 (HTTP ${res.status}): ${errDetail}`
                : `拉取模型列表失败 (HTTP ${res.status})`,
        );
    }

    const data = await res.json();
    const list = Array.isArray(data?.data) ? data.data : (Array.isArray(data) ? data : []);
    return [...new Set(
        list
            .map(item => (typeof item === 'string' ? item : item?.id))
            .filter(Boolean),
    )].sort();
}

export async function testApiConnection(apiConfig, fetchImpl = globalThis.fetch) {
    if (!normalizeBaseUrl(apiConfig?.baseUrl) || !String(apiConfig?.model || '').trim()) {
        throw new Error('请先填写 Base URL 和模型名称');
    }
    const fakeSettings = {
        mainApi: {
            baseUrl: apiConfig.baseUrl,
            apiKey: apiConfig.apiKey || '',
            model: apiConfig.model,
            temperature: 0.2,
            maxTokens: 32,
            ...(isFinitePositiveNumber(apiConfig.timeoutMs) ? { timeoutMs: apiConfig.timeoutMs } : {}),
        },
    };
    const start = Date.now();
    const result = await chatCompletion({
        settings: fakeSettings,
        role: 'main',
        messages: [{ role: 'user', content: 'Reply with OK.' }],
        maxTokens: 16,
        timeoutMs: apiConfig.timeoutMs,
        fetchImpl,
    });
    return {
        ok: true,
        latencyMs: Date.now() - start,
        reply: result.content.slice(0, 60),
        model: result.model,
    };
}

export async function createEmbedding(settings, text, fetchImpl = globalThis.fetch) {
    const cfg = resolveApiConfig(settings, 'embedding');
    if (!cfg) return null;
    const url = buildEndpointUrl(cfg.baseUrl, '/embeddings');
    const headers = buildAuthHeaders(cfg.apiKey, { 'Content-Type': 'application/json' });

    const res = await fetchWithGuard(fetchImpl, url, {
        method: 'POST',
        headers,
        body: JSON.stringify({
            model: cfg.model,
            input: String(text || '').slice(0, 4000),
        }),
        timeoutMs: cfg.timeoutMs,
        knownSecrets: [cfg.apiKey],
    });

    if (!res.ok) {
        const errDetail = await readSanitizedErrorDetail(res, [cfg.apiKey]);
        throw new Error(
            errDetail
                ? `Embedding 请求失败 (HTTP ${res.status}): ${errDetail}`
                : `Embedding 请求失败 (HTTP ${res.status})`,
        );
    }
    const data = await res.json();
    const vec = data?.data?.[0]?.embedding;
    return Array.isArray(vec) ? vec : null;
}

export async function createSpeech(settings, text, voiceOverride = '', fetchImpl = globalThis.fetch) {
    const cfg = resolveApiConfig(settings, 'tts');
    const input = String(text ?? '').trim();
    if (!input) {
        throw new Error('语音合成文本不能为空');
    }

    const voice = String(voiceOverride || '').trim() || cfg.voice || 'alloy';
    const model = cfg.model || 'tts-1';
    const url = buildEndpointUrl(cfg.baseUrl, '/audio/speech');
    const headers = buildAuthHeaders(cfg.apiKey, { 'Content-Type': 'application/json' });

    const res = await fetchWithGuard(fetchImpl, url, {
        method: 'POST',
        headers,
        body: JSON.stringify({
            model,
            input: input.slice(0, 4096),
            voice,
        }),
        timeoutMs: cfg.timeoutMs,
        knownSecrets: [cfg.apiKey],
    });

    if (!res.ok) {
        const errDetail = await readSanitizedErrorDetail(res, [cfg.apiKey]);
        throw new Error(
            errDetail
                ? `语音合成请求失败 (HTTP ${res.status}): ${errDetail}`
                : `语音合成请求失败 (HTTP ${res.status})`,
        );
    }

    if (typeof res.blob === 'function') {
        const blob = await res.blob();
        if (blob instanceof Blob) return blob;
        const type = res.headers?.get?.('content-type') || 'audio/mpeg';
        return new Blob([blob], { type });
    }
    if (typeof res.arrayBuffer === 'function') {
        const buf = await res.arrayBuffer();
        const type = res.headers?.get?.('content-type') || 'audio/mpeg';
        return new Blob([buf], { type });
    }
    throw new Error('语音合成响应格式异常：无法读取音频 Blob');
}

export function cosineSimilarity(a, b) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length || a.length === 0) {
        return 0;
    }
    let dot = 0;
    let na = 0;
    let nb = 0;
    for (let i = 0; i < a.length; i++) {
        dot += a[i] * b[i];
        na += a[i] * a[i];
        nb += b[i] * b[i];
    }
    const denom = Math.sqrt(na) * Math.sqrt(nb);
    return denom > 0 ? dot / denom : 0;
}
