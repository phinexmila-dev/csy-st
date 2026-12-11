import test, {beforeEach,afterEach} from 'node:test';
import assert from 'node:assert/strict';
import * as db from '../src/db.js';
import {PhoneController,makeScope} from '../src/phoneController.js';
import {host,selectChat,config,completion,mockProvider} from './fixtures.js';
let ctx, calls, c;
beforeEach(async () => { db.resetMemoryFallbackForTest(); ctx=host(); calls=[]; await db.saveSettings(config); c=new PhoneController({fetchImpl:mockProvider(calls)}); await c.refreshAll(); });
afterEach(() => { c.destroy(); delete globalThis.SillyTavern; delete globalThis.STBaiBaiBook; });

test('online reply reads selected floor and matching book once; no offline strings persist in any online store',async()=>{
    await c.sendUserMessage('周六有空吗？'); await c.triggerCharReply(); const req=calls[0];
    assert.equal(calls.length,1); assert.equal(req.url,'https://main.invalid/v1/chat/completions');
    const sys=req.body.messages[0].content; for(const text of ['CURRENT-FLOOR-umbrella','OFFLINE-book-shop','WORLD-bread','陶艺师']) assert.ok(sys.includes(text),text);
    assert.ok(!sys.includes('OTHER-SWIPE')); assert.equal(ctx.chat.length,1);
    await c.archiveOnlineMemory(); const summary=calls.at(-1); assert.match(summary.url,/sub\.invalid/);
    assert.match(JSON.stringify(summary.body),/周六有空/); assert.doesNotMatch(JSON.stringify(summary.body),/OFFLINE-|CURRENT-FLOOR|WORLD-bread|陶艺师/);
    assert.doesNotMatch(JSON.stringify((await db.exportAllData()).stores),/OFFLINE-|CURRENT-FLOOR|WORLD-bread/);
    assert.equal(c.state.onlineMemories.length,1); assert.equal(c.state.onlineMemories[0].sourceMsgIds.length,2);
    await assert.rejects(c.archiveOnlineMemory(),/没有尚待归档/);
});

test('same character in two branches has separate chat, apps, memories, and clear operation',async()=>{
    await c.sendUserMessage('A-ONLY'); await c.generateMoment(); await c.archiveOnlineMemory(); const a=c.state.scopeKey;
    selectChat(ctx,'B'); await c.refreshAll(); const b=c.state.scopeKey; assert.notEqual(a,b);
    for (const store of ['messages','moments','onlineMemories']) assert.equal(c.state[store].length,0,store);
    await c.sendUserMessage('B-ONLY'); await db.clearCharData(b); selectChat(ctx,'A'); await c.refreshAll();
    assert.deepEqual(c.state.messages.map(x=>x.content),['A-ONLY']); assert.equal(c.state.moments.length,1); assert.equal(c.state.onlineMemories.length,1);
});

test('a delayed reply from A is discarded after switching to B, including when the origin is revisited',async()=>{
    const a=c.state.scopeKey; await c.sendUserMessage('A-ONLY'); const started=Promise.withResolvers(), reply=Promise.withResolvers();
    c.fetchImpl=async()=>{started.resolve(); return reply.promise;}; const pending=c.triggerCharReply(); const rejected=assert.rejects(pending,/切换/);
    await started.promise; selectChat(ctx,'B'); c.observeHost(); const b=c.state.scopeKey;
    selectChat(ctx,'A'); c.observeHost(); reply.resolve(completion('obsolete')); await rejected;
    assert.equal((await db.getMessages(a)).length,1); assert.equal((await db.getMessages(b)).length,0);
});

test('swipe edited mid-generation discards obsolete result',async()=>{
    const started=Promise.withResolvers(), reply=Promise.withResolvers(); c.fetchImpl=async()=>{started.resolve(); return reply.promise;};
    const pending=c.triggerCharReply(); const rejected=assert.rejects(pending,/切换/); await started.promise;
    ctx.chat[0].swipe_id=0; ctx.chat[0].mes='OTHER-SWIPE'; reply.resolve(completion('obsolete')); await rejected; assert.equal(c.state.messages.length,0);
});

test('no active chat cannot generate or save; Persona is part of the local scope',async()=>{
    const ch=c.state.charState; assert.notEqual(makeScope(ch,{personaKey:'x'}),makeScope(ch,{personaKey:'y'}));
    selectChat(ctx,''); ctx.characterId=undefined; await c.refreshAll(); assert.equal(c.state.scopeKey,'');
    await assert.rejects(c.sendUserMessage('no scope')); await assert.rejects(c.triggerCharReply()); assert.equal(calls.length,0);
});

test('group speaker choice uses selected character card and persists per-speaker label',async()=>{
    ctx.characters.push({ name:'小鱼',avatar:'fish.png',data:{description:'FISH-CARD'} }); ctx.groupId='5';ctx.groups=[{id:'5',members:['su.png','fish.png'],name:'烘焙群',chat_id:'group-A'}];ctx.chatId='group-A';
    await c.refreshAll();await c.sendUserMessage('谁会做甜点？');await c.triggerCharReply('fish.png');const sys=calls[0].body.messages[0].content;
    assert.match(sys,/小鱼/);assert.match(sys,/FISH-CARD/);assert.match(sys,/只代表/);assert.equal(c.state.messages.at(-1).meta.speakerName,'小鱼');
});

test('social apps use the requested primary/secondary providers; TTS only sends selected reply',async()=>{
    await db.saveSettings({ttsApi:{enabled:true,model:'tts-1',voice:'alloy',baseUrl:'https://speech.invalid/v1'}});
    await c.sendUserMessage('你好');await c.triggerCharReply(); const id=c.state.messages.at(-1).id;
    await c.generateMoment();await c.commentOnMoment(c.state.moments[0].id,'喜欢');await c.generateNewspaperOrDream(); await c.generateNewspaperOrDream('dream');await c.generatePhoneCheck();await c.submitDiary('今天阳光好'); const sound=await c.speakMessage(id);
    assert.equal(c.state.diaries.length,1);assert.equal(c.state.moments[0].comments.length,2);assert.equal(c.state.newspapers.length,2);assert.equal(c.state.phoneChecks.length,1);assert.ok(sound.size>0);
    assert.deepEqual(calls.map(x=>new URL(x.url).hostname),['main.invalid','sub.invalid','sub.invalid','sub.invalid','sub.invalid','sub.invalid','main.invalid','speech.invalid']);
    assert.equal(calls.at(-1).body.input,'周六给你打电话。');assert.doesNotMatch(JSON.stringify(calls.at(-1).body),/OFFLINE|日记/);
});

test('turning off all offline sources makes phone-only reply with zero host/book reads',async()=>{
    let reads=0;ctx.loadWorldInfo=()=>{reads++;throw Error('disabled')};globalThis.STBaiBaiBook.getSnapshot=()=>{reads++;throw Error('disabled')};
    await db.saveSettings({sync:{includeStWorldInfo:false,includeBaiBaiBook:false,includeStRecentFloors:false}});await c.triggerCharReply();
    assert.equal(reads,0);assert.doesNotMatch(JSON.stringify(calls[0].body),/OFFLINE-|CURRENT-FLOOR|WORLD-bread/);
});

test('same-named file from another character or group cannot contribute a BaiBai snapshot',async()=>{
    const book=globalThis.STBaiBaiBook, snapshot=book.getSnapshot;
    for (const patch of [{characterName:'另一个角色'}, {groupId:'foreign-group'}]) {
        book.getSnapshot=()=>{const s=snapshot();return {...s,chat:{...s.chat,...patch},state:{location:'FOREIGN-SNAPSHOT'}};};
        await c.triggerCharReply();assert.doesNotMatch(JSON.stringify(calls.at(-1).body),/FOREIGN-SNAPSHOT|OFFLINE-history/);
        assert.equal(c.state.baibai.chatMatched,false);
    }
});

test('an unlabelled history or history belonging to another character is ignored, but the verified snapshot remains',async()=>{
    for(const identity of [{}, {id:'A',characterName:'not-this-character',groupId:null}]) {
        globalThis.STBaiBaiBook.getInjectedHistory=()=>({chat:identity,text:'FOREIGN-HISTORY'});
        await c.triggerCharReply();const body=JSON.stringify(calls.at(-1).body);
        assert.doesNotMatch(body,/FOREIGN-HISTORY/);assert.match(body,/OFFLINE-book-shop/);assert.equal(c.state.baibai.coverage.complete,false);
    }
});

test('temporarily empty authoritative host selection must not resurrect cached chat IDs',async()=>{
    ctx.getCurrentChatId=()=>'';await c.refreshAll();assert.equal(c.state.scopeKey,'');
    await assert.rejects(c.sendUserMessage('not allowed'));assert.equal(calls.length,0);
});

test('when BaiBaiBook is not enabled, falls back to current ST floors with hidden and Regex-trimmed parts excluded',async()=>{
    delete globalThis.STBaiBaiBook;
    ctx.chat = [
        { name: '苏宁', is_user: false, is_system: true, mes: 'HIDDEN-SYSTEM-FLOOR' },
        { name: '苏宁', is_user: false, mes: '<thinking>REGEX-STRIPPED-THOUGHT</thinking>Visible bakery talk.' },
        { name: '苏宁', is_user: false, mes: '<thinking>ONLY-STRIPPED-CONTENT</thinking>' },
    ];
    ctx.getRegexedString = (text, placement, opts) => {
        assert.equal(opts.isPrompt, true);
        return text.replace(/<thinking>[\s\S]*?<\/thinking>/g, '').trim();
    };
    await db.saveSettings({ sync: { offlineSource: 'baibai', includeBaiBaiBook: true, includeStRecentFloors: false, applyStRegex: true } });
    await c.refreshAll();
    assert.equal(c.state.effectiveOfflineMode, 'st_native_fallback');
    assert.equal(c.state.recentStFloors.length, 1);
    assert.equal(c.state.recentStFloors[0].text, 'Visible bakery talk.');
    await c.triggerCharReply();
    const sys = calls.at(-1).body.messages[0].content;
    assert.ok(sys.includes('Visible bakery talk.'));
    assert.ok(!sys.includes('HIDDEN-SYSTEM-FLOOR'));
    assert.ok(!sys.includes('REGEX-STRIPPED-THOUGHT'));
    assert.ok(!sys.includes('ONLY-STRIPPED-CONTENT'));
});

test('selecting st_native offlineSource skips BaiBaiBook and sends Regex-filtered ST floors',async()=>{
    let bbsReads = 0;
    globalThis.STBaiBaiBook.getSnapshot = () => { bbsReads++; throw Error('must not read BaiBaiBook in st_native mode'); };
    ctx.chat = [
        { name: '苏宁', is_user: false, mes: '[status]CUT-BY-REGEX[/status]下午在店里烤面包。' },
    ];
    ctx.getRegexedString = text => text.replace(/\[status\][\s\S]*?\[\/status\]/g, '').trim();
    await db.saveSettings({ sync: { offlineSource: 'st_native', includeBaiBaiBook: true, includeStRecentFloors: true, applyStRegex: true } });
    await c.refreshAll();
    assert.equal(bbsReads, 0);
    assert.equal(c.state.effectiveOfflineMode, 'st_native');
    await c.triggerCharReply();
    const sys = calls.at(-1).body.messages[0].content;
    assert.ok(sys.includes('下午在店里烤面包。'));
    assert.ok(!sys.includes('CUT-BY-REGEX'));
    assert.ok(!sys.includes('OFFLINE-book-shop'));
});

test('simulator / multi-character card: custom contacts isolate chats & lock roleplay identity away from card name',async()=>{
    ctx.characters[0].name = '校园恋爱模拟器';
    ctx.name2 = '校园恋爱模拟器';
    await c.refreshAll();
    assert.equal(c.state.displayName, '校园恋爱模拟器');

    const a = await c.addContact({ name: '角色A', persona: '青梅竹马，刚在一起' });
    assert.equal(c.state.displayName, '角色A');
    await c.sendUserMessage('今晚一起吃饭吗？');
    await c.triggerCharReply();
    const sysA = calls.at(-1).body.messages[0].content;
    assert.ok(sysA.includes('当前扮演的唯一身份：角色A'));
    assert.ok(sysA.includes('不是酒馆卡片名「校园恋爱模拟器」'));
    assert.ok(sysA.includes('青梅竹马'));
    assert.equal(c.state.messages.length, 2);

    const b = await c.addContact({ name: '角色B', persona: '高冷学长' });
    assert.equal(c.state.displayName, '角色B');
    assert.equal(c.state.messages.length, 0);
    await c.sendUserMessage('学长早安');
    await c.selectContact(a.id);
    assert.equal(c.state.messages.length, 2);
    assert.equal(c.state.messages[0].content, '今晚一起吃饭吗？');

    await c.setHostContactHidden(true);
    assert.equal(c.state.hostContactHidden, true);

    // Phone-local group chat inside a single simulator card
    const grp = await c.addContact({ name: '社团小群', kind: 'group', members: [a.id, b.id] });
    assert.equal(c.state.displayName, '社团小群');
    await c.sendUserMessage('周末去哪玩？');
    await c.triggerCharReply(b.id);
    const sysGrp = calls.at(-1).body.messages[0].content;
    assert.ok(sysGrp.includes('社团小群'));
    assert.ok(sysGrp.includes('只代表「角色B」发言'));
    assert.equal(c.state.messages.at(-1).meta.speakerName, '角色B');
});

test('simulator card: import NPCs from BaiBaiBook and scan characters from card/floors via sub API',async()=>{
    globalThis.STBaiBaiBook.getSnapshot = () => ({
        chat: { id: ctx.chatId, groupId: ctx.groupId, characterName: ctx.name2, length: ctx.chat.length },
        revision: 2,
        state: { location: '教室' },
        coverage: { complete: true, missingAiFloors: [] },
        npcs: [{ id: 'npc:1', name: '沈清', relation: '同桌', affinityNote: '好感很高' }],
    });
    const imported = await c.importContactsFromBaiBai();
    assert.equal(imported.length, 1);
    assert.equal(imported[0].name, '沈清');
    assert.match(imported[0].persona, /同桌/);

    const scanned = await c.scanContactsFromHost();
    assert.equal(scanned.length, 1);
    assert.equal(scanned[0].name, '林川');
    assert.match(calls.at(-1).url, /sub\.invalid/);
});
