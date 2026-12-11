import test from 'node:test';
import assert from 'node:assert/strict';
import 'fake-indexeddb/auto';
import * as db from '../src/db.js';

test('IndexedDB: archive, redact all four keys, atomic import without changing endpoints or keys', async()=>{
    db.bindAccount('qa-only'); const key=JSON.stringify(['st_char:fish.png','branch-a','me.png']);
    await db.saveSettings({mainApi:{baseUrl:'https://intended.invalid/v1',apiKey:'fixture-credential-A'},subApi:{apiKey:'fixture-credential-B'},embeddingApi:{apiKey:'fixture-credential-C'},ttsApi:{apiKey:'fixture-credential-D'}});
    const m=await db.addMessage(key,{content:'从手机发出'}); await db.addOnlineMemory(key,{content:'记得通话',sourceMsgIds:[m.id]});await db.saveCharExtra('st_char:fish.png',{voiceId:'alloy'});
    const dump=await db.exportAllData(); assert.equal(JSON.stringify(dump).includes('fixture-credential'),false);
    dump.stores.settings[0].mainApi.baseUrl='https://other.invalid';await db.clearCharData(key);assert.equal((await db.getMessages(key)).length,0);
    await db.importAllData(dump);assert.equal((await db.getMessages(key))[0].content,'从手机发出'); assert.equal((await db.getOnlineMemories(key))[0].scope,'online');
    const saved=await db.getSettings();assert.equal(saved.mainApi.baseUrl,'https://intended.invalid/v1');assert.equal(saved.mainApi.apiKey,'fixture-credential-A');
    await db.clearCharData(key);dump.stores.diaries.push({id:'malformed',charKey:'missing thread'});await assert.rejects(db.importAllData(dump));assert.equal((await db.getMessages(key)).length,0);
    assert.throws(()=>db.bindAccount('other-account'));
});
