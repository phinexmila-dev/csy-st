import test from 'node:test';
import assert from 'node:assert/strict';

import {
    normalizeBaseUrl,
    buildEndpointUrl,
    resolveApiConfig,
    chatCompletion,
    fetchModels,
    testApiConnection,
    createEmbedding,
    createSpeech,
    cosineSimilarity,
} from '../src/apiClient.js';

function createMockFetch(handler) {
    const calls = [];
    const fetchImpl = async (url, init = {}) => {
        calls.push({ url, init });
        return handler(url, init, calls.length - 1);
    };
    fetchImpl.calls = calls;
    return fetchImpl;
}

function jsonResponse(data, { status = 200, statusText = 'OK', redirected = false, type = 'basic' } = {}) {
    return {
        ok: status >= 200 && status < 300,
        status,
        statusText,
        redirected,
        type,
        headers: new Map([['content-type', 'application/json']]),
        async json() {
            return data;
        },
        async text() {
            return typeof data === 'string' ? data : JSON.stringify(data);
        },
    };
}

test('normalizeBaseUrl and buildEndpointUrl handle origins, explicit prefixes, and full endpoints', () => {
    assert.equal(normalizeBaseUrl('  https://api.example.com/v1///  '), 'https://api.example.com/v1');
    assert.equal(normalizeBaseUrl(''), '');

    // Origin defaults to /v1
    assert.equal(
        buildEndpointUrl('https://api.openai.com', '/chat/completions'),
        'https://api.openai.com/v1/chat/completions',
    );
    assert.equal(
        buildEndpointUrl('http://127.0.0.1:11434/', '/models'),
        'http://127.0.0.1:11434/v1/models',
    );

    // Explicit /v1 or custom prefix is preserved without double /v1
    assert.equal(
        buildEndpointUrl('https://api.openai.com/v1', '/chat/completions'),
        'https://api.openai.com/v1/chat/completions',
    );
    assert.equal(
        buildEndpointUrl('https://open.bigmodel.cn/api/paas/v4/', '/chat/completions'),
        'https://open.bigmodel.cn/api/paas/v4/chat/completions',
    );
    assert.equal(
        buildEndpointUrl('https://generativelanguage.googleapis.com/v1beta/openai', '/embeddings'),
        'https://generativelanguage.googleapis.com/v1beta/openai/embeddings',
    );
    assert.equal(
        buildEndpointUrl('https://gateway.example.com/custom-proxy/v2', '/audio/speech'),
        'https://gateway.example.com/custom-proxy/v2/audio/speech',
    );

    // Full endpoint URL pasted by user resolves cleanly for both matching suffix and /models
    assert.equal(
        buildEndpointUrl('https://api.example.com/v1/chat/completions', '/chat/completions'),
        'https://api.example.com/v1/chat/completions',
    );
    assert.equal(
        buildEndpointUrl('https://api.example.com/v1/chat/completions', '/models'),
        'https://api.example.com/v1/models',
    );
    assert.equal(
        buildEndpointUrl('https://open.bigmodel.cn/api/paas/v4/chat/completions', '/models'),
        'https://open.bigmodel.cn/api/paas/v4/models',
    );
    assert.equal(
        buildEndpointUrl('https://voice.example.com/v1/audio/speech', '/audio/speech'),
        'https://voice.example.com/v1/audio/speech',
    );
    assert.equal(
        buildEndpointUrl('https://voice.example.com/v1/audio/speech', '/models'),
        'https://voice.example.com/v1/models',
    );
});

test('buildEndpointUrl rejects relative, non-http(s), URL credentials, query strings, traversal, and SillyTavern /api/backends routes', () => {
    const disallowedBases = [
        '',
        '/v1',
        '/api/backends/chat-completions/generate',
        './v1',
        '../api',
        'ftp://api.example.com/v1',
        'javascript:alert(1)',
        'data:text/plain,hello',
        'ws://api.example.com/v1',
        'https://user:pass@api.example.com/v1',
        'https://token@api.example.com/v1',
        'https://api.example.com/v1?api_key=sk-secret-123',
        'https://api.example.com/v1?key=abc',
        'https://api.example.com/v1#fragment',
        'https://api.example.com/v1/../admin',
        'http://127.0.0.1:8000/api/backends/chat-completions/generate',
        'https://st.example.com/api/backends/textgen/generate',
        'https://st.example.com/subpath/api/backends/chat-completions',
    ];

    for (const bad of disallowedBases) {
        assert.throws(
            () => buildEndpointUrl(bad, '/chat/completions'),
            /API Base URL|禁止将小手机 API 指向/,
            `Expected baseUrl "${bad}" to be rejected`,
        );
    }

    assert.throws(() => buildEndpointUrl('https://api.example.com/v1', 'chat/completions'), /API 端点路径无效/);
    assert.throws(() => buildEndpointUrl('https://api.example.com/v1', '/chat/../secrets'), /API 端点路径无效/);
});

test('resolveApiConfig enforces independent main, sub, embedding, and tts routes with strict sub fallback rules', () => {
    const baseSettings = {
        mainApi: {
            baseUrl: 'https://main.example.com/v1',
            apiKey: 'sk-main-key-1111',
            model: 'gpt-4o',
            temperature: 0.9,
            maxTokens: 2048,
        },
        subApi: {
            baseUrl: '',
            apiKey: '',
            model: '',
            temperature: 0.5,
            maxTokens: 1024,
        },
        embeddingApi: {
            enabled: false,
            baseUrl: 'https://emb.example.com/v1',
            apiKey: 'sk-emb-key-2222',
            model: 'text-embedding-3-small',
        },
        ttsApi: {
            enabled: true,
            baseUrl: 'https://tts.example.com/v1',
            apiKey: 'sk-tts-key-3333',
        },
    };

    // Default main route
    const mainCfg = resolveApiConfig(baseSettings, 'main');
    assert.equal(mainCfg.baseUrl, 'https://main.example.com/v1');
    assert.equal(mainCfg.model, 'gpt-4o');
    assert.equal(mainCfg.usedRole, 'main');

    // Blank sub with omitted fallbackToMain defaults to independent (throws instead of silent fallback)
    assert.throws(
        () => resolveApiConfig(baseSettings, 'sub'),
        /副 API 未配置且未开启回退主 API/,
    );

    // Blank sub with fallbackToMain: false also throws
    assert.throws(
        () => resolveApiConfig({
            ...baseSettings,
            subApi: { ...baseSettings.subApi, fallbackToMain: false },
        }, 'sub'),
        /副 API 未配置且未开启回退主 API/,
    );

    // Blank sub with explicit fallbackToMain: true falls back to phone mainApi
    const fallbackCfg = resolveApiConfig({
        ...baseSettings,
        subApi: { ...baseSettings.subApi, fallbackToMain: true },
    }, 'sub');
    assert.equal(fallbackCfg.baseUrl, 'https://main.example.com/v1');
    assert.equal(fallbackCfg.apiKey, 'sk-main-key-1111');
    assert.equal(fallbackCfg.model, 'gpt-4o');
    assert.equal(fallbackCfg.temperature, 0.5);
    assert.equal(fallbackCfg.maxTokens, 1024);
    assert.equal(fallbackCfg.usedRole, 'main_fallback');

    // Partially configured sub API is ALWAYS rejected even when fallbackToMain is true
    assert.throws(
        () => resolveApiConfig({
            ...baseSettings,
            subApi: {
                baseUrl: 'https://sub.example.com/v1',
                apiKey: '',
                model: '',
                fallbackToMain: true,
            },
        }, 'sub'),
        /副 API 配置不完整/,
    );
    assert.throws(
        () => resolveApiConfig({
            ...baseSettings,
            subApi: {
                baseUrl: '',
                apiKey: '',
                model: 'gpt-4o-mini',
                fallbackToMain: true,
            },
        }, 'sub'),
        /副 API 配置不完整/,
    );
    assert.throws(
        () => resolveApiConfig({
            ...baseSettings,
            subApi: {
                baseUrl: '',
                apiKey: 'sk-orphan-sub-key',
                model: '',
                fallbackToMain: true,
            },
        }, 'sub'),
        /副 API 配置不完整/,
    );

    // Fully configured sub API uses its own route independently
    const subCfg = resolveApiConfig({
        ...baseSettings,
        subApi: {
            baseUrl: 'https://sub.example.com/api/v1',
            apiKey: 'sk-sub-key-4444',
            model: 'gpt-4o-mini',
            temperature: 0.6,
            maxTokens: 1200,
            fallbackToMain: true,
        },
    }, 'sub');
    assert.equal(subCfg.baseUrl, 'https://sub.example.com/api/v1');
    assert.equal(subCfg.apiKey, 'sk-sub-key-4444');
    assert.equal(subCfg.model, 'gpt-4o-mini');
    assert.equal(subCfg.usedRole, 'sub');

    // Embedding route is independent: returns null when disabled, never falls back to main
    assert.equal(resolveApiConfig(baseSettings, 'embedding'), null);
    const embCfg = resolveApiConfig({
        ...baseSettings,
        embeddingApi: { ...baseSettings.embeddingApi, enabled: true },
    }, 'embedding');
    assert.equal(embCfg.baseUrl, 'https://emb.example.com/v1');
    assert.equal(embCfg.model, 'text-embedding-3-small');
    assert.equal(embCfg.usedRole, 'embedding');

    // TTS route defaults model to tts-1 and voice to alloy, never falls back to mainApi or ST
    const ttsCfg = resolveApiConfig(baseSettings, 'tts');
    assert.equal(ttsCfg.baseUrl, 'https://tts.example.com/v1');
    assert.equal(ttsCfg.model, 'tts-1');
    assert.equal(ttsCfg.voice, 'alloy');
    assert.equal(ttsCfg.usedRole, 'tts');
});

test('chatCompletion sends hardened request options, payload, and never silently falls back on connection failure', async () => {
    const settings = {
        mainApi: {
            baseUrl: 'https://main.example.com',
            apiKey: 'sk-main-secret-9999',
            model: 'claude-3-7-sonnet',
            temperature: 0.8,
            maxTokens: 1800,
        },
        subApi: {
            baseUrl: 'https://sub.example.com/v1',
            apiKey: 'sk-sub-secret-8888',
            model: 'gpt-4o-mini',
            temperature: 0.4,
            maxTokens: 800,
            fallbackToMain: true,
        },
    };

    const mockFetch = createMockFetch(async () => jsonResponse({
        model: 'claude-3-7-sonnet-20250219',
        choices: [{ message: { content: '  你好，我在呢。  ' } }],
        usage: { total_tokens: 42 },
    }));

    const res = await chatCompletion({
        settings,
        role: 'main',
        messages: [{ role: 'user', content: '在吗？' }],
        fetchImpl: mockFetch,
    });

    assert.equal(res.content, '你好，我在呢。');
    assert.equal(res.model, 'claude-3-7-sonnet-20250219');
    assert.equal(res.usedRole, 'main');
    assert.equal(mockFetch.calls.length, 1);

    const call = mockFetch.calls[0];
    assert.equal(call.url, 'https://main.example.com/v1/chat/completions');
    assert.equal(call.init.method, 'POST');
    assert.equal(call.init.credentials, 'omit');
    assert.equal(call.init.redirect, 'error');
    assert.equal(call.init.headers.Authorization, 'Bearer sk-main-secret-9999');
    assert.equal(call.init.headers['Content-Type'], 'application/json');
    assert.ok(call.init.signal instanceof AbortSignal);

    const sentBody = JSON.parse(call.init.body);
    assert.deepEqual(sentBody, {
        model: 'claude-3-7-sonnet',
        messages: [{ role: 'user', content: '在吗？' }],
        temperature: 0.8,
        max_tokens: 1800,
        stream: false,
    });

    // When configured subApi fails at network/HTTP level, it MUST NOT silently fall back to mainApi
    const failingSubFetch = createMockFetch(async () => jsonResponse(
        { error: { message: 'Sub provider overloaded' } },
        { status: 503, statusText: 'Service Unavailable' },
    ));

    await assert.rejects(
        () => chatCompletion({
            settings,
            role: 'sub',
            messages: [{ role: 'user', content: '生成心声' }],
            fetchImpl: failingSubFetch,
        }),
        /API 请求失败 \(HTTP 503\): Sub provider overloaded/,
    );
    assert.equal(failingSubFetch.calls.length, 1);
    assert.equal(failingSubFetch.calls[0].url, 'https://sub.example.com/v1/chat/completions');
});

test('chatCompletion and other endpoints scrub configured API keys and provider-stuffed secrets from errors', async () => {
    const configuredKey = 'my-custom-secret-token-xyz987';
    const providerKey = 'sk-proj-SuperSecretKeyFromUpstream123456789';
    const settings = {
        mainApi: {
            baseUrl: 'https://main.example.com/v1',
            apiKey: configuredKey,
            model: 'gpt-4o',
        },
    };

    const leakyErrorFetch = createMockFetch(async () => jsonResponse({
        error: {
            message: `Invalid upstream key ${configuredKey}, bearer Bearer ${providerKey}, url https://up.example.com?api_key=leak12345&token=tok999 and api_key: "rawsecret888"`,
        },
    }, { status: 401, statusText: 'Unauthorized' }));

    await assert.rejects(
        async () => {
            await chatCompletion({
                settings,
                role: 'main',
                messages: [{ role: 'user', content: 'Hi' }],
                fetchImpl: leakyErrorFetch,
            });
        },
        (err) => {
            assert.match(err.message, /API 请求失败 \(HTTP 401\)/);
            assert.ok(!err.message.includes(configuredKey), `Configured API key leaked in: ${err.message}`);
            assert.ok(!err.message.includes(providerKey), `Provider sk- key leaked in: ${err.message}`);
            assert.ok(!err.message.includes('leak12345'), `Query api_key leaked in: ${err.message}`);
            assert.ok(!err.message.includes('tok999'), `Query token leaked in: ${err.message}`);
            assert.ok(!err.message.includes('rawsecret888'), `Key-value secret leaked in: ${err.message}`);
            assert.ok(err.message.includes('[REDACTED]'));
            return true;
        },
    );
});

test('all endpoints reject redirected responses and enforce timeout', async () => {
    const settings = {
        mainApi: {
            baseUrl: 'https://main.example.com/v1',
            apiKey: 'sk-test-redirect',
            model: 'gpt-4o',
            timeoutMs: 40,
        },
    };

    const redirectedFetch = createMockFetch(async () => jsonResponse(
        { choices: [{ message: { content: 'redirected' } }] },
        { status: 200, redirected: true },
    ));

    await assert.rejects(
        () => chatCompletion({
            settings,
            role: 'main',
            messages: [{ role: 'user', content: 'hi' }],
            fetchImpl: redirectedFetch,
        }),
        /重定向/,
    );

    const slowFetch = createMockFetch((_url, init) => new Promise((resolve, reject) => {
        init.signal?.addEventListener('abort', () => {
            reject(init.signal.reason || new Error('Aborted'));
        });
    }));

    await assert.rejects(
        () => chatCompletion({
            settings,
            role: 'main',
            messages: [{ role: 'user', content: 'hi' }],
            timeoutMs: 35,
            fetchImpl: slowFetch,
        }),
        /API 请求超时 \(35ms\)/,
    );
});

test('fetchModels and testApiConnection use omit credentials, disallow redirects, and resolve /models from full endpoint URLs', async () => {
    const mockFetch = createMockFetch(async (url, init) => {
        assert.equal(init.credentials, 'omit');
        assert.equal(init.redirect, 'error');
        if (url.endsWith('/models')) {
            return jsonResponse({
                data: [{ id: 'gpt-4o-mini' }, { id: 'claude-3-5-sonnet' }, { id: 'gpt-4o-mini' }],
            });
        }
        return jsonResponse({
            model: 'gpt-4o-mini',
            choices: [{ message: { content: 'OK' } }],
        });
    });

    const models = await fetchModels({
        baseUrl: 'https://api.example.com/v1/chat/completions',
        apiKey: 'sk-models-key',
    }, mockFetch);

    assert.deepEqual(models, ['claude-3-5-sonnet', 'gpt-4o-mini']);
    assert.equal(mockFetch.calls[0].url, 'https://api.example.com/v1/models');
    assert.equal(mockFetch.calls[0].init.headers.Authorization, 'Bearer sk-models-key');

    const conn = await testApiConnection({
        baseUrl: 'https://api.example.com/v1',
        apiKey: 'sk-models-key',
        model: 'gpt-4o-mini',
    }, mockFetch);

    assert.equal(conn.ok, true);
    assert.equal(conn.reply, 'OK');
    assert.equal(conn.model, 'gpt-4o-mini');
});

test('createEmbedding posts to /embeddings with independent config and cosineSimilarity computes expected scores', async () => {
    const settings = {
        mainApi: {
            baseUrl: 'https://main.example.com/v1',
            apiKey: 'sk-main',
            model: 'gpt-4o',
        },
        embeddingApi: {
            enabled: true,
            baseUrl: 'https://emb.example.com/openai/v1',
            apiKey: 'sk-emb-secret',
            model: 'text-embedding-3-small',
        },
    };

    const mockFetch = createMockFetch(async () => jsonResponse({
        data: [{ embedding: [0.6, 0.8, 0] }],
    }));

    const vec = await createEmbedding(settings, '今天一起去看了海', mockFetch);
    assert.deepEqual(vec, [0.6, 0.8, 0]);
    assert.equal(mockFetch.calls.length, 1);
    assert.equal(mockFetch.calls[0].url, 'https://emb.example.com/openai/v1/embeddings');
    assert.equal(mockFetch.calls[0].init.credentials, 'omit');
    assert.equal(mockFetch.calls[0].init.redirect, 'error');
    assert.deepEqual(JSON.parse(mockFetch.calls[0].init.body), {
        model: 'text-embedding-3-small',
        input: '今天一起去看了海',
    });

    assert.ok(Math.abs(cosineSimilarity([1, 0], [1, 0]) - 1) < 1e-9);
    assert.equal(cosineSimilarity([1, 0], [0, 1]), 0);
    assert.equal(cosineSimilarity([], []), 0);
});

test('createSpeech posts to /audio/speech with defaults (model tts-1, voice alloy), supports voiceOverride, returns Blob, and never falls back to main/ST', async () => {
    const audioBytes = new Uint8Array([0x49, 0x44, 0x33, 0x04, 0x00]);
    const mockFetch = createMockFetch(async () => ({
        ok: true,
        status: 200,
        statusText: 'OK',
        redirected: false,
        type: 'basic',
        headers: {
            get(name) {
                return name.toLowerCase() === 'content-type' ? 'audio/mpeg' : null;
            },
        },
        async blob() {
            return new Blob([audioBytes], { type: 'audio/mpeg' });
        },
    }));

    const settingsWithDefaults = {
        mainApi: {
            baseUrl: 'https://main.example.com/v1',
            apiKey: 'sk-main-should-not-be-used',
            model: 'gpt-4o',
        },
        ttsApi: {
            enabled: true,
            baseUrl: 'https://tts.example.com',
            apiKey: 'sk-tts-secret-777',
            // model and voice omitted to verify defaults 'tts-1' and 'alloy'
        },
    };

    const blob1 = await createSpeech(settingsWithDefaults, '  晚安，做个好梦。 ', '', mockFetch);
    assert.ok(blob1 instanceof Blob);
    assert.equal(blob1.size, audioBytes.byteLength);
    assert.equal(blob1.type, 'audio/mpeg');

    assert.equal(mockFetch.calls.length, 1);
    assert.equal(mockFetch.calls[0].url, 'https://tts.example.com/v1/audio/speech');
    assert.equal(mockFetch.calls[0].init.method, 'POST');
    assert.equal(mockFetch.calls[0].init.credentials, 'omit');
    assert.equal(mockFetch.calls[0].init.redirect, 'error');
    assert.equal(mockFetch.calls[0].init.headers.Authorization, 'Bearer sk-tts-secret-777');
    assert.deepEqual(JSON.parse(mockFetch.calls[0].init.body), {
        model: 'tts-1',
        input: '晚安，做个好梦。',
        voice: 'alloy',
    });

    // Custom ttsApi.model + character voiceOverride
    const settingsCustom = {
        ttsApi: {
            enabled: true,
            baseUrl: 'https://tts.example.com/custom/v1/audio/speech',
            apiKey: 'sk-tts-secret-777',
            model: 'gpt-4o-mini-tts',
            voice: 'nova',
        },
    };

    const blob2 = await createSpeech(settingsCustom, '早安！', 'shimmer', mockFetch);
    assert.ok(blob2 instanceof Blob);
    assert.equal(mockFetch.calls[1].url, 'https://tts.example.com/custom/v1/audio/speech');
    assert.deepEqual(JSON.parse(mockFetch.calls[1].init.body), {
        model: 'gpt-4o-mini-tts',
        input: '早安！',
        voice: 'shimmer',
    });

    // Disabled or unconfigured ttsApi never falls back to mainApi or SillyTavern
    await assert.rejects(
        () => createSpeech({
            mainApi: { baseUrl: 'https://main.example.com/v1', model: 'gpt-4o' },
            ttsApi: { enabled: false, baseUrl: 'https://tts.example.com/v1' },
        }, '测试', '', mockFetch),
        /语音 TTS API 未启用/,
    );

    await assert.rejects(
        () => createSpeech({
            mainApi: { baseUrl: 'https://main.example.com/v1', model: 'gpt-4o' },
            ttsApi: { enabled: true, baseUrl: '' },
        }, '测试', '', mockFetch),
        /语音 TTS API 未配置 Base URL/,
    );
});
