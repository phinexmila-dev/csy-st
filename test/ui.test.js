import test from 'node:test';
import assert from 'node:assert/strict';
import { parseHTML } from 'linkedom';
import 'fake-indexeddb/auto';
import { bindAccount, getSettings } from '../src/db.js';
import { PhoneController } from '../src/phoneController.js';
import { PhoneUI } from '../src/phoneUI.js';
import { host, mockProvider, selectChat } from './fixtures.js';
async function until(fn) { for(let i=0;i<160;++i){if(fn()) return;await new Promise(r=>setTimeout(r,8));} assert.ok(fn(),'timed out waiting for UI state'); }

test('touch UI flow: install surface, save independent settings, chat, online archive, switch branches, unmount',async()=>{
    const { document, window }=parseHTML('<html><body><div id="extensionsMenu"></div></body></html>'); globalThis.document=document;globalThis.window=window;
    const ctx=host(),calls=[]; bindAccount('ui-test');const c=new PhoneController({fetchImpl:mockProvider(calls)}), ui=new PhoneUI(c);
    const $=s=>document.querySelector(s);const set=(id,value)=>{const el=$(id);assert.ok(el,id);el.value=value;el.dispatchEvent(new window.Event('input',{bubbles:true}));};
    try {
        ui.mount();await ui.open();assert.ok($('#csy-st-orb'));assert.equal(calls.length,0);$('[data-nav=settings]').click();
        for (const [i,v] of Object.entries({'main-url':'https://main.invalid/v1','main-model':'primary','sub-url':'https://sub.invalid/v1','sub-model':'secondary','main-temp':'0','sync-floor-cnt':'0','tts-url':'https://speech.invalid/v1','tts-model':'tts-1','tts-voice':'nova'})) set('#s-'+i,v);
        $('#s-beh-iv').checked=false;$('#s-sync-bbs').checked=true;$('#csy-set-save').click();await until(()=>c.state.settings.mainApi.model==='primary');
        const s=await getSettings();assert.equal(s.mainApi.temperature,0);assert.equal(s.sync.stRecentFloorsCount,0);assert.equal(s.ttsApi.voice,'nova');assert.equal(calls.length,0);
        $('[data-nav=chat]').click();set('#csy-chat-input','还有伞吗');$('#csy-btn-send').click();await until(()=>c.state.messages.length===1);$('#csy-btn-reply').click();await until(()=>c.state.messages.length===2 && !c.state.busy);assert.match($('#csy-chat-list').textContent,/周六/);
        assert.equal(new URL(calls[0].url).hostname,'main.invalid');$('#csy-btn-archive').click();await until(()=>c.state.onlineMemories.length===1&&!c.state.busy);assert.equal(new URL(calls[1].url).hostname,'sub.invalid');
        set('#csy-chat-input','A 的草稿');selectChat(ctx,'B');c.observeHost();await c.refreshAll();assert.equal($('#csy-chat-input').value,'');assert.doesNotMatch($('#csy-chat-list').textContent,/还有伞吗/);
        $('[data-nav=home]').click();for(const app of ['memory','moments','newspaper','checkphone','diary','sync']){const btn=$(`[data-open="${app}"]`);assert.ok(btn);btn.click();assert.ok($('.csy-header-title'));$('[data-nav=home]').click();}
    } finally { ui.destroy();c.destroy();delete globalThis.SillyTavern;delete globalThis.STBaiBaiBook;delete globalThis.window;delete globalThis.document; }
    assert.equal(document.querySelector('#csy-st-root'),null);assert.equal(document.querySelector('#csy-st-orb'),null);
});
