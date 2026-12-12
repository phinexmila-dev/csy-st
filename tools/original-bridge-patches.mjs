// Deterministic integration points in the pinned distribution. Do not change React markup, CSS classes, SVG paths or icon maps.
function once(text,from,to){if(text.split(from).length!==2)throw Error('Original hook changed: '+from.slice(0,85));return text.replace(from,()=>to);}
export function patchBridge(file,s){
 if(['assets/core-iDpDEyES.js','assets/OSContext-BD0bsZbn.js','assets/backendClient-C8rmHHw4.js'].includes(file)){
    // Do not redistribute upstream build-time cloud credentials in any of the three bundles.
    const prod=s.match(/VITE_CSYOS_BACKEND_TOKEN:`[^`]+`/g);if(!prod?.length)throw Error('Upstream cloud defaults changed');
    s=s.replace(/VITE_CSYOS_BACKEND_TOKEN:`[^`]+`/g,'VITE_CSYOS_BACKEND_TOKEN:``');
 }
 if(file==='assets/core-iDpDEyES.js'){
    s=once(s,'function Ce(){return xe().value}','function Ce(){return ``}');s=once(s,'function x(){return Se().value}','function x(){return ``}');
 }
 if(file==='assets/pushSubscription-BKV9_ja1.js'){
    s=once(s,'let a=e.status===`fulfilled`?e.value:[],o=t.status===`fulfilled`?t.value:[]','let a=e.status===`fulfilled`?e.value.filter(globalThis.__csyStVisible):[],o=t.status===`fulfilled`?t.value.filter(globalThis.__csyStVisible):[]');
    s=once(s,'if(!f.some(e=>e.id===n.id))await E.saveCharacter(n),f=[...f,n];','if(globalThis.__csyStVisible(n)&&!f.some(e=>e.id===n.id))await E.saveCharacter(n),f=[...f,n];');
    s=once(s,'r.find(e=>e.id===n.id)?n.id:r[0].id','((r.find(e=>e.id.startsWith(`st:`))||r.find(e=>e.id===n.id)||r[0])?.id||``)');
    s=once(s,'else{await E.saveCharacter(n),f=[n];','else if(globalThis.__csyStVisible(n)){await E.saveCharacter(n),f=[n];');
 }
 if(file==='assets/OSContext-BD0bsZbn.js'){
    s=once(s,'N(t.map(xX)),n&&oe(n);','N(t.map(xX)),n&&oe({...n,avatar:n.avatar||SX(n.name||`User`)});');
    s=once(s,'## Available character accounts\\n${sy(e.characters,e.char)}`,user:o','## Available character accounts\\n${sy(e.characters,e.char)}${globalThis.__csyStTag}`,user:o');
    // Ledger and local memory receive the original, online-only prompt. The marker expands only in the final approved network request.
    s=once(s,'messages:ia(At),toolRegistry:on','messages:ia(globalThis.__csyStMark(At)),toolRegistry:on');
    s=once(s,'i={messages:At,...Yt','i={messages:globalThis.__csyStMark(At),...Yt');
 }
 if(file==='assets/GroupChat-DDydbkp1.js')s=once(s,'let v=[{role:`system`,content:se},...ne.apiMessages.map(e=>({...e}))]','let v=globalThis.__csyStMark([{role:`system`,content:se},...ne.apiMessages.map(e=>({...e}))])');
 if(file==='assets/JournalApp-CzH1hMV9.js')s=once(s,'messages:[{role:`system`,content:e},{role:`user`,content:`Users Diary:', 'messages:[{role:`system`,content:e+globalThis.__csyStTag},{role:`user`,content:`Users Diary:');
 if(file==='assets/lucidDreamRuntime-CVyFNOju.js')s=once(s,'messages:[{role:`system`,content:me(e)},{role:`user`,content:pe(e)}]', 'messages:globalThis.__csyStMark([{role:`system`,content:me(e)},{role:`user`,content:pe(e)}])');
 if(file==='assets/CheckPhone-DYt4ODJ5.js')s=once(s,'return[{role:`system`,content:p},...g,{role:`user`,content:ee}]','return globalThis.__csyStMark([{role:`system`,content:p},...g,{role:`user`,content:ee}])');
 if(file==='assets/appBootstrap-IN6zlO-3.js')s=once(s,'history.pushState({sullyos:!0},``),e=!1}):e=!1','history.pushState({sullyos:!0},``),e=!1}):(e=!1,globalThis.__csyStExit())');
 return s;
}
