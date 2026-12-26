import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import {
    getMyriadKnotsApi,
    formatMyriadKnotsContext,
    readMyriadKnotsOfflineContext,
} from '../src/myriadKnotsBridge.js';
import { trimBaiBaiHistoryText } from '../src/baibaiBridge.js';

afterEach(() => {
    delete globalThis.qqj_v3_public_bridge_v1;
});

test('myriadKnotsBridge: returns unavailable when bridge is missing', () => {
    assert.equal(getMyriadKnotsApi(), null);
    const res = readMyriadKnotsOfflineContext('chat_alpha');
    assert.equal(res.available, false);
    assert.equal(res.chatMatched, false);
    assert.equal(res.hasSummary, false);
    assert.equal(res.reason, 'unavailable');
    assert.equal(res.formattedContext, '');
});

test('myriadKnotsBridge: handles disabled, not-ready, and throwing status cleanly', () => {
    globalThis.qqj_v3_public_bridge_v1 = {
        getStatus: () => ({ status: 'disabled' }),
    };
    const disabled = readMyriadKnotsOfflineContext('chat_alpha');
    assert.equal(disabled.available, true);
    assert.equal(disabled.status, 'disabled');
    assert.equal(disabled.reason, 'disabled');

    globalThis.qqj_v3_public_bridge_v1 = {
        getStatus: () => ({ status: 'not-ready' }),
    };
    const notReady = readMyriadKnotsOfflineContext('chat_alpha');
    assert.equal(notReady.available, true);
    assert.equal(notReady.status, 'not-ready');
    assert.equal(notReady.reason, 'not_ready');

    globalThis.qqj_v3_public_bridge_v1 = {
        getStatus: () => { throw new Error('boom'); },
    };
    const errored = readMyriadKnotsOfflineContext('chat_alpha');
    assert.equal(errored.available, true);
    assert.equal(errored.status, 'error');
    assert.equal(errored.reason, 'status_error');
});

test('myriadKnotsBridge: enforces strict nonempty hostChatId matching', () => {
    globalThis.qqj_v3_public_bridge_v1 = Object.freeze({
        getStatus: () => ({
            status: 'ready',
            identity: { hostChatId: 'chat_alpha', qqjChatId: 'uuid-1' },
        }),
        getPromptSnapshot: () => ({
            status: 'ready',
            identity: { hostChatId: 'chat_alpha', qqjChatId: 'uuid-1' },
            prequel: { text: '开篇前情' },
            recall: { text: '本轮召回旧事' },
        }),
    });

    const missingExpected = readMyriadKnotsOfflineContext('');
    assert.equal(missingExpected.chatMatched, false);
    assert.equal(missingExpected.reason, 'missing_expected_chat_id');
    assert.equal(missingExpected.formattedContext, '');

    const mismatch = readMyriadKnotsOfflineContext('chat_beta');
    assert.equal(mismatch.chatMatched, false);
    assert.equal(mismatch.reason, 'chat_mismatch');
    assert.equal(mismatch.formattedContext, '');

    const matched = readMyriadKnotsOfflineContext('chat_alpha');
    assert.equal(matched.available, true);
    assert.equal(matched.chatMatched, true);
    assert.equal(matched.hasSummary, true);
    assert.equal(matched.qqjChatId, 'uuid-1');
    assert.match(matched.formattedContext, /【前情】\n开篇前情/);
    assert.match(matched.formattedContext, /【本轮相关召回】\n本轮召回旧事/);
});

test('myriadKnotsBridge: merges prompt snapshot with memory floors, CSE, and people profiles', () => {
    const mockSnapshot = {
        status: 'ready',
        identity: { hostChatId: 'chat_1', qqjChatId: 'uuid-xyz' },
        memory: {
            status: 'ready',
            floors: [
                { messageIndex: 2, assistantSeq: 1, summary: '两人在雨夜的书店初遇。' },
                { messageIndex: 5, assistantSeq: 2, summary: '他们交换了旧怀表并约定周末再见。' },
            ],
        },
        cse: {
            ready: true,
            currentSubjects: [
                {
                    displayName: '林晚',
                    core: [{ text: '谨慎克制' }],
                    adaptive: [{ text: '对主角产生信任' }],
                    situational: [{ text: '正等待周末见面' }],
                },
            ],
        },
        people: {
            status: 'ready',
            items: [
                {
                    entityId: 'e1',
                    displayName: '林晚',
                    aliases: ['晚晚'],
                    selected: true,
                    profiled: true,
                    profile: {
                        occupation: '古籍修复师',
                        personality: '安静细腻',
                        expression: '轻声慢语',
                    },
                },
            ],
        },
    };

    globalThis.qqj_v3_public_bridge_v1 = Object.freeze({
        getStatus: () => ({
            status: 'ready',
            identity: { hostChatId: 'chat_1', qqjChatId: 'uuid-xyz' },
        }),
        getPromptSnapshot: () => ({
            status: 'ready',
            identity: { hostChatId: 'chat_1', qqjChatId: 'uuid-xyz' },
            prequel: { text: '' },
            recall: { text: '旧怀表里刻着星辰图案。' },
        }),
        getSnapshot: () => mockSnapshot,
    });

    const res = readMyriadKnotsOfflineContext('chat_1');
    assert.equal(res.available, true);
    assert.equal(res.chatMatched, true);
    assert.equal(res.hasSummary, true);
    assert.equal(res.floorCount, 2);
    assert.equal(res.cseCount, 1);
    assert.equal(res.peopleCount, 1);
    assert.equal(res.coverage.complete, true);
    assert.match(res.formattedContext, /【本轮相关召回】/);
    assert.match(res.formattedContext, /\[第2楼\] 两人在雨夜的书店初遇。/);
    assert.match(res.formattedContext, /\[第5楼\] 他们交换了旧怀表并约定周末再见。/);
    assert.match(res.formattedContext, /【人物当前状态（双丝网）】/);
    assert.match(res.formattedContext, /【相关人物档案（千人）】/);
    assert.match(res.formattedContext, /古籍修复师/);
});

test('myriadKnotsBridge: degrades safely when prompt snapshot or snapshot throws', () => {
    globalThis.qqj_v3_public_bridge_v1 = {
        getStatus: () => ({
            status: 'ready',
            identity: { hostChatId: 'chat_1', qqjChatId: 'uuid-err' },
        }),
        getPromptSnapshot: () => { throw new Error('prompt failed'); },
        getSnapshot: () => ({
            status: 'ready',
            identity: { hostChatId: 'chat_1', qqjChatId: 'uuid-err' },
            memory: {
                status: 'ready',
                floors: [{ messageIndex: 1, assistantSeq: 1, summary: '备用摘要依然可用' }],
            },
        }),
    };

    const partial = readMyriadKnotsOfflineContext('chat_1');
    assert.equal(partial.available, true);
    assert.equal(partial.chatMatched, true);
    assert.equal(partial.hasSummary, true);
    assert.equal(partial.partial, true);
    assert.equal(partial.coverage.complete, false);
    assert.match(partial.formattedContext, /备用摘要依然可用/);

    globalThis.qqj_v3_public_bridge_v1 = {
        getStatus: () => ({
            status: 'ready',
            identity: { hostChatId: 'chat_1', qqjChatId: 'uuid-err' },
        }),
        getPromptSnapshot: () => { throw new Error('prompt failed'); },
        getSnapshot: () => { throw new Error('snap failed'); },
    };

    const bothFailed = readMyriadKnotsOfflineContext('chat_1');
    assert.equal(bothFailed.available, true);
    assert.equal(bothFailed.hasSummary, false);
    assert.equal(bothFailed.reason, 'snapshot_error');
});

test('formatMyriadKnotsContext: respects maxFloors and maxTotalChars', () => {
    const floors = Array.from({ length: 10 }, (_, i) => ({
        messageIndex: i + 1,
        assistantSeq: i + 1,
        summary: `第${i + 1}楼事件内容`,
    }));
    const res = formatMyriadKnotsContext({
        snapshot: { memory: { floors } },
        maxFloors: 3,
        maxTotalChars: 40,
    });
    assert.equal(res.floorCount, 3);
    assert.ok(res.formattedContext.length <= 41);
    assert.doesNotMatch(res.formattedContext, /第1楼事件内容/);

    const zero = formatMyriadKnotsContext({
        snapshot: { memory: { floors } },
        maxFloors: 0,
    });
    assert.equal(zero.floorCount, 0);
    assert.equal(zero.formattedContext, '');
});

test('trimBaiBaiHistoryText: respects custom summary floor limit', () => {
    const text = ['第一段', '第二段', '第三段', '第四段'].join('\n\n');
    assert.equal(trimBaiBaiHistoryText(text, 2), '第三段\n\n第四段');
    assert.equal(trimBaiBaiHistoryText(text, 0), '');
    assert.equal(trimBaiBaiHistoryText(text, null), text);
    assert.equal(
        trimBaiBaiHistoryText('ignored', 2, [{ summary: '节点1' }, { summary: '节点2' }, { summary: '节点3' }]),
        '节点2\n\n节点3',
    );
});
