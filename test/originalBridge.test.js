import test from 'node:test';
import assert from 'node:assert/strict';
import { scopeNames, scopedStorage } from '../src/originalStorage.js';
import { networkRule } from '../src/originalNetwork.js';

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
