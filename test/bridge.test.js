import test from 'node:test';
import assert from 'node:assert/strict';

import {
    getSTContext,
    getActiveCharacterState,
    getActiveUserPersona,
    getRecentSTFloors,
    getActiveWorldInfoEntries,
    subscribeSTEvents,
} from '../src/stBridge.js';

import {
    getBaiBaiApi,
    readBaiBaiOfflineContext,
    formatBaiBaiContext,
    subscribeBaiBaiBook,
} from '../src/baibaiBridge.js';

function createEventEmitter() {
    const map = new Map();
    return {
        on(ev, fn) {
            if (!map.has(ev)) map.set(ev, new Set());
            map.get(ev).add(fn);
        },
        off(ev, fn) {
            map.get(ev)?.delete(fn);
        },
        removeListener(ev, fn) {
            map.get(ev)?.delete(fn);
        },
        emit(ev, ...args) {
            for (const fn of (map.get(ev) || [])) fn(...args);
        },
        listenerCount(ev) {
            return map.get(ev)?.size || 0;
        },
    };
}

function resetGlobals() {
    delete globalThis.SillyTavern;
    delete globalThis.STBaiBaiBook;
}

test('stBridge: disconnected and no-selection states never fall back to fake standalone chat', () => {
    resetGlobals();

    const disconnected = getActiveCharacterState();
    assert.equal(disconnected.connected, false);
    assert.equal(disconnected.hasActiveTarget, false);
    assert.equal(disconnected.usable, false);
    assert.equal(disconnected.charKey, '');
    assert.equal(disconnected.scopeKey, '');
    assert.equal(disconnected.chatId, '');
    assert.notEqual(disconnected.charKey, 'standalone_demo');

    // Connected ST but mid-transition (no characterId, no groupId, stale chat array still around)
    globalThis.SillyTavern = {
        getContext: () => ({
            characterId: undefined,
            groupId: null,
            characters: [{ name: 'Alice', avatar: 'alice.png', chat: 'old_chat' }],
            chat: [{ is_user: false, name: 'Alice', mes: 'stale line' }],
            chatId: 'old_chat',
        }),
    };

    const emptyTarget = getActiveCharacterState();
    assert.equal(emptyTarget.connected, true);
    assert.equal(emptyTarget.hasActiveTarget, false);
    assert.equal(emptyTarget.usable, false);
    assert.equal(emptyTarget.charKey, '');
    assert.equal(emptyTarget.chatId, '');
    assert.deepEqual(getRecentSTFloors(6), []);

    resetGlobals();
});

test('stBridge: single character state supports index 0, isolated scopeKey, and missing chatId unusable state', () => {
    resetGlobals();

    globalThis.SillyTavern = {
        getContext: () => ({
            characterId: 0,
            groupId: null,
            name2: 'Alice',
            characters: [{
                name: 'Alice',
                avatar: 'alice.png',
                chat: 'Alice - 2026-12-11',
                description: 'Gentle librarian',
                personality: 'Calm',
                data: { extensions: { world: 'AliceWorld' } },
            }],
            getCurrentChatId: () => 'Alice - 2026-12-11',
            getThumbnailUrl: (type, file) => `/thumbnail?type=${type}&file=${encodeURIComponent(file)}`,
        }),
    };

    const state = getActiveCharacterState();
    assert.equal(state.connected, true);
    assert.equal(state.hasActiveTarget, true);
    assert.equal(state.usable, true);
    assert.equal(state.charKey, 'st_char:alice.png');
    assert.equal(state.chatId, 'Alice - 2026-12-11');
    assert.equal(state.scopeKey, 'st_char:alice.png::Alice - 2026-12-11');
    assert.equal(state.charaFilename, 'alice');
    assert.equal(state.avatarUrl, '/thumbnail?type=avatar&file=alice.png');

    // Without a usable chatId, character is isolated but not usable
    globalThis.SillyTavern = {
        getContext: () => ({
            characterId: 0,
            groupId: null,
            characters: [{ name: 'Alice', avatar: 'alice.png', chat: '' }],
            getCurrentChatId: () => '',
        }),
    };
    const noChat = getActiveCharacterState();
    assert.equal(noChat.hasActiveTarget, true);
    assert.equal(noChat.usable, false);
    assert.equal(noChat.chatId, '');
    assert.equal(noChat.scopeKey, '');

    resetGlobals();
});

test('stBridge: group mode handles numeric/string ID types, disabled members, and group precedence over peeked characterId', () => {
    resetGlobals();

    globalThis.SillyTavern = {
        getContext: () => ({
            groupId: 1700000123, // numeric groupId
            characterId: 0, // peeked character while group is active
            characters: [
                { name: 'Alice', avatar: 'alice.png', description: 'Desc A', personality: 'Pers A', data: { extensions: { world: 'WorldA' } } },
                { name: 'Bob', avatar: 'bob.png', description: 'Desc B', personality: 'Pers B', data: { extensions: { world: 'WorldB' } } },
                { name: 'Carol', avatar: 'carol.png', description: 'Desc C', personality: 'Pers C', data: { extensions: { world: 'WorldC' } } },
            ],
            groups: [{
                id: '1700000123', // string id matching numeric groupId
                name: 'Tea Club',
                chat_id: 998877, // numeric chat_id
                members: ['alice.png', 'bob.png', 'Carol'], // avatar and legacy name refs
                disabled_members: ['bob.png'],
            }],
            getCurrentChatId: () => '998877',
            chatMetadata: { world_info: 'GroupChatBook' },
        }),
    };

    const state = getActiveCharacterState();
    assert.equal(state.isGroup, true);
    assert.equal(state.usable, true);
    assert.equal(state.charKey, 'st_group:1700000123');
    assert.equal(state.chatId, '998877');
    assert.equal(state.groupMembers.length, 2);
    assert.deepEqual(state.groupMembers.map(m => m.name), ['Alice', 'Carol']);
    assert.deepEqual(state.disabledMembers.map(m => m.name), ['Bob']);
    assert.ok(!state.description.includes('Desc B'));
    assert.ok(state.description.includes('Desc A'));
    assert.ok(state.description.includes('Desc C'));

    // Unloaded/stale groupId must not fall through to single-character mode
    globalThis.SillyTavern = {
        getContext: () => ({
            groupId: 'missing_group',
            characterId: 0,
            characters: [{ name: 'Alice', avatar: 'alice.png', chat: 'alice_chat' }],
            groups: [],
        }),
    };
    const missingGroup = getActiveCharacterState();
    assert.equal(missingGroup.isGroup, true);
    assert.equal(missingGroup.hasActiveTarget, false);
    assert.equal(missingGroup.usable, false);
    assert.equal(missingGroup.charKey, '');

    resetGlobals();
});

test('stBridge: getActiveUserPersona uses CURRENT persona (not default_persona) and exposes personaKey', () => {
    resetGlobals();

    globalThis.SillyTavern = {
        getContext: () => ({
            name1: 'CurrentUser',
            chatMetadata: { persona: 'chat_locked.png' },
            powerUserSettings: {
                default_persona: 'default_alice.png',
                persona_description: 'Current active persona bio',
                persona_description_lorebook: 'CurrentPersonaBook',
                personas: {
                    'default_alice.png': 'DefaultAlice',
                    'current_bob.png': 'CurrentUser',
                    'chat_locked.png': 'ChatLocked',
                },
                persona_descriptions: {
                    'default_alice.png': { description: 'Default bio', lorebook: 'DefaultBook' },
                    'current_bob.png': { description: 'Current active persona bio', lorebook: 'CurrentPersonaBook' },
                    'chat_locked.png': { description: 'Locked bio', lorebook: 'LockedBook' },
                },
            },
            getThumbnailUrl: (type, file) => `/thumbnail?type=${type}&file=${encodeURIComponent(file)}`,
        }),
    };

    // Authoritative read-only personas.js user_avatar wins over chatMetadata and default_persona
    const fromModule = getActiveUserPersona({
        stModules: { personas: { user_avatar: 'current_bob.png' } },
    });
    assert.equal(fromModule.personaKey, 'current_bob.png');
    assert.equal(fromModule.name, 'CurrentUser');
    assert.equal(fromModule.personaDescription, 'Current active persona bio');
    assert.equal(fromModule.lorebook, 'CurrentPersonaBook');
    assert.equal(fromModule.avatarUrl, '/thumbnail?type=persona&file=current_bob.png');

    // Without module, chatMetadata.persona is used, never default_persona
    const fromChatLock = getActiveUserPersona();
    assert.equal(fromChatLock.personaKey, 'chat_locked.png');

    // When no current persona can be identified, never substitute default_persona
    globalThis.SillyTavern = {
        getContext: () => ({
            name1: 'Anonymous',
            chatMetadata: {},
            powerUserSettings: {
                default_persona: 'default_alice.png',
                persona_description: '',
                personas: { 'default_alice.png': 'DefaultAlice' },
                persona_descriptions: { 'default_alice.png': { description: 'Default bio', lorebook: 'DefaultBook' } },
            },
        }),
    };
    const unknownCurrent = getActiveUserPersona();
    assert.equal(unknownCurrent.personaKey, '');
    assert.equal(unknownCurrent.avatarUrl, '');
    assert.equal(unknownCurrent.lorebook, '');

    resetGlobals();
});

test('stBridge: getRecentSTFloors respects selected swipe, filters hidden/private/omitted/system floors, and supports optional filters', () => {
    resetGlobals();

    globalThis.SillyTavern = {
        getContext: () => ({
            characterId: 0,
            groupId: null,
            name1: 'Me',
            name2: 'Alice',
            characters: [{ name: 'Alice', avatar: 'alice.png', chat: 'chat_1' }],
            getCurrentChatId: () => 'chat_1',
            chat: [
                { is_user: false, name: 'Alice', mes: 'old swipe 0', swipes: ['old swipe 0', 'selected swipe 1'], swipe_id: 1, swipe_info: [{ send_date: 't0' }, { send_date: 't1' }] },
                { is_user: false, is_system: true, name: 'Alice', mes: 'hidden by /hide' },
                { is_user: false, is_system: false, name: 'System', mes: 'compact sys banner', extra: { isSmallSys: true } },
                { is_user: false, is_system: false, name: 'Narrator', mes: 'narrator sys', extra: { type: 'narrator' } },
                { is_user: false, name: 'Alice', mes: 'side story', extra: { bbs_omit: true } },
                { is_user: false, name: 'Alice', mes: 'backlog notice', extra: { bbs_internal_notice: 'backlog' } },
                { is_user: true, name: 'Me', mes: 'private whisper', extra: { is_private: true } },
                {
                    is_user: false,
                    name: 'Alice',
                    mes: 'visible swipe 0',
                    swipes: ['visible swipe 0', 'private swipe 1'],
                    swipe_id: 1,
                    swipe_info: [{ extra: {} }, { extra: { is_private: true } }],
                },
                { is_user: true, name: 'Me', mes: 'Hello Alice!', send_date: 't8' },
                { is_user: false, name: 'Alice', mes: 'Hi there!', send_date: 't9' },
            ],
        }),
    };

    const floors = getRecentSTFloors(6);
    assert.deepEqual(floors, [
        { floor: 0, isUser: false, name: 'Alice', text: 'selected swipe 1', sendDate: 't1' },
        { floor: 8, isUser: true, name: 'Me', text: 'Hello Alice!', sendDate: 't8' },
        { floor: 9, isUser: false, name: 'Alice', text: 'Hi there!', sendDate: 't9' },
    ]);

    // Optional filtering
    const userOnly = getRecentSTFloors(6, { role: 'user', maxCharsPerFloor: 5 });
    assert.deepEqual(userOnly, [
        { floor: 8, isUser: true, name: 'Me', text: 'Hello', sendDate: 't8' },
    ]);

    resetGlobals();
});

test('stBridge: getActiveWorldInfoEntries covers all 5 book sources, prevents wildcard-on-empty, hides private triggers, and skips unsupported entries', async () => {
    resetGlobals();

    const books = {
        ChatBook: {
            entries: {
                1: { uid: 1, constant: true, order: 10, comment: 'Town Rule', content: 'Curfew at midnight.' },
                2: { uid: 2, constant: false, order: 20, key: ['secret_trigger_word'], comment: '', content: 'Hidden tunnel under the library.' },
            },
        },
        CurrentPersonaBook: {
            entries: {
                1: { uid: 1, constant: false, order: 30, key: ['violin'], comment: 'Hobby', content: 'User plays violin.' },
            },
        },
        DefaultPersonaBook: {
            entries: {
                1: { uid: 1, constant: true, order: 1, comment: 'Wrong Default', content: 'Must not load default persona book.' },
            },
        },
        CharPrimaryBook: {
            entries: {
                1: { uid: 1, constant: false, order: 40, key: ['coffee'], keysecondary: ['decaf'], selective: true, selectiveLogic: 2, comment: 'Coffee', content: 'Prefers dark roast.' },
                2: { uid: 2, constant: true, order: 5, comment: 'Vectorized', vectorized: true, content: 'Unsupported vector entry.' },
                3: { uid: 3, constant: true, order: 5, comment: 'Outlet', position: 7, outletName: 'foo', content: 'Unsupported outlet.' },
                4: { uid: 4, constant: true, order: 5, comment: 'Triggered', triggers: ['quiet'], content: 'Unsupported trigger.' },
                5: { uid: 5, constant: true, order: 5, comment: 'DelayedRec', delayUntilRecursion: 1, content: 'Unsupported recursion delay.' },
                6: { uid: 6, constant: true, order: 5, comment: 'TimedDelay', delay: 3, content: 'Unsupported timed delay.' },
                7: { uid: 7, constant: true, order: 5, comment: 'DontActivate', content: '@@dont_activate\nShould be skipped.' },
                8: { uid: 8, constant: false, order: 5, key: ['/regex\\d+/i'], comment: 'RegexOnly', content: 'Unsupported regex key.' },
                9: { uid: 9, constant: true, order: 5, comment: 'OtherCharOnly', characterFilter: { names: ['bob'], isExclude: false }, content: 'Filtered out.' },
            },
        },
        CharAuxBook: {
            entries: {
                1: { uid: 1, constant: true, order: 50, comment: 'Aux Lore', content: 'Auxiliary character lore.' },
            },
        },
        GlobalBook: {
            entries: {
                1: { uid: 1, constant: true, order: 60, comment: 'Global Lore', content: 'World calendar has 13 moons.' },
            },
        },
    };

    globalThis.SillyTavern = {
        getContext: () => ({
            characterId: 0,
            groupId: null,
            name1: 'CurrentUser',
            characters: [{
                name: 'Alice',
                avatar: 'alice.png',
                chat: 'chat_1',
                data: { extensions: { world: 'CharPrimaryBook' } },
            }],
            chatMetadata: { world_info: 'ChatBook' },
            powerUserSettings: {
                default_persona: 'default.png',
                persona_description_lorebook: 'CurrentPersonaBook',
                personas: { 'default.png': 'Default', 'cur.png': 'CurrentUser' },
                persona_descriptions: {
                    'default.png': { lorebook: 'DefaultPersonaBook' },
                    'cur.png': { lorebook: 'CurrentPersonaBook' },
                },
            },
            loadWorldInfo: async name => books[name] || null,
        }),
    };

    const stModules = {
        personas: { user_avatar: 'cur.png' },
        worldInfo: {
            selected_world_info: ['GlobalBook'],
            world_info: {
                charLore: [{ name: 'alice', extraBooks: ['CharAuxBook'] }],
            },
        },
    };

    // 1. Empty queryText: ONLY constant entries, NO wildcard all-on-empty, NO DefaultPersonaBook
    const emptyQueryRes = await getActiveWorldInfoEntries({ queryText: '', stModules });
    assert.equal(emptyQueryRes.engine, 'bounded-readonly-subset');
    assert.deepEqual(emptyQueryRes.bookNames, ['ChatBook', 'CurrentPersonaBook', 'CharPrimaryBook', 'CharAuxBook', 'GlobalBook']);
    assert.ok(!emptyQueryRes.bookNames.includes('DefaultPersonaBook'));
    assert.deepEqual(emptyQueryRes.entries.map(e => e.comment), ['Town Rule', 'Aux Lore', 'Global Lore']);
    assert.ok(emptyQueryRes.skippedUnsupportedCount >= 5);

    // 2. Keyword query: matches plain keywords & secondary NOT_ANY, and does NOT expose private trigger keyword in comment
    const matchedRes = await getActiveWorldInfoEntries({
        queryText: 'Talking about secret_trigger_word, violin, and coffee',
        stModules,
    });
    const secretEntry = matchedRes.entries.find(e => e.content.includes('Hidden tunnel'));
    assert.ok(secretEntry);
    assert.equal(secretEntry.comment, '设定');
    assert.ok(!JSON.stringify(secretEntry).includes('secret_trigger_word'));
    assert.ok(matchedRes.entries.some(e => e.comment === 'Hobby'));
    assert.ok(matchedRes.entries.some(e => e.comment === 'Coffee'));

    // 3. Secondary NOT_ANY blocks when 'decaf' is present
    const blockedSecondary = await getActiveWorldInfoEntries({
        queryText: 'decaf coffee please',
        stModules,
    });
    assert.ok(!blockedSecondary.entries.some(e => e.comment === 'Coffee'));

    // 4. Bounds respected
    const bounded = await getActiveWorldInfoEntries({
        queryText: 'secret_trigger_word violin coffee',
        maxEntries: 2,
        maxCharsPerEntry: 12,
        stModules,
    });
    assert.equal(bounded.entries.length, 2);
    assert.ok(bounded.entries.every(e => e.content.length <= 12));

    resetGlobals();
});

test('stBridge: subscribeSTEvents subscribes to lifecycle events and cleans up cleanly', () => {
    resetGlobals();

    const emitter = createEventEmitter();
    globalThis.SillyTavern = {
        getContext: () => ({
            eventSource: emitter,
            eventTypes: {
                CHAT_CHANGED: 'chat_id_changed',
                PERSONA_CHANGED: 'persona_changed',
                MESSAGE_SWIPED: 'message_swiped',
                WORLDINFO_UPDATED: 'worldinfo_updated',
            },
        }),
    };

    const received = [];
    const unsub = subscribeSTEvents(ev => received.push(ev.event));
    emitter.emit('chat_id_changed', 'chat_2');
    emitter.emit('persona_changed', 'cur.png');
    assert.deepEqual(received, ['chat_id_changed', 'persona_changed']);

    unsub();
    emitter.emit('message_swiped', 1);
    assert.equal(received.length, 2);
    assert.equal(emitter.listenerCount('chat_id_changed'), 0);

    resetGlobals();
});

test('baibaiBridge: requires nonempty matching chat IDs and never mutates BaiBaiBook API or snapshot', () => {
    resetGlobals();

    const snapshotTemplate = Object.freeze({
        apiVersion: 1,
        pluginVersion: '1.2.0',
        revision: 7,
        chat: Object.freeze({ id: 'chat_alpha', characterName: 'Alice', groupId: null, length: 10 }),
        coverage: Object.freeze({ complete: true, missingAiFloors: Object.freeze([]) }),
        state: Object.freeze({
            time: '2026/12/11 19:00',
            location: '书房',
            sceneFocus: Object.freeze({ situation: '整理旧信', participants: Object.freeze(['Alice', 'User']) }),
        }),
        protagonist: Object.freeze({ identity: '访客', outfit: '大衣' }),
        items: Object.freeze([Object.freeze({ id: 'item:key', name: '铜钥匙', qty: 1, carried: true })]),
        plans: Object.freeze([
            Object.freeze({ id: 'plan:1', kind: 'plan', content: '明天去车站', status: 'open', targetTime: '明天上午' }),
            Object.freeze({ id: 'plan:2', kind: 'plan', content: '已完成的旧事', status: 'resolved', outcome: 'done' }),
        ]),
        npcs: Object.freeze([
            Object.freeze({ id: 'npc:alice', name: 'Alice', relation: '好友', affinityInner: null, affinityOuter: null, affinityNote: '心情不错' }),
        ]),
        lifeDetails: Object.freeze([
            Object.freeze({ id: 'd1', subject: 'user', text: '喝茶不加糖', tier: 'active', topics: ['饮食'], anchors: ['private_anchor_tea'] }),
            Object.freeze({ id: 'd2', subject: 'user', text: '已沉降档案', tier: 'archive', topics: ['旧'], anchors: ['old'] }),
        ]),
    });

    const historyTemplate = Object.freeze({
        apiVersion: 1,
        pluginVersion: '1.2.0',
        revision: 7,
        chat: Object.freeze({ id: 'chat_alpha', characterName: 'Alice', groupId: null, length: 10 }),
        mode: 'injection',
        coverage: Object.freeze({ complete: true, missingAiFloors: Object.freeze([]) }),
        text: '12/10 两人初次见面。',
        relativeText: '昨天 两人初次见面。',
        nodes: Object.freeze([Object.freeze({ id: 'n1', kind: 'leaf', level: 0, text: '两人初次见面。' })]),
    });

    globalThis.STBaiBaiBook = Object.freeze({
        apiVersion: 1,
        pluginVersion: '1.2.0',
        getSnapshot: () => snapshotTemplate,
        getInjectedHistory: () => historyTemplate,
    });

    assert.ok(getBaiBaiApi());

    // Empty expectedChatId MUST NOT match
    const emptyExpected = readBaiBaiOfflineContext('');
    assert.equal(emptyExpected.available, true);
    assert.equal(emptyExpected.chatMatched, false);
    assert.equal(emptyExpected.reason, 'missing_expected_chat_id');
    assert.equal(emptyExpected.snapshot, null);
    assert.equal(emptyExpected.formattedContext, '');

    // Mismatched chatId MUST NOT match
    const mismatch = readBaiBaiOfflineContext('chat_beta');
    assert.equal(mismatch.available, true);
    assert.equal(mismatch.chatMatched, false);
    assert.equal(mismatch.reason, 'chat_mismatch');
    assert.equal(mismatch.snapshot, null);

    // Matching nonempty chatId succeeds and formats API v1 fields cleanly
    const ok = readBaiBaiOfflineContext('chat_alpha');
    assert.equal(ok.available, true);
    assert.equal(ok.chatMatched, true);
    assert.equal(ok.stale, false);
    assert.equal(ok.partial, false);
    assert.equal(ok.revision, 7);
    assert.deepEqual(ok.coverage, { complete: true, missingAiFloors: [] });
    assert.equal(ok.historyNodesCount, 1);
    assert.ok(ok.formattedContext.includes('整理旧信'));
    assert.ok(ok.formattedContext.includes('明天去车站'));
    assert.ok(!ok.formattedContext.includes('已完成的旧事'));
    assert.ok(ok.formattedContext.includes('喝茶不加糖'));
    assert.ok(!ok.formattedContext.includes('已沉降档案'));
    assert.ok(!ok.formattedContext.includes('private_anchor_tea'));
    assert.ok(ok.formattedContext.includes('昨天 两人初次见面。'));

    resetGlobals();
});

test('baibaiBridge: degrades safely on missing, partial, throwing, or stale snapshots and histories', () => {
    resetGlobals();

    // 1. Plugin missing
    const unavail = readBaiBaiOfflineContext('chat_1');
    assert.equal(unavail.available, false);
    assert.equal(unavail.chatMatched, false);
    assert.equal(unavail.reason, 'unavailable');

    // 2. Empty snapshot.chat.id
    globalThis.STBaiBaiBook = {
        apiVersion: 1,
        pluginVersion: '1.2.0',
        getSnapshot: () => ({ apiVersion: 1, revision: 1, chat: { id: null }, coverage: { complete: true, missingAiFloors: [] } }),
    };
    const noSnapId = readBaiBaiOfflineContext('chat_1');
    assert.equal(noSnapId.chatMatched, false);
    assert.equal(noSnapId.reason, 'missing_snapshot_chat_id');

    // 3. Partial: getInjectedHistory throws, snapshot still usable but marked partial & incomplete
    globalThis.STBaiBaiBook = {
        apiVersion: 1,
        pluginVersion: '1.2.0',
        getSnapshot: () => ({
            apiVersion: 1,
            revision: 3,
            chat: { id: 'chat_1', length: 5 },
            coverage: { complete: true, missingAiFloors: [] },
            state: { time: '傍晚', location: '阳台' },
        }),
        getInjectedHistory: () => { throw new Error('history unavailable'); },
    };
    const partial = readBaiBaiOfflineContext('chat_1');
    assert.equal(partial.chatMatched, true);
    assert.equal(partial.partial, true);
    assert.equal(partial.coverage.complete, false);
    assert.equal(partial.historyText, '');
    assert.ok(partial.formattedContext.includes('阳台'));

    // 4. Stale history revision mismatch discards history and marks stale
    globalThis.STBaiBaiBook = {
        apiVersion: 1,
        pluginVersion: '1.2.0',
        getSnapshot: () => ({
            apiVersion: 1,
            revision: 5,
            chat: { id: 'chat_1', length: 6 },
            coverage: { complete: true, missingAiFloors: [] },
            state: { time: '夜里', location: '客厅' },
        }),
        getInjectedHistory: () => ({
            apiVersion: 1,
            revision: 4, // stale revision!
            chat: { id: 'chat_1', length: 5 },
            relativeText: 'stale history text',
            nodes: [{ id: 'old' }],
        }),
    };
    const staleHist = readBaiBaiOfflineContext('chat_1');
    assert.equal(staleHist.chatMatched, true);
    assert.equal(staleHist.stale, true);
    assert.equal(staleHist.coverage.complete, false);
    assert.equal(staleHist.historyText, '');
    assert.equal(staleHist.historyNodesCount, 0);

    // 5. Stale snapshot ahead of ST chat length is rejected
    const aheadStale = readBaiBaiOfflineContext('chat_1', { expectedChatLength: 4 });
    assert.equal(aheadStale.chatMatched, false);
    assert.equal(aheadStale.stale, true);
    assert.equal(aheadStale.reason, 'stale_snapshot_length');

    // 6. formatBaiBaiContext tolerates null/partial input without throwing
    assert.equal(formatBaiBaiContext(null, ''), '');

    resetGlobals();
});

test('baibaiBridge: subscribeBaiBaiBook subscribes cleanly and avoids duplicate changed callbacks', () => {
    resetGlobals();

    const listeners = new Set();
    globalThis.STBaiBaiBook = {
        apiVersion: 1,
        getSnapshot: () => null,
        subscribe(fn) {
            listeners.add(fn);
            return () => listeners.delete(fn);
        },
    };

    const events = [];
    const unsub = subscribeBaiBaiBook(payload => events.push(payload.source));

    for (const fn of listeners) fn({ type: 'changed', revision: 2, chatId: 'chat_1' });
    if (typeof globalThis.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
        globalThis.dispatchEvent(new CustomEvent('st-baibai-book:changed', { detail: { revision: 2 } }));
    }

    assert.deepEqual(events, ['api']);

    unsub();
    assert.equal(listeners.size, 0);

    resetGlobals();
});
