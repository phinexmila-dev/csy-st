// Limit the trusted embedded app's programmatic network to its assets and the model services
// configured in the PHONE. A root-relative model URL must never turn into a Tavern API call.
const cfgKeys=['os_main_chat_provider_config','os_api_config','os_sub_api_config','os_sub_api_pool','os_tts_config','os_stt_config','os_image_generation_config','os_image_generation_config_draft'];
const baseFields=new Set(['baseurl','base_url','apibase','apibaseurl','endpoint','endpointurl','apihost','apiurl']);
function bases(storage){const urls=new Set();const add=v=>{if(typeof v==='string'&&/^https?:\/\//i.test(v))urls.add(v);};function walk(obj){if(!obj||typeof obj!=='object')return;for(const [k,v] of Object.entries(obj)){if(baseFields.has(k.toLowerCase()))add(v);else if(typeof v==='object')walk(v);}}for(const k of cfgKeys){try{walk(JSON.parse(storage.getItem(k)));}catch{}}for(const k of ['embedding_base_url','sub_api_base_url'])add(storage.getItem(k));return urls;}
function fits(base,target){try{const u=new URL(base);if(!/^https?:$/.test(u.protocol)||u.origin!==target.origin||u.username||u.password||u.hash||u.search)return false;const path=u.pathname.replace(/\/(?:chat\/completions|responses|models|embeddings|audio\/speech)\/?$/i,'').replace(/\/+$/,'');return target.pathname===path||target.pathname.startsWith(path+'/');}catch{return false;}}
export function networkRule(raw,{href,method='GET',storage,draftBases=[],originalRoot}){
 const root=new URL(originalRoot), url=new URL(raw,href);const verb=method.toUpperCase();
 if(url.protocol==='blob:'||url.protocol==='data:')return verb==='GET'?'asset':false;
 if(!/^https?:$/.test(url.protocol)||url.username||url.password)return false;
 if(url.origin===root.origin){
    if(/^\/api(?:\/|$)/i.test(decodeURIComponent(url.pathname)))return false;
    if(['GET','HEAD'].includes(verb)&&(url.pathname.startsWith(root.pathname)||/^\/(?:characters\/|User(?:%20| )Avatars\/|thumbnail(?:\/|$)|user\/images\/)/i.test(url.pathname)))return 'asset';
 }
 const urls=bases(storage);if(verb==='GET'&&/\/models\/?$/i.test(url.pathname))for(const v of draftBases)urls.add(v);
 return [...urls].some(v=>fits(v,url))?'provider':false;
}
export function installNetwork(w,env){
 const native=w.fetch.bind(w);const rule=(url,method)=>{
    if(!env.alive())throw new DOMException('酒馆会话已切换','AbortError');
    const drafts=w.document.querySelectorAll('input:not([type="password"])');const draftBases=Array.from(drafts).filter(e=>/https?:\/\/|base.?url/i.test(e.placeholder||'')).map(e=>e.value);
    const kind=networkRule(url,{href:w.location.href,method,storage:w.localStorage,draftBases,originalRoot:new URL('../original/', import.meta.url)});
    if(!kind)throw new TypeError('此连接不是手机已保存的 API 或本地资源；不会转发到酒馆。请在手机的 API 设置保存完整服务地址。');return kind;
 };
 w.fetch=async (input,init)=>{
    let req=new w.Request(input,init);const kind=rule(req.url,req.method);
    // Only five explicit native generation hooks emit the one-frame marker. Backups, archiving,
    // embeddings, telemetry, TTS, and ordinary requests never acquire offline reference text.
    if(kind==='provider'&&req.method==='POST'&&/application\/json/i.test(req.headers.get('content-type')||'')&&env.tag){
      const text=await req.clone().text();const encoded=JSON.stringify(env.tag).slice(1,-1);
      if(text.includes(encoded)){
        const u=new URL(req.url);const llmStore={getItem:k=>['os_main_chat_provider_config','os_api_config','os_sub_api_config','os_sub_api_pool','sub_api_base_url'].includes(k)?w.localStorage.getItem(k):null};
        if(!/(?:\/chat\/completions|\/responses|\/messages|:streamGenerateContent|:generateContent)\/?$/i.test(u.pathname)||![...bases(llmStore)].some(v=>fits(v,u)))throw Error('未向非聊天服务发送酒馆剧情。');
        const ext=await env.context();if(!env.alive())throw new DOMException('会话已改变','AbortError');
        const body=text.split(encoded).join(JSON.stringify(ext).slice(1,-1));req=new w.Request(req,{body});
      }
    }
    const headers=new w.Headers(req.headers);if(kind==='asset'){headers.delete('authorization');headers.delete('x-api-key');}
    const opts={headers,referrerPolicy:'no-referrer',credentials:kind==='asset'&&new URL(req.url).origin===w.location.origin?'same-origin':'omit',redirect:'error'};
    if(env.signal&&w.AbortSignal.any) opts.signal=w.AbortSignal.any([req.signal,env.signal]);
    if(!env.alive())throw new DOMException('会话已改变','AbortError');
    const res=await native(req,opts);if(!env.alive())throw new DOMException('会话已改变','AbortError');return res;
 };
 if(w.XMLHttpRequest){const p=w.XMLHttpRequest.prototype,open=p.open;p.open=function(method,url,...args){rule(url,method);return open.call(this,method,url,...args);};}
 // Standalone cloud keepalive, unsolicited telemetry and push are not Tavern extension features.
 if(w.navigator.sendBeacon)Object.defineProperty(w.navigator,'sendBeacon',{value:()=>false,configurable:true});
 for (const k of ['WebSocket','EventSource'])if(w[k]){const native=w[k];w[k]=class extends native{constructor(url,...args){const u=new URL(url,w.location.href);if(u.protocol==='wss:')u.protocol='https:';if(u.protocol==='ws:')u.protocol='http:';rule(u.href,'CONNECT');super(url,...args);}};}
}
