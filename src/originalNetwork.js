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
const LLM_CHAT_PATH_RE=/(?:\/chat\/completions|\/responses|\/messages|:streamGenerateContent|:generateContent)\/?$/i;
const COT_TAG_NAMES='think|thinking|thought|reasoning|reflection|inner_monologue|scratchpad';
const COT_BLOCK_RE=new RegExp(`<(${COT_TAG_NAMES})(?:\\s[^>]*)?>[\\s\\S]*?<\\/\\1>\\s*`,'gi');
const COT_UNCLOSED_RE=new RegExp(`<(${COT_TAG_NAMES})(?:\\s[^>]*)?>[\\s\\S]*$`,'i');
const COT_ORPHAN_CLOSE_RE=new RegExp(`^[\\s\\S]*?<\\/(?:${COT_TAG_NAMES})>\\s*`,'i');
const COT_OPEN_TAG_RE=new RegExp(`<(${COT_TAG_NAMES})(?:\\s[^>]*)?>`,'i');

export function stripChainOfThought(text){
 if(typeof text!=='string'||!text)return text;
 let out=text.replace(COT_BLOCK_RE,'');
 // Handle reverse proxies that drop the opening <think> tag and only emit a closing </think>
 if(COT_ORPHAN_CLOSE_RE.test(out)&&!COT_OPEN_TAG_RE.test(out)){
   out=out.replace(COT_ORPHAN_CLOSE_RE,'');
 }
 out=out.replace(COT_UNCLOSED_RE,'');
 return out.trimStart();
}

export function sanitizeChatJsonPayload(data){
 if(!data||typeof data!=='object')return data;
 if(Array.isArray(data.choices)){
   for(const ch of data.choices){
     if(!ch||typeof ch!=='object')continue;
     delete ch.reasoning_content;delete ch.reasoning;delete ch.thinking;delete ch.thought;
     if(ch.message&&typeof ch.message==='object'){
       delete ch.message.reasoning_content;delete ch.message.reasoning;delete ch.message.thinking;delete ch.message.thought;
       if(typeof ch.message.content==='string'){
         ch.message.content=stripChainOfThought(ch.message.content);
       }else if(Array.isArray(ch.message.content)){
         ch.message.content=ch.message.content
           .filter(p=>p&&p.type!=='thinking'&&p.type!=='reasoning'&&p.type!=='redacted_thinking')
           .map(p=>p&&typeof p.text==='string'?{...p,text:stripChainOfThought(p.text)}:p);
       }
     }
   }
 }
 // Anthropic Messages format
 if(Array.isArray(data.content)){
   data.content=data.content
     .filter(p=>p&&p.type!=='thinking'&&p.type!=='redacted_thinking')
     .map(p=>p&&typeof p.text==='string'?{...p,text:stripChainOfThought(p.text)}:p);
 }
 // Gemini generateContent format
 if(Array.isArray(data.candidates)){
   for(const cand of data.candidates){
     const parts=cand?.content?.parts;
     if(!Array.isArray(parts))continue;
     cand.content.parts=parts
       .filter(p=>p&&!p.thought)
       .map(p=>p&&typeof p.text==='string'?{...p,text:stripChainOfThought(p.text)}:p);
   }
 }
 return data;
}

export function createStreamingTagFilter(){
 let insideTag=null, pending='';
 const openRe=new RegExp(`<(${COT_TAG_NAMES})(?:\\s[^>]*)?>`,'i');
 function push(chunk){
   if(typeof chunk!=='string'||!chunk)return '';
   pending+=chunk;
   let out='';
   while(pending.length){
     if(insideTag){
       const closeTag=`</${insideTag}>`;
       const lower=pending.toLowerCase();
       const idx=lower.indexOf(closeTag);
       if(idx!==-1){
         pending=pending.slice(idx+closeTag.length);
         insideTag=null;
         continue;
       }
       // Keep only enough tail to match a split closing tag
       const keep=Math.min(pending.length,closeTag.length+2);
       pending=pending.slice(pending.length-keep);
       break;
     }
     const m=openRe.exec(pending);
     if(m){
       out+=pending.slice(0,m.index);
       insideTag=m[1].toLowerCase();
       pending=pending.slice(m.index+m[0].length);
       continue;
     }
     // Hold back a potential partial opening tag at the tail (e.g. "<thi")
     const lt=pending.lastIndexOf('<');
     if(lt!==-1&&pending.length-lt<=24){
       out+=pending.slice(0,lt);
       pending=pending.slice(lt);
       break;
     }
     out+=pending;
     pending='';
   }
   return out;
 }
 function flush(){
   if(insideTag){pending='';return '';}
   const rem=pending;
   pending='';
   return rem;
 }
 return {push,flush};
}

function filterSseResponse(res,w){
 if(!res.body||typeof w.TransformStream!=='function')return res;
 const dec=new TextDecoder(), enc=new TextEncoder();
 const tagFilter=createStreamingTagFilter();
 let lineBuf='';
 const processLine=line=>{
   if(!line.startsWith('data:'))return line;
   const payload=line.slice(5).trim();
   if(!payload)return line;
   if(payload==='[DONE]'){
     const rem=tagFilter.flush();
     if(rem){
       return 'data: '+JSON.stringify({choices:[{index:0,delta:{content:rem}}]})+'\n'+line;
     }
     return line;
   }
   try{
     const obj=JSON.parse(payload);
     if(Array.isArray(obj.choices)){
       for(const ch of obj.choices){
         if(ch?.delta&&typeof ch.delta==='object'){
           delete ch.delta.reasoning_content;delete ch.delta.reasoning;delete ch.delta.thinking;delete ch.delta.thought;
           if(typeof ch.delta.content==='string'){
             ch.delta.content=tagFilter.push(ch.delta.content);
           }
         }
         if(ch?.finish_reason){
           const rem=tagFilter.flush();
           if(rem){
             ch.delta=ch.delta&&typeof ch.delta==='object'?{...ch.delta,content:(ch.delta.content||'')+rem}:{content:rem};
           }
         }
         if(ch?.message&&typeof ch.message==='object'){
           delete ch.message.reasoning_content;delete ch.message.reasoning;delete ch.message.thinking;delete ch.message.thought;
           if(typeof ch.message.content==='string'){
             ch.message.content=stripChainOfThought(ch.message.content);
           }
         }
       }
     }
     if(obj.type==='content_block_delta'&&obj.delta&&typeof obj.delta==='object'){
       if(obj.delta.type==='thinking_delta'){
         obj.delta={type:'text_delta',text:''};
       }else if(obj.delta.type==='text_delta'&&typeof obj.delta.text==='string'){
         obj.delta.text=tagFilter.push(obj.delta.text);
       }
     }
     if(Array.isArray(obj.candidates)){
       for(const cand of obj.candidates){
         if(Array.isArray(cand?.content?.parts)){
           cand.content.parts=cand.content.parts
             .filter(p=>p&&!p.thought)
             .map(p=>p&&typeof p.text==='string'?{...p,text:tagFilter.push(p.text)}:p);
         }
       }
     }
     return 'data: '+JSON.stringify(obj);
   }catch{
     return line;
   }
 };
 const ts=new w.TransformStream({
   transform(chunk,controller){
     lineBuf+=dec.decode(chunk,{stream:true});
     const lines=lineBuf.split('\n');
     lineBuf=lines.pop()??'';
     if(lines.length)controller.enqueue(enc.encode(lines.map(processLine).join('\n')+'\n'));
   },
   flush(controller){
     lineBuf+=dec.decode();
     if(lineBuf)controller.enqueue(enc.encode(processLine(lineBuf)));
   },
 });
 const headers=new w.Headers(res.headers);
 headers.delete('content-length');
 return new w.Response(res.body.pipeThrough(ts),{status:res.status,statusText:res.statusText,headers});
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
    const res=await native(req,opts);if(!env.alive())throw new DOMException('会话已改变','AbortError');
    if(kind==='provider'&&req.method==='POST'&&res.ok&&LLM_CHAT_PATH_RE.test(new URL(req.url).pathname)&&(typeof env.stripCot!=='function'||env.stripCot())){
      const ct=(res.headers.get('content-type')||'').toLowerCase();
      if(ct.includes('text/event-stream')){
        return filterSseResponse(res,w);
      }
      if(ct.includes('application/json')||!ct){
        const rawText=await res.text();
        try{
          const cleaned=JSON.stringify(sanitizeChatJsonPayload(JSON.parse(rawText)));
          const h=new w.Headers(res.headers);h.delete('content-length');
          return new w.Response(cleaned,{status:res.status,statusText:res.statusText,headers:h});
        }catch{
          return new w.Response(rawText,{status:res.status,statusText:res.statusText,headers:res.headers});
        }
      }
    }
    return res;
 };
 if(w.XMLHttpRequest){const p=w.XMLHttpRequest.prototype,open=p.open;p.open=function(method,url,...args){rule(url,method);return open.call(this,method,url,...args);};}
 // Standalone cloud keepalive, unsolicited telemetry and push are not Tavern extension features.
 if(w.navigator.sendBeacon)Object.defineProperty(w.navigator,'sendBeacon',{value:()=>false,configurable:true});
 for (const k of ['WebSocket','EventSource'])if(w[k]){const native=w[k];w[k]=class extends native{constructor(url,...args){const u=new URL(url,w.location.href);if(u.protocol==='wss:')u.protocol='https:';if(u.protocol==='ws:')u.protocol='http:';rule(u.href,'CONNECT');super(url,...args);}};}
}
