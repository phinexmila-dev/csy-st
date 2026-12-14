import test from 'node:test';
import assert from 'node:assert/strict';
import { parseHTML } from 'linkedom';
import 'fake-indexeddb/auto';
import { scopeNames, scopedStorage } from '../src/originalStorage.js';
import { networkRule, installNetwork, stripChainOfThought, sanitizeChatJsonPayload, normalizeChatJsonPayloadForFolding, createStreamingTagFilter } from '../src/originalNetwork.js';
import { applyCustomPromptToMessages, resolveEffectiveCustomPrompt } from '../src/originalCustomPromptEngine.js';
import { syncOriginalData } from '../src/originalFrameClient.js';
import { hostData } from '../src/originalHostBridge.js';
import { FloorProactiveEngine } from '../src/originalProactiveEngine.js';
import { bindAccount, saveSettings, saveContact } from '../src/db.js';
import { PhoneController, makeScope } from '../src/phoneController.js';
import { getActiveCharacterState, getActiveUserPersona, getSTRegexScripts } from '../src/stBridge.js';
import { OriginalPhoneUI } from '../src/originalPhoneUI.js';
import { host, selectChat } from './fixtures.js';

function memStorage() {
    const map = new Map();
    return {
        get length() { return map.size; },
        key: i => [...map.keys()][i] ?? null,
        getItem: k => (map.has(String(k)) ? map.get(String(k)) : null),
        setItem: (k, v) => { map.set(String(k), String(v)); },
        removeItem: k => { map.delete(String(k)); },
        clear: () => { map.clear(); },
    };
}

test('originalStorage isolates chat threads while sharing phone API prefs per account', async () => {
    const raw = memStorage();
    const a1 = await scopeNames('alice', 'chat-A');
    const a2 = await scopeNames('alice', 'chat-B');
    const b1 = await scopeNames('bob', 'chat-A');

    const sA1 = scopedStorage(raw, a1, true).facade;
    const sA2 = scopedStorage(raw, a2, true).facade;
    const sB1 = scopedStorage(raw, b1, true).facade;

    sA1.setItem('os_api_config', JSON.stringify({ baseUrl: 'https://api.example.invalid/v1' }));
    sA1.setItem('chat_draft', 'draft in A');

    // Same account, different chat: shares API prefs, isolates chat draft
    assert.equal(sA2.getItem('os_api_config'), sA1.getItem('os_api_config'));
    assert.equal(sA2.getItem('chat_draft'), null);

    // Different account: isolates both API prefs and chat draft
    assert.equal(sB1.getItem('os_api_config'), null);
    assert.equal(sB1.getItem('chat_draft'), null);

    // Clearing one chat never wipes Tavern's unrelated keys
    raw.setItem('tavern_unrelated_key', 'keep-me');
    sA1.clear();
    assert.equal(raw.getItem('tavern_unrelated_key'), 'keep-me');
});

test('originalNetwork allows local assets & phone-configured APIs, blocks SillyTavern /api routes', () => {
    const storage = memStorage();
    storage.setItem('os_api_config', JSON.stringify({ baseUrl: 'https://model.example.invalid/v1' }));
    const originalRoot = 'http://127.0.0.1:8000/scripts/extensions/third-party/csy-st/original/';
    const href = originalRoot + 'index.html';

    assert.equal(networkRule('./assets/index.js', { href, method: 'GET', storage, originalRoot }), 'asset');
    assert.equal(networkRule('/characters/Seraphina.png', { href, method: 'GET', storage, originalRoot }), 'asset');
    assert.equal(networkRule('https://model.example.invalid/v1/chat/completions', { href, method: 'POST', storage, originalRoot }), 'provider');

    // Never forwards to SillyTavern's built-in /api/* endpoints or unconfigured hosts
    assert.equal(networkRule('/api/backends/chat-completions/generate', { href, method: 'POST', storage, originalRoot }), false);
    assert.equal(networkRule('https://unconfigured.example.invalid/v1/chat/completions', { href, method: 'POST', storage, originalRoot }), false);
});

test('stripChainOfThought & sanitizeChatJsonPayload strip <think>/<thought>/reasoning_content/Gemini thoughts cleanly', () => {
    assert.equal(stripChainOfThought('<think>先分析一下角色性格</think>\n晚上好呀。'), '晚上好呀。');
    assert.equal(stripChainOfThought('<thought>Step 1: check context</thought>刚忙完，你呢？'), '刚忙完，你呢？');
    assert.equal(stripChainOfThought('一些代理截断了开头的思考过程</think>\n真正要说的话'), '真正要说的话');
    assert.equal(stripChainOfThought('你好<think>未闭合的泄露思考'), '你好');

    const openaiPayload = sanitizeChatJsonPayload({
        choices: [{
            message: {
                role: 'assistant',
                reasoning_content: '内部思维链不该显示',
                content: '<reasoning>plan</reasoning>我到家了。',
            },
        }],
    });
    assert.equal(openaiPayload.choices[0].message.content, '我到家了。');
    assert.equal('reasoning_content' in openaiPayload.choices[0].message, false);

    const geminiPayload = sanitizeChatJsonPayload({
        candidates: [{
            content: {
                parts: [
                    { text: 'internal thought', thought: true },
                    { text: '<thought>hmm</thought>明早见。' },
                ],
            },
        }],
    });
    assert.equal(geminiPayload.candidates[0].content.parts.length, 1);
    assert.equal(geminiPayload.candidates[0].content.parts[0].text, '明早见。');

    // Streaming filter strips split <think> tags and preserves trailing '<3' on flush
    const sf = createStreamingTagFilter();
    const out1 = sf.push('早安<thi') + sf.push('nk>秘密思考') + sf.push('</think>今天开心 <3') + sf.flush();
    assert.equal(out1, '早安今天开心 <3');
});

test('syncOriginalData purges preset-sully-v2 default demo character', async () => {
    const deleted = [];
    const saved = [];
    const fakeDb = {
        deleteCharacter: async id => { deleted.push(id); },
        getCharacterById: async () => null,
        saveCharacter: async c => { saved.push(c); },
        getGroups: async () => [],
        saveGroup: async () => {},
        getUserProfile: async () => ({}),
        saveUserProfile: async () => {},
        saveMessageOnceByBackendId: async () => {},
    };
    await syncOriginalData(fakeDb, {
        cards: [{ id: 'st:host', name: 'Seraphina', avatar: '', description: '', persona: '' }],
        groups: [],
        user: { name: 'User', bio: '', avatar: '' },
        messages: [],
        api: {},
    }, memStorage());
    assert.deepEqual(deleted, ['preset-sully-v2']);
    assert.equal(saved.length, 1);
    assert.equal(saved[0].id, 'st:host');
});

test('hostData memory settings switch between BaiBaiBook and ST native floors, and empty BaiBaiBook falls back to visible floors', async () => {
    host();
    // Simulate BaiBaiBook installed & enabled, but current chat has no summary yet
    globalThis.STBaiBaiBook = {
        getSnapshot: () => ({ chatId: 'chat-A', summary: '', events: [], npcs: [] }),
        getInjectedHistory: () => '',
    };
    bindAccount('inner-orb-test');
    const bridge = hostData('["char_0","chat-A","User"]', () => {});
    try {
        const init = await bridge.getMemorySettings();
        assert.equal(init.offlineSource, 'baibai');
        assert.equal(bridge.memoryLabel(), '柏宝书');

        // Empty BaiBaiBook summary must still fall back to visible ST floors
        const ctxFallback = await bridge.context();
        assert.match(ctxFallback, /酒馆线下剧情/);
        assert.match(ctxFallback, /第\d+楼/);

        // Switch to st_native in-phone with >40 floors (unlimited), phone-only Regex override & phone-only unhidden floor
        const ctx = globalThis.SillyTavern.getContext();
        const stRegexScript = {
            id: 'rx-secret',
            scriptName: '裁剪括号备注',
            findRegex: '/\\【密注[^】]*\\】/g',
            replaceString: '',
            disabled: false,
            promptOnly: true,
            placement: [2],
        };
        ctx.extensionSettings = { regex: [stRegexScript] };
        ctx.chat.push({
            name: 'Char',
            is_user: false,
            is_system: true,
            mes: '这是一条被酒馆隐藏的剧情楼层。',
        });
        ctx.chat.push({
            name: 'Char',
            is_user: false,
            is_system: false,
            mes: '正文内容【密注：不该给酒馆看】',
        });
        const hiddenFloorIdx = ctx.chat.length - 2;

        const updated = await bridge.saveMemorySettings({
            offlineSource: 'st_native',
            stRecentFloorsCount: 120,
            stripChainOfThought: false,
            toggleRegex: { id: 'rx-secret', enabled: false },
            toggleUnhiddenFloor: { floor: hiddenFloorIdx, unhide: true },
        });
        assert.equal(updated.offlineSource, 'st_native');
        assert.equal(updated.stRecentFloorsCount, 120);
        assert.equal(updated.stripChainOfThought, false);
        assert.equal(bridge.memoryLabel(), '酒馆楼层');
        assert.equal(bridge.stripCot(), false);

        // Tavern's own Regex flag and hidden flag MUST remain completely untouched
        assert.equal(stRegexScript.disabled, false);
        assert.equal(ctx.chat[hiddenFloorIdx].is_system, true);

        // Phone settings expose the Regex script (tavernEnabled=true, phoneEnabled=false) and hidden floor (unhiddenInPhone=true)
        assert.equal(updated.regexScripts.length, 1);
        assert.equal(updated.regexScripts[0].tavernEnabled, true);
        assert.equal(updated.regexScripts[0].phoneEnabled, false);
        const hiddenEntry = updated.hiddenFloors.find(h => h.floor === hiddenFloorIdx);
        assert.ok(hiddenEntry);
        assert.equal(hiddenEntry.unhiddenInPhone, true);

        // Phone context now includes the phone-unhidden floor and skips the phone-disabled Regex
        const nativeCtx = await bridge.context();
        assert.match(nativeCtx, /这是一条被酒馆隐藏的剧情楼层/);
        assert.match(nativeCtx, /密注：不该给酒馆看/);

        // Resetting Regex overrides actually clears phoneRegexOverrides in IndexedDB
        const resetRes = await bridge.saveMemorySettings({ resetRegexOverrides: true, stRecentFloorsCount: 0 });
        assert.equal(resetRes.regexScripts[0].overridden, false);
        assert.equal(resetRes.regexScripts[0].phoneEnabled, true);
        assert.equal(resetRes.stRecentFloorsCount, 0);
        // With stRecentFloorsCount=0 and sendAllStFloors=false, no floors are injected
        const zeroCtx = await bridge.context();
        assert.doesNotMatch(zeroCtx, /这是一条被酒馆隐藏的剧情楼层/);
    } finally {
        delete globalThis.SillyTavern;
        delete globalThis.STBaiBaiBook;
    }
});

test('OriginalPhoneUI inner butterfly menu switches mini/fullscreen without reloading iframe and closes back to Tavern', async () => {
    const { document, window } = parseHTML('<html><body></body></html>');
    globalThis.document = document;
    globalThis.window = window;
    host();
    bindAccount('inner-orb-test');
    const c = new PhoneController();
    const ui = new OriginalPhoneUI(c, { account: 'inner-orb-test' });
    try {
        ui.mount();
        await ui.open();

        const root = document.querySelector('#csy-st-original');
        const frameBefore = document.querySelector('#csy-st-original-frame');
        const innerOrb = document.querySelector('#csy-st-inner-orb');
        const menu = document.querySelector('#csy-st-inner-menu');

        assert.ok(root && frameBefore && innerOrb && menu);
        assert.equal(root.classList.contains('is-fullscreen'), true);
        assert.equal(menu.hidden, true);

        // Open inner butterfly menu
        innerOrb.click();
        assert.equal(menu.hidden, false);
        assert.equal(innerOrb.getAttribute('aria-expanded'), 'true');

        const miniBtn = menu.querySelector('[data-mode="mini"]');
        const fullBtn = menu.querySelector('[data-mode="fullscreen"]');
        const closeBtn = menu.querySelector('[data-action="close"]');
        assert.equal(miniBtn.textContent, '小窗小手机');
        assert.equal(fullBtn.textContent, '全屏小手机');
        const bgBtn = menu.querySelector('[data-action="background"]');
        assert.equal(bgBtn.textContent, '后台挂起小手机');
        assert.equal(closeBtn.textContent, '关闭小手机回到酒馆');

        // Switch to mini window without recreating/reloading iframe, and verify balanced phone-adapted geometry
        miniBtn.click();
        assert.equal(root.classList.contains('is-mini'), true);
        assert.equal(root.classList.contains('is-fullscreen'), false);
        assert.equal(root.getAttribute('aria-modal'), 'false');
        assert.equal(menu.hidden, true);
        assert.equal(document.querySelector('#csy-st-original-frame'), frameBefore);
        const shell = document.querySelector('#csy-st-original-shell');
        const miniScale = Number(shell.style.getPropertyValue('--csy-mini-scale'));
        assert.ok(miniScale >= 0.55 && miniScale <= 0.92, `expected balanced mini scale, got ${miniScale}`);
        const miniW = parseInt(shell.style.width, 10), miniH = parseInt(shell.style.height, 10);
        const ratio = miniH / miniW;
        assert.ok(miniW > 0 && miniH > 0 && Math.abs(ratio - 1.85) < 0.02, `mini window must lock 1:1.85 ratio, got 1:${ratio.toFixed(3)} (${miniW}x${miniH})`);

        // Mini window has bottom-right resize handle
        const resizeHandle = document.querySelector('#csy-st-mini-resize');
        assert.ok(resizeHandle);

        // Transient empty scopeKey flicker must NOT crash-close the phone
        c.state = { ...c.state, scopeKey: '' };
        c.emit();
        assert.equal(ui.isOpen, true);

        // Switch back to fullscreen without recreating/reloading iframe
        innerOrb.click();
        fullBtn.click();
        assert.equal(root.classList.contains('is-fullscreen'), true);
        assert.equal(root.classList.contains('is-mini'), false);
        assert.equal(root.getAttribute('aria-modal'), 'true');
        assert.equal(shell.style.getPropertyValue('--csy-mini-scale'), '');
        assert.equal(document.querySelector('#csy-st-original-frame'), frameBefore);

        // Background mode: hides screen without closing/reloading iframe, restores outer butterfly orb with running indicator
        innerOrb.click();
        bgBtn.click();
        assert.equal(ui.isOpen, true);
        assert.equal(ui.isBackground, true);
        assert.equal(root.classList.contains('is-background'), true);
        assert.equal(document.querySelector('#csy-st-original-frame'), frameBefore);
        const outerOrb = document.querySelector('#csy-st-orb');
        assert.equal(outerOrb.hidden, false);
        assert.equal(outerOrb.classList.contains('is-bg-running'), true);

        // Proactive notification while backgrounded increments unread badge on outer orb
        ui.notifyProactiveMessage({ charName: '苏宁', content: '后台测试消息' });
        assert.equal(document.querySelector('#csy-st-orb-badge').hidden, false);
        assert.equal(document.querySelector('#csy-st-orb-badge').textContent, '1');

        // Re-opening restores the exact same live iframe instantly and clears unread badge
        await ui.open();
        assert.equal(ui.isBackground, false);
        assert.equal(root.classList.contains('is-background'), false);
        assert.equal(outerOrb.hidden, true);
        assert.equal(outerOrb.classList.contains('is-bg-running'), false);
        assert.equal(document.querySelector('#csy-st-orb-badge').hidden, true);
        assert.equal(document.querySelector('#csy-st-original-frame'), frameBefore);

        // Close phone and return to Tavern
        innerOrb.click();
        closeBtn.click();
        assert.equal(ui.isOpen, false);
        assert.equal(document.querySelector('#csy-st-original'), null);
        assert.equal(document.querySelector('#csy-st-orb').hidden, false);
    } finally {
        ui.destroy();
        c.destroy();
        delete globalThis.SillyTavern;
        delete globalThis.STBaiBaiBook;
        delete globalThis.window;
        delete globalThis.document;
    }
});

test('FloorProactiveEngine triggers proactive message on AI floor completion, respects per-char toggle & strategy limits, and lights orb badge', async () => {
    const { document, window } = parseHTML('<html><body></body></html>');
    globalThis.document = document;
    globalThis.window = window;
    const ctx = host();
    bindAccount('inner-orb-test');

    await saveSettings({
        sync: {
            stripChainOfThought: true,
        },
        mainApi: {
            baseUrl: 'https://proactive.example.invalid/v1',
            apiKey: 'sk-test',
            model: 'proactive-model',
            temperature: 0.7,
        },
        autonomy: {
            enabled: true,
            triggerOnFloorRendered: true,
            mode: 'always',
            cooldownMinutes: 0,
            dailyLimit: 20,
            triggerProbability: 100,
            maxUnrepliedCount: 5,
            preferSubApi: false,
            allowedCharMap: {},
            runtimeStatsByScope: {},
        },
    });

    const c = new PhoneController();
    const ui = new OriginalPhoneUI(c, { account: 'inner-orb-test' });
    ui.mount();

    const apiCalls = [];
    const fakeFetch = async (url, init) => {
        apiCalls.push({ url: String(url), body: JSON.parse(init.body) });
        return {
            ok: true,
            status: 200,
            json: async () => ({
                choices: [{
                    message: {
                        role: 'assistant',
                        content: '<think>刚才在酒馆淋雨了</think>刚到家，你没有感冒吧？',
                    },
                }],
            }),
        };
    };

    const engine = new FloorProactiveEngine({
        account: 'inner-orb-test',
        ui,
        fetchImpl: fakeFetch,
    });

    try {
        ctx.chat.push({
            name: '苏宁',
            is_user: false,
            is_system: false,
            mes: '雨停了，我们在屋檐下道别。',
        });

        const res1 = await engine.checkAndTriggerLatestFloor();
        assert.equal(res1[0]?.triggered, true);
        assert.equal(res1[0]?.charName, '苏宁');
        assert.equal(res1[0]?.content, '刚到家，你没有感冒吧？');
        assert.equal(apiCalls.length, 1);
        assert.equal(new URL(apiCalls[0].url).hostname, 'proactive.example.invalid');
        assert.ok(apiCalls[0].body.max_tokens >= 10000, `expected max_tokens >= 10000, got ${apiCalls[0].body.max_tokens}`);

        // Unread badge on butterfly orb lights up when phone is closed
        const badge = document.querySelector('#csy-st-orb-badge');
        assert.equal(badge.hidden, false);
        assert.equal(badge.textContent, '1');

        // Calling again on the same floor+swipe is deduplicated
        const resDup = await engine.checkAndTriggerLatestFloor();
        if (resDup.length > 0) {
            assert.equal(resDup[0].triggered, false);
            assert.equal(resDup[0].reason, 'already_triggered_for_floor');
        }

        // Disabling the character in AgentSettings stops proactive triggers on new floors
        const scopeKey = makeScope(getActiveCharacterState(), getActiveUserPersona());
        const bridge = hostData(scopeKey, () => {});
        const agentCfg = await bridge.saveAgentSettings({
            toggleChar: { id: 'st:host', enabled: false },
        });
        assert.equal(agentCfg.characters[0].enabled, false);

        ctx.chat.push({
            name: '苏宁',
            is_user: false,
            is_system: false,
            mes: '第二天清晨的阳光洒进画室。',
        });
        const resDisabled = await engine.checkAndTriggerLatestFloor();
        if (resDisabled.length > 0) {
            assert.equal(resDisabled[0].triggered, false);
            assert.equal(resDisabled[0].reason, 'no_allowed_character');
        }


        // Opening the phone clears the unread badge
        await ui.open();
        assert.equal(badge.hidden, true);
    } finally {
        engine.destroy();
        ui.destroy();
        c.destroy();
        delete globalThis.SillyTavern;
        delete globalThis.STBaiBaiBook;
        delete globalThis.window;
        delete globalThis.document;
    }
});

test('streaming tag filter handles orphan </think> in both strip and fold modes, and non-streaming folding normalizes tags', () => {
    // 1. Strip mode with orphan </think> split across chunks
    const stripFilter = createStreamingTagFilter();
    const sOut = stripFilter.push('内部推理中，先分析情绪</thi') + stripFilter.push('nk>\n你好呀！') + stripFilter.flush();
    assert.equal(sOut, '你好呀！');

    // 2. Fold mode routes thinking into thinking channel and keeps content clean
    const foldFilter = createStreamingTagFilter({ emitThinking: true });
    const p1 = foldFilter.push('<thought>先想一下怎么安慰她');
    const p2 = foldFilter.push('</thought>\n别担心，我在呢。');
    const p3 = foldFilter.flush();
    assert.equal(p1.content + p2.content + p3.content, '别担心，我在呢。');
    assert.equal((p1.thinking + p2.thinking + p3.thinking).trim(), '先想一下怎么安慰她');

    // 3. Fold mode with orphan </think>
    const orphanFold = createStreamingTagFilter({ emitThinking: true });
    const o1 = orphanFold.push('反代吞了开头标签</think>\n晚安！');
    const o2 = orphanFold.flush();
    assert.equal(o1.content + o2.content, '晚安！');
    assert.equal((o1.thinking + o2.thinking).trim(), '反代吞了开头标签');

    // 4. Non-streaming normalizeChatJsonPayloadForFolding
    const payload = normalizeChatJsonPayloadForFolding({
        choices: [{
            message: {
                role: 'assistant',
                content: '<reasoning>先确认早餐</reasoning>\n鲜肉包买好了！',
            },
        }],
    });
    assert.equal(payload.choices[0].message.content, '鲜肉包买好了！');
    assert.equal(payload.choices[0].message.reasoning_content, '先确认早餐');
});

test('FloorProactiveEngine broadcasts concurrently to multiple contacts, flags length truncation, and stores collapsible thinking when shown', async () => {
    const { document, window } = parseHTML('<html><body></body></html>');
    globalThis.document = document;
    globalThis.window = window;
    const ctx = host();
    selectChat(ctx, 'chat-opt-concurrent');
    bindAccount('inner-orb-test');

    const scopeKey = makeScope(getActiveCharacterState(), getActiveUserPersona());
    const npc = await saveContact(scopeKey, { name: '夏油杰', persona: '冷静温和的朋友' });

    await saveSettings({
        sync: {
            stripChainOfThought: false,
        },
        mainApi: {
            baseUrl: 'https://proactive-opt.example.invalid/v1',
            apiKey: 'sk-test',
            model: 'thinking-model',
            temperature: 0.7,
        },
        autonomy: {
            enabled: true,
            triggerOnFloorRendered: true,
            mode: 'always',
            cooldownMinutes: 0,
            dailyLimit: 20,
            triggerProbability: 100,
            maxUnrepliedCount: 5,
            preferSubApi: false,
            allowedCharMap: {
                [`${scopeKey}::st:host`]: true,
                [`${scopeKey}::st:npc:${npc.id}`]: true,
            },
            runtimeStatsByScope: {},
        },
    });

    const c = new PhoneController();
    const ui = new OriginalPhoneUI(c, { account: 'inner-orb-test' });
    ui.mount();

    const warnings = [];
    globalThis.toastr = {
        info: () => {},
        warning: msg => warnings.push(msg),
        error: () => {},
    };

    let activeRequests = 0;
    let maxConcurrent = 0;
    const fakeFetch = async (url, init) => {
        activeRequests++;
        maxConcurrent = Math.max(maxConcurrent, activeRequests);
        const body = JSON.parse(init.body);
        const isNpc = body.messages[0].content.includes('夏油杰');
        await new Promise(r => setTimeout(r, 20));
        activeRequests--;
        return {
            ok: true,
            status: 200,
            json: async () => ({
                choices: [{
                    finish_reason: isNpc ? 'length' : 'stop',
                    message: {
                        role: 'assistant',
                        reasoning_content: isNpc ? '想想食堂还有没有包子' : '刚才下雨了要关心一下',
                        content: isNpc ? '食堂鲜肉包刚出炉' : '<think>额外内心戏</think>到家记得喝热茶。',
                    },
                }],
            }),
        };
    };

    const engine = new FloorProactiveEngine({
        account: 'inner-orb-test',
        ui,
        fetchImpl: fakeFetch,
    });

    try {
        ctx.chat.push({
            name: '苏宁',
            is_user: false,
            is_system: false,
            mes: '我们在校门口分别。',
        });

        const res = await engine.checkAndTriggerLatestFloor();
        assert.equal(res.length, 2);
        assert.equal(maxConcurrent, 2, 'expected concurrent requests for multiple enabled contacts');

        const hostRes = res.find(r => r.charId === 'st:host');
        const npcRes = res.find(r => r.charId === `st:npc:${npc.id}`);
        assert.equal(hostRes?.triggered, true);
        assert.equal(hostRes?.content, '到家记得喝热茶。');
        assert.match(hostRes?.thinking || '', /刚才下雨了要关心一下/);
        assert.match(hostRes?.thinking || '', /额外内心戏/);
        assert.equal(hostRes?.truncated, false);

        assert.equal(npcRes?.triggered, true);
        assert.equal(npcRes?.content, '食堂鲜肉包刚出炉');
        assert.equal(npcRes?.thinking, '想想食堂还有没有包子');
        assert.equal(npcRes?.truncated, true);
        assert.ok(warnings.some(w => w.includes('夏油杰') && w.includes('截断')));

        // Agent settings exposes lastTruncated badge state
        const bridge = hostData(scopeKey, () => {});
        const agentCfg = await bridge.getAgentSettings();
        const npcRow = agentCfg.characters.find(x => x.id === `st:npc:${npc.id}`);
        assert.equal(npcRow?.lastTruncated, true);
    } finally {
        engine.destroy();
        ui.destroy();
        c.destroy();
        delete globalThis.toastr;
        delete globalThis.SillyTavern;
        delete globalThis.STBaiBaiBook;
        delete globalThis.window;
        delete globalThis.document;
    }
});

test('installNetwork delegates provider JSON requests through parent.fetch with plain url/init so host Tavern scripts (e.g. 4A) intercept them', async () => {
    const store = memStorage();
    store.setItem('os_api_config', JSON.stringify({ baseUrl: 'https://proxy.example.invalid/v1', model: 'gemini-pro' }));

    const hostCalls = [];
    const iframeCalls = [];
    const fakeParent = {
        fetch: async (url, init) => {
            hostCalls.push({ url, init });
            // Simulate a host script like 4A checking typeof url === 'string' && typeof init.body === 'string'
            assert.equal(typeof url, 'string');
            assert.equal(typeof init?.body, 'string');
            return new Response(JSON.stringify({
                choices: [{ message: { role: 'assistant', content: 'host-intercepted-ok' } }],
            }), { status: 200, headers: { 'content-type': 'application/json' } });
        },
    };
    const fakeWindow = {
        parent: fakeParent,
        location: { href: 'http://127.0.0.1:8000/scripts/extensions/third-party/csy-st/original/index.html' },
        localStorage: store,
        document: { querySelectorAll: () => [] },
        navigator: {},
        Request,
        Response,
        Headers,
        AbortSignal,
        TransformStream,
        fetch: async (req, opts) => {
            iframeCalls.push({ url: req.url, opts });
            return new Response('asset-ok', { status: 200 });
        },
    };

    installNetwork(fakeWindow, {
        alive: () => true,
        tag: '',
        context: async () => '',
        stripCot: () => true,
    });

    const res = await fakeWindow.fetch('https://proxy.example.invalid/v1/chat/completions', {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: 'Bearer sk-demo' },
        body: JSON.stringify({ model: 'gemini-pro', messages: [{ role: 'user', content: 'hi' }] }),
    });
    const json = await res.json();
    assert.equal(hostCalls.length, 1);
    assert.equal(iframeCalls.length, 0);
    assert.equal(hostCalls[0].url, 'https://proxy.example.invalid/v1/chat/completions');
    assert.equal(hostCalls[0].init.headers['content-type'], 'application/json');
    assert.equal(json.choices[0].message.content, 'host-intercepted-ok');
});

test('installNetwork streams SSE from parent.fetch via ReadableStream without cross-realm pipeThrough and strips stray </think>', async () => {
    const store = memStorage();
    store.setItem('os_api_config', JSON.stringify({ baseUrl: 'https://sse.example.invalid/v1', model: 'gemini-think' }));

    const enc = new TextEncoder();
    const fakeParent = {
        fetch: async () => {
            const chunks = [
                'data: {"choices":[{"delta":{"content":"先想一下"}}]}\n',
                'data: {"choices":[{"delta":{"content":"</think>你好呀"}}]}\n',
                'data: [DONE]\n',
            ];
            const body = new ReadableStream({
                start(controller) {
                    for (const c of chunks) controller.enqueue(enc.encode(c));
                    controller.close();
                },
            });
            return new Response(body, { status: 200, headers: { 'content-type': 'text/event-stream' } });
        },
    };
    const fakeWindow = {
        parent: fakeParent,
        location: { href: 'http://127.0.0.1:8000/scripts/extensions/third-party/csy-st/original/index.html' },
        localStorage: store,
        document: { querySelectorAll: () => [] },
        navigator: {},
        Request,
        Response,
        Headers,
        AbortSignal,
        ReadableStream,
        fetch: async () => { throw new Error('iframe fetch should not be called'); },
    };

    installNetwork(fakeWindow, {
        alive: () => true,
        tag: '',
        context: async () => '',
        stripCot: () => true,
    });

    const res = await fakeWindow.fetch('https://sse.example.invalid/v1/chat/completions', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ model: 'gemini-think', stream: true, messages: [{ role: 'user', content: 'hi' }] }),
    });
    const text = await res.text();
    assert.ok(!text.includes('</think>'), `stray </think> leaked in SSE: ${text}`);
    assert.ok(text.includes('你好呀'));
});

test('FloorProactiveEngine writes proactive messages into the real scheduled_messages IndexedDB store for live delivery', async () => {
    const { document, window } = parseHTML('<html><body></body></html>');
    globalThis.document = document;
    globalThis.window = window;
    const ctx = host();
    selectChat(ctx, 'chat-scheduled-store-test');
    bindAccount('inner-orb-test');

    const scopeKey = makeScope(getActiveCharacterState(), getActiveUserPersona());
    const names = await scopeNames('inner-orb-test', scopeKey);
    const dbName = names.scope + 'AetherOS_Data';

    // Pre-create scoped AetherOS_Data with the real snake_case store name `scheduled_messages`
    // and an existing customized character card to verify proactive delivery doesn't clobber user edits
    await new Promise((resolve, reject) => {
        const req = indexedDB.open(dbName, 1);
        req.onupgradeneeded = () => {
            const idb = req.result;
            const cStore = idb.createObjectStore('characters', { keyPath: 'id' });
            cStore.put({ id: 'st:host', name: '自定义昵称', avatar: '/custom.png', bubbleStyle: 'theme-prussian-blue-engraving' });
            idb.createObjectStore('messages', { keyPath: 'id', autoIncrement: true });
            idb.createObjectStore('scheduled_messages', { keyPath: 'id' });
        };
        req.onsuccess = () => { req.result.close(); resolve(); };
        req.onerror = () => reject(req.error);
    });

    await saveSettings({
        sync: { stripChainOfThought: true },
        mainApi: {
            baseUrl: 'https://scheduled-store.example.invalid/v1',
            apiKey: 'sk-test',
            model: 'proactive-model',
            temperature: 0.7,
        },
        autonomy: {
            enabled: true,
            triggerOnFloorRendered: true,
            mode: 'always',
            cooldownMinutes: 0,
            dailyLimit: 20,
            triggerProbability: 100,
            maxUnrepliedCount: 5,
            preferSubApi: false,
            allowedCharMap: { [`${scopeKey}::st:host`]: true },
            runtimeStatsByScope: {},
        },
    });

    const c = new PhoneController();
    const ui = new OriginalPhoneUI(c, { account: 'inner-orb-test' });
    ui.mount();
    const engine = new FloorProactiveEngine({
        account: 'inner-orb-test',
        ui,
        fetchImpl: async () => ({
            ok: true,
            status: 200,
            json: async () => ({
                choices: [{ message: { role: 'assistant', content: '小祈，我刚到教室门口啦！' } }],
            }),
        }),
    });

    try {
        ctx.chat.push({ name: '苏宁', is_user: false, is_system: false, mes: '下课铃响了。' });
        const res = await engine.checkAndTriggerLatestFloor();
        assert.equal(res[0]?.triggered, true);

        const rows = await new Promise((resolve, reject) => {
            const req = indexedDB.open(dbName);
            req.onsuccess = () => {
                const idb = req.result;
                const getAll = idb.transaction('scheduled_messages', 'readonly').objectStore('scheduled_messages').getAll();
                getAll.onsuccess = () => { idb.close(); resolve(getAll.result || []); };
                getAll.onerror = () => { idb.close(); reject(getAll.error); };
            };
            req.onerror = () => reject(req.error);
        });
        assert.equal(rows.length, 1);
        assert.equal(rows[0].charId, 'st:host');
        assert.equal(rows[0].content, '小祈，我刚到教室门口啦！');
        assert.equal(rows[0].ownerUserId, undefined);
        assert.equal(rows[0].identityId, 'identity_default');
        assert.ok(rows[0].dueAt <= Date.now());
        assert.match(rows[0].metadata?.backendMessageId || '', /^csy-st-v1:proactive:/);

        // Existing customized character card must remain untouched
        const savedChar = await new Promise((resolve, reject) => {
            const req = indexedDB.open(dbName);
            req.onsuccess = () => {
                const idb = req.result;
                const g = idb.transaction('characters', 'readonly').objectStore('characters').get('st:host');
                g.onsuccess = () => { idb.close(); resolve(g.result); };
                g.onerror = () => { idb.close(); reject(g.error); };
            };
            req.onerror = () => reject(req.error);
        });
        assert.equal(savedChar.name, '自定义昵称');
        assert.equal(savedChar.avatar, '/custom.png');
        assert.equal(savedChar.bubbleStyle, 'theme-prussian-blue-engraving');
    } finally {
        engine.destroy();
        ui.destroy();
        c.destroy();
        delete globalThis.SillyTavern;
        delete globalThis.STBaiBaiBook;
        delete globalThis.window;
        delete globalThis.document;
    }
});

test('custom chat prompts support multiple presets, global/per-char binding, 4 injection modes, network hook & proactive engine sync', async () => {
    const ctx = host();
    selectChat(ctx, 'chat-custom-prompt-test');
    bindAccount('inner-orb-test');
    const scopeKey = makeScope(getActiveCharacterState(), getActiveUserPersona());
    const bridge = hostData(scopeKey, () => {});

    try {
        // 1. Save two presets: one global (system_append), one per-character (depth0_post)
        let cfg = await bridge.saveCustomPromptSettings({
            upsertPreset: {
                id: 'pm_global',
                name: '活人日常',
                mode: 'system_append',
                content: '请用{{char}}最自然的微信口吻跟{{user}}聊天，拒绝AI腔。',
            },
            globalPresetId: 'pm_global',
        });
        cfg = await bridge.saveCustomPromptSettings({
            upsertPreset: {
                id: 'pm_char_jb',
                name: '强破甲后置',
                mode: 'depth0_post',
                content: '【{{char}}专属指令】保持绝对自然，直接回应{{user}}。',
            },
            setCharBinding: { charId: 'st:npc:gojo', value: 'pm_char_jb' },
        });
        assert.equal(cfg.presets.length, 2);
        assert.equal(cfg.globalPresetId, 'pm_global');

        // 2. Global resolves for unbound char, per-char overrides for bound char, __off__ disables
        const rHost = await bridge.resolveCustomPrompt({ id: 'st:host', name: '苏宁' });
        assert.equal(rHost?.id, 'pm_global');
        assert.equal(rHost?.content, '请用苏宁最自然的微信口吻跟阿夏聊天，拒绝AI腔。');

        const rGojo = await bridge.resolveCustomPrompt({ id: 'st:npc:gojo', name: '五条悟' });
        assert.equal(rGojo?.id, 'pm_char_jb');
        assert.equal(rGojo?.mode, 'depth0_post');
        assert.equal(rGojo?.content, '【五条悟专属指令】保持绝对自然，直接回应阿夏。');

        await bridge.saveCustomPromptSettings({ setCharBinding: { charId: 'st:host', value: '__off__' } });
        assert.equal(await bridge.resolveCustomPrompt({ id: 'st:host', name: '苏宁' }), null);

        // Restore st:host to inherit global
        await bridge.saveCustomPromptSettings({ setCharBinding: { charId: 'st:host', value: '__inherit__' } });

        // 3. Test system_override preserves offline context
        const overridden = applyCustomPromptToMessages(
            [{ role: 'system', content: 'OLD_STIFF_PROMPT' }, { role: 'user', content: '在干嘛' }],
            { mode: 'system_override', content: 'MY_ALIVE_PROMPT' },
            { preservedOfflineContext: '【酒馆线下剧情】刚一起吃完面' },
        );
        assert.ok(overridden[0].content.includes('MY_ALIVE_PROMPT'));
        assert.ok(overridden[0].content.includes('刚一起吃完面'));
        assert.ok(!overridden[0].content.includes('OLD_STIFF_PROMPT'));

        // 4. End-to-end installNetwork injection using w.__csyStActiveChar
        const store = memStorage();
        store.setItem('os_api_config', JSON.stringify({ baseUrl: 'https://cp.example.invalid/v1', model: 'gemini-pro' }));
        let capturedPayload = null;
        const fakeWindow = {
            parent: {
                fetch: async (url, init) => {
                    capturedPayload = JSON.parse(init.body);
                    return new Response(JSON.stringify({
                        choices: [{ message: { role: 'assistant', content: 'ok' } }],
                    }), { status: 200, headers: { 'content-type': 'application/json' } });
                },
            },
            __csyStActiveChar: { id: 'st:npc:gojo', name: '五条悟' },
            location: { href: 'http://127.0.0.1:8000/scripts/extensions/third-party/csy-st/original/index.html' },
            localStorage: store,
            document: { querySelectorAll: () => [] },
            navigator: {},
            Request,
            Response,
            Headers,
            AbortSignal,
            ReadableStream,
            fetch: async () => { throw new Error('should delegate to parent.fetch'); },
        };
        const marker = '\n[CSYST-TEST-MARKER]';
        let recordedNative = null;
        installNetwork(fakeWindow, {
            alive: () => true,
            tag: marker,
            context: async () => '\n\n【酒馆线下剧情】测试上下文',
            recordNativePrompt: async info => {
                recordedNative = info;
                await bridge.recordNativePrompt(info);
            },
            resolveCustomPrompt: info => bridge.resolveCustomPrompt(info),
            stripCot: () => true,
        });
        await fakeWindow.fetch('https://cp.example.invalid/v1/chat/completions', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({
                model: 'gemini-pro',
                messages: [
                    { role: 'system', content: '原版系统提示词' + marker },
                    { role: 'user', content: '嗨' },
                ],
            }),
        });
        assert.equal(capturedPayload.messages.length, 3);
        assert.ok(capturedPayload.messages[0].content.includes('【酒馆线下剧情】测试上下文'));
        assert.equal(capturedPayload.messages[2].role, 'system');
        assert.equal(capturedPayload.messages[2].content, '【五条悟专属指令】保持绝对自然，直接回应阿夏。');
        assert.equal(recordedNative?.text, '原版系统提示词');
        assert.equal(recordedNative?.charName, '五条悟');
        const withNative = await bridge.getCustomPromptSettings('st:npc:gojo');
        assert.equal(withNative.lastNativePrompt, '原版系统提示词');
        assert.equal(withNative.lastNativePromptChar, '五条悟');

        // 5. Verify resolveEffectiveCustomPrompt returns null when preset deleted
        await bridge.saveCustomPromptSettings({ deletePresetId: 'pm_char_jb' });
        const afterDel = await bridge.getCustomPromptSettings('st:npc:gojo');
        assert.equal(afterDel.presets.length, 1);
        assert.equal(resolveEffectiveCustomPrompt(afterDel, { scopeKey, charId: 'st:npc:gojo', charName: '五条悟', userName: '阿夏' })?.id, 'pm_global');
    } finally {
        delete globalThis.SillyTavern;
        delete globalThis.STBaiBaiBook;
    }
});

test('hostData offline context preserves long floors (up to 200k), combines BaiBaiBook + custom recent floors, strips <style>, and exposes previewOfflineContext', async () => {
    const ctx = host();
    selectChat(ctx, 'chat-offline-preview-test');
    bindAccount('inner-orb-test');
    const longProse = '长正文剧情开头，' + '雨夜屋檐下的对话细节。'.repeat(220) + '【结局关键伏笔：约定明天七点见】';
    ctx.chat.push({
        name: '苏宁',
        is_user: false,
        mes: `<style>.card{color:red}</style>${longProse}`,
    });
    const scopeKey = makeScope(getActiveCharacterState(), getActiveUserPersona());
    const bridge = hostData(scopeKey, () => {});
    try {
        await bridge.saveMemorySettings({ offlineSource: 'baibai', sendAllStFloors: false, stRecentFloorsCount: 2, applyStRegex: true });
        const snap = await bridge.previewOfflineContext();
        assert.equal(snap.bookUsed, true);
        assert.equal(snap.floorCount, 2);
        assert.ok(snap.text.includes('OFFLINE-book-shop'), 'expected BaiBaiBook summary');
        assert.ok(snap.text.includes('【结局关键伏笔：约定明天七点见】'), 'expected full long floor beyond 850 chars');
        assert.ok(!snap.text.includes('.card{color:red}'), 'expected <style> block stripped');
        assert.equal(snap.charLength, snap.text.length);

        // Display-only ("markdownOnly && !promptOnly") regexes must be skipped by default
        ctx.extensionSettings = {
            regex: [
                { id: 'rx_display', scriptName: '仅显示美化卡', findRegex: '/foo/g', replaceString: '<div>foo</div>', markdownOnly: true, promptOnly: false, disabled: false },
                { id: 'rx_prompt', scriptName: '仅提示词清洗', findRegex: '/bar/g', replaceString: '', markdownOnly: false, promptOnly: true, disabled: false },
                { id: 'rx_both', scriptName: '永久替换', findRegex: '/baz/g', replaceString: 'qux', markdownOnly: false, promptOnly: false, disabled: false },
            ],
        };
        const promptRules = getSTRegexScripts();
        assert.deepEqual(promptRules.map(r => r.id), ['rx_prompt', 'rx_both']);
    } finally {
        delete globalThis.SillyTavern;
        delete globalThis.STBaiBaiBook;
    }
});
