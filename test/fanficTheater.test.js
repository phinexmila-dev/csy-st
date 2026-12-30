import test from 'node:test';
import assert from 'node:assert/strict';
import { parseHTML } from 'linkedom';

import {
  addAo3Comment,
  addAo3Work,
  addForumPost,
  addFoundChat,
  appendAo3Chapter,
  appendForumComments,
  appendFoundMessages,
  deleteFoundMessage,
  deletePreset,
  emptyPresetsState,
  emptyTheaterState,
  exportTheaterBundle,
  importTheaterBundle,
  loadTheaterPresets,
  loadTheaterState,
  saveTheaterPresets,
  saveTheaterState,
  toggleAo3Kudos,
  toggleForumLike,
  updateFoundMessage,
  upsertPreset,
} from '../src/fanficTheaterStore.js';
import {
  buildAo3WorkPrompts,
  buildChatCompletionsUrl,
  buildForumPostPrompts,
  buildFoundPhonePrompts,
  extractJsonPayload,
  resolveTheaterApiConfig,
} from '../src/fanficTheaterEngine.js';
import { scopeNames, scopedStorage } from '../src/originalStorage.js';
import { FanficTheaterUI } from '../src/fanficTheaterUI.js';

function makeMemoryStorage() {
  const map = new Map();
  return {
    get length() { return map.size; },
    key(i) { return [...map.keys()][i] ?? null; },
    getItem(k) { return map.has(k) ? map.get(k) : null; },
    setItem(k, v) { map.set(String(k), String(v)); },
    removeItem(k) { map.delete(String(k)); },
    clear() { map.clear(); },
  };
}

test('fanficTheaterStore isolates data by scopeKey and supports presets + backup roundtrip', () => {
  const storage = makeMemoryStorage();
  let sA = emptyTheaterState();
  sA = addForumPost(sA, {
    board: '吃瓜版',
    title: '凌晨三点楼下有人在吵架',
    posterType: 'netizen',
    posterName: '熬夜小王',
    content: '真离谱',
    comments: [{ author: '路人甲', content: '前排围观' }],
  }).state;
  sA = toggleForumLike(sA, sA.forum[0].id);
  sA = appendForumComments(sA, sA.forum[0].id, [
    { author: '阿岚', isChar: true, replyToAuthor: '路人甲', replyToSnippet: '前排围观', content: '别瞎猜' },
  ]).state;

  const wRes = addAo3Work(sA, {
    title: '雨夜来信',
    rating: 'M',
    relationshipType: 'CP',
    allowCharPairings: false,
    fandom: 'Test',
    tags: '雨夜, 暗恋, 重逢',
    summary: '重逢短篇',
    chapters: [{ title: '第一章', content: '那天下了很大的雨。' }],
    kudos: 12,
  });
  sA = wRes.state;
  sA = toggleAo3Kudos(sA, wRes.work.id);
  sA = appendAo3Chapter(sA, wRes.work.id, { title: '第二章', content: '天晴了。' }, [{ author: '读者1', content: '催更！' }]).state;
  sA = addAo3Comment(sA, wRes.work.id, { author: '我', content: '太好看了' }).state;

  const cRes = addFoundChat(sA, {
    title: '深夜外卖',
    userName: '我',
    charName: '阿岚',
    otherName: '室友',
    messages: [
      { senderRole: 'char', senderName: '阿岚', type: 'redpacket', amount: '88.00', note: '去买奶茶' },
    ],
  });
  sA = cRes.state;
  sA = appendFoundMessages(sA, cRes.chat.id, [
    { senderRole: 'user', senderName: '我', type: 'text', content: '收到啦' },
  ]).state;
  const msgId = sA.foundPhone[0].messages[0].id;
  sA = updateFoundMessage(sA, cRes.chat.id, msgId, { amount: '131.40', note: '加个小蛋糕' });
  assert.equal(sA.foundPhone[0].messages[0].amount, '131.40');
  sA = deleteFoundMessage(sA, cRes.chat.id, sA.foundPhone[0].messages[1].id);
  assert.equal(sA.foundPhone[0].messages.length, 1);

  saveTheaterState('char:A', sA, storage);
  assert.equal(loadTheaterState('char:B', storage).forum.length, 0);
  const loadedA = loadTheaterState('char:A', storage);
  assert.equal(loadedA.forum[0].comments[1].replyToAuthor, '路人甲');
  assert.equal(loadedA.ao3[0].kudos, 13);
  assert.equal(loadedA.ao3[0].chapters.length, 2);
  assert.equal(loadedA.ao3[0].comments.length, 2);

  let presets = emptyPresetsState();
  presets = upsertPreset(presets, 'style', { name: '冷调电影感', text: '短句克制，注重光影' }).presets;
  saveTheaterPresets(presets, storage);
  assert.equal(loadTheaterPresets(storage).style.length, 1);
  presets = deletePreset(presets, 'style', presets.style[0].id);
  assert.equal(presets.style.length, 0);

  const bundle = exportTheaterBundle(loadedA, loadTheaterPresets(storage), 'char:A');
  const imported = importTheaterBundle(bundle);
  assert.deepEqual(imported.counts, { forum: 1, ao3: 1, foundPhone: 1 });
  assert.equal(imported.presets.style[0].name, '冷调电影感');
});

test('fanficTheaterEngine parses JSON through thinking tags and enforces prompt rules', () => {
  const raw = `<think>先构思一下剧情</think>\n\`\`\`json\n{"title":"测试帖","content":"正文","comments":[]}\n\`\`\``;
  const parsed = extractJsonPayload(raw);
  assert.equal(parsed.title, '测试帖');
  assert.equal(buildChatCompletionsUrl('https://example.com'), 'https://example.com/v1/chat/completions');
  assert.equal(buildChatCompletionsUrl('https://example.com/v1/'), 'https://example.com/v1/chat/completions');

  const forum = buildForumPostPrompts({ posterType: 'netizen', charNames: ['阿岚'], userName: '小鱼', premise: '雨夜伞下' });
  assert.match(forum.userPrompt, /网友发送/);
  assert.match(forum.systemPrompt, /replyToAuthor/);

  const ao3Locked = buildAo3WorkPrompts({ rating: 'T', relationshipType: 'CP', allowCharPairings: false, characters: ['甲', '乙'], userName: '小鱼' });
  assert.match(ao3Locked.userPrompt, /禁止角色之间互相配对/);

  const ao3Open = buildAo3WorkPrompts({ rating: 'E', relationshipType: 'CB', allowCharPairings: true, characters: ['甲', '乙'], userName: '小鱼' });
  assert.match(ao3Open.userPrompt, /允许角色之间互配/);

  const found = buildFoundPhonePrompts({ userName: '小鱼', charName: '阿岚', premise: '加班夜聊' });
  assert.match(found.systemPrompt, /不要强行写成/);
  assert.match(found.systemPrompt, /redpacket/);
  assert.match(found.systemPrompt, /transfer/);
});

test('resolveTheaterApiConfig reads sub and main API configs from scoped storage', async () => {
  const storage = makeMemoryStorage();
  const names = await scopeNames('acct1', 'scope1');
  const scoped = scopedStorage(storage, names, true).facade;
  scoped.setItem('os_main_chat_provider_config', JSON.stringify({ baseUrl: 'https://main.example/v1', apiKey: 'mkey', model: 'main-m' }));
  scoped.setItem('os_sub_api_config', JSON.stringify({ baseUrl: 'https://sub.example/v1', apiKey: 'skey', model: 'sub-m' }));

  const autoCfg = await resolveTheaterApiConfig({ account: 'acct1', scopeKey: 'scope1', storage, preference: 'auto' });
  assert.equal(autoCfg.role, 'sub');
  assert.equal(autoCfg.model, 'sub-m');

  const mainCfg = await resolveTheaterApiConfig({ account: 'acct1', scopeKey: 'scope1', storage, preference: 'main' });
  assert.equal(mainCfg.role, 'main');
  assert.equal(mainCfg.model, 'main-m');
});

test('FanficTheaterUI renders tabs and supports inline editing of found-phone bubbles', async () => {
  const { window } = parseHTML('<!doctype html><html><body></body></html>');
  const prevWindow = globalThis.window;
  const prevDocument = globalThis.document;
  globalThis.window = window;
  globalThis.document = window.document;
  try {
    const storage = makeMemoryStorage();
    let state = emptyTheaterState();
    state = addFoundChat(state, {
      title: '测试聊天体',
      userName: '我',
      charName: '阿岚',
      messages: [{ senderRole: 'char', senderName: '阿岚', type: 'text', content: '你睡了吗' }],
    }).state;
    saveTheaterState('scope-ui', state, storage);

    const ui = new FanficTheaterUI({ account: 'a', getScopeKey: () => 'scope-ui', storage });
    await ui.open('foundPhone');
    assert.ok(window.document.getElementById('csy-fanfic-theater'));

    const card = window.document.querySelector('.ft-card');
    assert.ok(card);
    card.click();

    const bubble = window.document.querySelector('.ft-bubble');
    assert.ok(bubble);
    assert.match(bubble.textContent, /你睡了吗/);

    bubble.click();
    assert.ok(window.document.querySelector('.ft-inline-editor'));
    const ta = window.document.querySelector('.ft-inline-editor textarea');
    ta.value = '还没睡呢，在想你';
    ta.dispatchEvent(new window.Event('input'));
    const saveBtn = [...window.document.querySelectorAll('.ft-inline-editor button')].find(b => b.textContent === '保存修改');
    saveBtn.click();

    assert.match(window.document.querySelector('.ft-bubble').textContent, /还没睡呢，在想你/);
    assert.equal(loadTheaterState('scope-ui', storage).foundPhone[0].messages[0].content, '还没睡呢，在想你');
    ui.close();
    assert.equal(window.document.getElementById('csy-fanfic-theater'), null);
  } finally {
    globalThis.window = prevWindow;
    globalThis.document = prevDocument;
  }
});
