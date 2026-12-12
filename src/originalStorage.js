// Storage facade for a trusted local distribution, not a security boundary against other same-origin extensions.
// The original 'format phone' action must never enumerate/delete Tavern storage.
const sharedPrefs = new Set(('os_api_config os_main_chat_provider_config os_main_chat_stream_capabilities_v1 csy-st-api-migrated sullyos_disclaimer_accepted os_api_presets os_available_models os_sub_api_config os_sub_api_pool os_sub_api_pool_state os_sub_api_pool_cursor os_realtime_config os_tts_config os_stt_config os_image_generation_config os_image_generation_config_draft os_image_api_presets os_photo_style_presets os_github_backup_config embedding_provider embedding_api_key embedding_base_url embedding_model embedding_api_key_openai embedding_base_url_openai embedding_model_openai embedding_api_key_cohere embedding_base_url_cohere embedding_model_cohere cohere_rerank_api_key cohere_rerank_use_paid sub_api_key sub_api_base_url sub_api_model').split(' '));
export async function scopeNames(account, chat, cryptoObj=globalThis.crypto) {
    if (!account || !chat) throw Error('没有活动酒馆账户或存档，未打开手机数据库。');
    const key=async v=>{const s=JSON.stringify(v);return cryptoObj?.subtle ? Array.from(new Uint8Array(await cryptoObj.subtle.digest('SHA-256',new TextEncoder().encode(s))),n=>n.toString(16).padStart(2,'0')).join('') : encodeURIComponent(s);};
    const a=await key([account]), c=await key([account,chat]);
    return { scope:`csy-st/native/v1/thread:${c}:`, prefs:`csy-st/native/v1/account:${a}:`, dir:`csy-st-native-${c}` };
}
export function scopedStorage(raw, names, usePrefs=false) {
    const {scope,prefs}=names;
    function key(k){k=String(k);return (usePrefs&&sharedPrefs.has(k)?prefs:scope)+k;}
    function strip(k){if(typeof k!=='string')return null;if(k.startsWith(scope))return k.slice(scope.length);if(usePrefs&&k.startsWith(prefs)&&sharedPrefs.has(k.slice(prefs.length)))return k.slice(prefs.length);return null;}
    const keys=()=>{const arr=[];for(let i=0;i<raw.length;i++){const k=strip(raw.key(i));if(k!==null)arr.push(k);}return arr;};
    const api={get length(){return keys().length;},key:i=>keys()[i]??null,getItem:k=>raw.getItem(key(k)),setItem:(k,v)=>raw.setItem(key(k),String(v)),removeItem:k=>raw.removeItem(key(k)),clear:()=>{for(const k of keys())raw.removeItem(key(k));}};
    const facade=new Proxy(Object.create(null),{get:(_,p)=>p===Symbol.toStringTag?'Storage':typeof p!=='string'?undefined:Object.hasOwn(api,p)?api[p]:api.getItem(p)??undefined,set:(_,p,v)=>{api.setItem(p,v);return true;},deleteProperty:(_,p)=>{api.removeItem(p);return true;},ownKeys:keys,has:(_,p)=>Object.hasOwn(api,p)||api.getItem(p)!==null,getOwnPropertyDescriptor:(_,p)=>typeof p==='string'&&api.getItem(p)!==null?{configurable:true,enumerable:true,writable:true,value:api.getItem(p)}:undefined});
    return {facade,strip};
}
export function scopedFactory(raw,prefix){
    return {open:(name,...args)=>raw.open(prefix+String(name),...args),deleteDatabase:name=>raw.deleteDatabase(prefix+String(name)),cmp:raw.cmp.bind(raw),...(raw.databases?{databases:async()=>(await raw.databases()).filter(x=>x.name?.startsWith(prefix)).map(x=>({...x,name:x.name.slice(prefix.length)}))}:{})};
}
function replace(obj,key,value){Object.defineProperty(obj,key,{value,configurable:true});}
export function installStorage(w,names){
    const rawLocal=w.localStorage,rawSession=w.sessionStorage,local=scopedStorage(rawLocal,names,true),session=scopedStorage(rawSession,names);
    replace(w,'localStorage',local.facade);replace(w,'sessionStorage',session.facade);
    if(!w.indexedDB)throw Error('此浏览器无法使用 IndexedDB，未启动手机。');
    replace(w,'indexedDB',scopedFactory(w.indexedDB,names.scope));
    // Real StorageEvents contain the *raw* value, including other chats or accounts. Translate only ours.
    const ours = new WeakSet();
    w.addEventListener('storage',event=>{
        if(ours.has(event))return;
        event.stopImmediatePropagation();
        const area=event.storageArea===rawLocal?local:event.storageArea===rawSession?session:null, key=area?.strip(event.key);
        if(key==null)return;
        const localEvent=new w.Event('storage');Object.assign(localEvent,{key,oldValue:event.oldValue,newValue:event.newValue,storageArea:area.facade,url:w.location.href});ours.add(localEvent);w.dispatchEvent(localEvent);
    },true);
    const nav=w.navigator;
    if(nav.storage?.getDirectory){const get=nav.storage.getDirectory.bind(nav.storage);replace(nav.storage,'getDirectory',async()=> (await get()).getDirectoryHandle(names.dir,{create:true}));}
    if(nav.locks?.request){const locks=nav.locks;replace(nav,'locks',{request:(k,...args)=>locks.request(names.scope+k,...args),query:async()=>{const {held,pending}=await locks.query();const pick=list=>list.filter(x=>x.name.startsWith(names.scope)).map(x=>({...x,name:x.name.slice(names.scope.length)}));return {held:pick(held),pending:pick(pending)};}});}
    if(w.caches){const c=w.caches,p=names.scope;replace(w,'caches',{open:k=>c.open(p+k),has:k=>c.has(p+k),delete:k=>c.delete(p+k),keys:async()=>(await c.keys()).filter(k=>k.startsWith(p)).map(k=>k.slice(p.length)),match:async(req,opts={})=>{if(opts.cacheName)return c.match(req,{...opts,cacheName:p+opts.cacheName});for(const k of await c.keys())if(k.startsWith(p)){const r=await (await c.open(k)).match(req,opts);if(r)return r;}}});}
    if(nav.serviceWorker){const inert=new w.EventTarget();Object.assign(inert,{controller:null,register:async()=>{throw Error('独立手机不在酒馆注册 Service Worker');},getRegistrations:async()=>[],getRegistration:async()=>undefined,ready:new Promise(()=>{})});replace(nav,'serviceWorker',inert);}
    return local.facade;
}
