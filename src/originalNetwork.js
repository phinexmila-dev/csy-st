import { applyCustomPromptToPayload, extractNativeSystemPromptFromPayload } from './originalCustomPromptEngine.js';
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
const COT_BLOCK_RE=new RegExp(`<(${COT_TAG_NAMES})(?:\\s[^>]*)?>([\\s\\S]*?)<\\/\\1>\\s*`,'gi');
const COT_UNCLOSED_RE=new RegExp(`<(${COT_TAG_NAMES})(?:\\s[^>]*)?>([\\s\\S]*)$`,'i');
const COT_ORPHAN_CLOSE_RE=new RegExp(`^([\\s\\S]*?)<\\/(?:${COT_TAG_NAMES})>\\s*`,'i');
const COT_OPEN_TAG_RE=new RegExp(`<(${COT_TAG_NAMES})(?:\\s[^>]*)?>`,'i');
const COT_CLOSE_TAG_RE=new RegExp(`<\\/(${COT_TAG_NAMES})>\\s*`,'i');

export function extractChainOfThought(text){
 if(typeof text!=='string'||!text)return {content:text||'',thinking:''};
 const parts=[];
 let out=text.replace(COT_BLOCK_RE,(_,__,inner)=>{
   const t=String(inner||'').trim();
   if(t)parts.push(t);
   return '';
 });
 // Handle reverse proxies that drop the opening <think> tag and only emit a closing </think>
 if(COT_ORPHAN_CLOSE_RE.test(out)&&!COT_OPEN_TAG_RE.test(out)){
   out=out.replace(COT_ORPHAN_CLOSE_RE,(_,inner)=>{
     const t=String(inner||'').trim();
     if(t)parts.push(t);
     return '';
   });
 }
 out=out.replace(COT_UNCLOSED_RE,(_,__,inner)=>{
   const t=String(inner||'').trim();
   if(t)parts.push(t);
   return '';
 });
 return {content:out.trimStart(),thinking:parts.join('\n\n').trim()};
}

export function stripChainOfThought(text){
 if(typeof text!=='string'||!text)return text;
 return extractChainOfThought(text).content;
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

/**
 * When the user chooses to SHOW chain-of-thought instead of hiding it, normalize all
 * thinking tags (<think>/<thought>/<reasoning>/orphan </think>) and provider reasoning
 * fields into standard `reasoning_content` while keeping `content` clean so the phone UI
 * renders thinking inside its collapsible ThinkingPanel instead of leaking raw tags.
 */
export function normalizeChatJsonPayloadForFolding(data){
 if(!data||typeof data!=='object')return data;
 if(Array.isArray(data.choices)){
   for(const ch of data.choices){
     if(!ch||typeof ch!=='object')continue;
     const collected=[];
     const takeField=(obj,k)=>{
       if(typeof obj?.[k]==='string'&&obj[k].trim())collected.push(obj[k].trim());
     };
     takeField(ch,'reasoning_content');takeField(ch,'reasoning');takeField(ch,'thinking');takeField(ch,'thought');
     if(ch.message&&typeof ch.message==='object'){
       takeField(ch.message,'reasoning_content');takeField(ch.message,'reasoning');takeField(ch.message,'thinking');takeField(ch.message,'thought');
       if(typeof ch.message.content==='string'){
         const {content,thinking}=extractChainOfThought(ch.message.content);
         ch.message.content=content;
         if(thinking)collected.push(thinking);
       }else if(Array.isArray(ch.message.content)){
         const kept=[];
         for(const p of ch.message.content){
           if(!p)continue;
           if(p.type==='thinking'||p.type==='reasoning'||p.type==='redacted_thinking'){
             const t=String(p.thinking||p.text||p.reasoning||'').trim();
             if(t)collected.push(t);
           }else if(typeof p.text==='string'){
             const {content,thinking}=extractChainOfThought(p.text);
             if(thinking)collected.push(thinking);
             kept.push({...p,text:content});
           }else{
             kept.push(p);
           }
         }
         ch.message.content=kept;
       }
       const merged=[...new Set(collected)].join('\n\n').trim();
       if(merged){
         ch.message.reasoning_content=merged;
       }
     }
   }
 }
 return data;
}

export function createStreamingTagFilter({emitThinking=false}={}){
 let insideTag=null, pending='', emittedNormal=false, orphanChecked=false;
 const openRe=new RegExp(`<(${COT_TAG_NAMES})(?:\\s[^>]*)?>`,'i');
 const ORPHAN_PROBE_LIMIT=4096;

 function emitPair(content,thinking=''){
   return emitThinking?{content,thinking}:content;
 }

 function push(chunk){
   if(typeof chunk!=='string'||!chunk)return emitPair('','');
   pending+=chunk;
   let out='', thinkOut='';
   while(pending.length){
     if(insideTag){
       const closeTag=`</${insideTag}>`;
       const lower=pending.toLowerCase();
       const idx=lower.indexOf(closeTag);
       if(idx!==-1){
         if(emitThinking)thinkOut+=pending.slice(0,idx);
         pending=pending.slice(idx+closeTag.length);
         if(!emittedNormal)pending=pending.replace(/^\s+/,'');
         insideTag=null;
         orphanChecked=true;
         continue;
       }
       const keep=Math.min(pending.length,closeTag.length+2);
       if(emitThinking&&pending.length>keep){
         thinkOut+=pending.slice(0,pending.length-keep);
       }
       pending=pending.slice(pending.length-keep);
       break;
     }
     const m=openRe.exec(pending);
     if(m){
       const before=pending.slice(0,m.index);
       if(before){out+=before;emittedNormal=true;}
       insideTag=m[1].toLowerCase();
       orphanChecked=true;
       pending=pending.slice(m.index+m[0].length);
       continue;
     }
     // Fallback for reverse proxies that drop the opening <think> and only emit </think>
     const cm=COT_CLOSE_TAG_RE.exec(pending);
     if(cm){
       if(!emittedNormal&&!orphanChecked){
         if(emitThinking)thinkOut+=pending.slice(0,cm.index);
         pending=pending.slice(cm.index+cm[0].length).replace(/^\s+/,'');
         orphanChecked=true;
         continue;
       }
       // Even if earlier chunks already flushed, never leak a raw stray </think> tag into the bubble
       const before=pending.slice(0,cm.index);
       if(before){out+=before;emittedNormal=true;}
       pending=pending.slice(cm.index+cm[0].length);
       orphanChecked=true;
       continue;
     }
     if(!emittedNormal&&!orphanChecked&&pending.length<ORPHAN_PROBE_LIMIT&&pending.includes('</')){
       break;
     }
     // Hold back a potential partial opening/closing tag at the tail (e.g. "<thi" or "</thi")
     const lt=pending.lastIndexOf('<');
     if(lt!==-1&&pending.length-lt<=24){
       const head=pending.slice(0,lt);
       if(head){out+=head;emittedNormal=true;}
       pending=pending.slice(lt);
       break;
     }
     out+=pending;
     emittedNormal=true;
     pending='';
   }
   return emitPair(out,thinkOut);
 }
 function flush(){
   if(insideTag){
     const rem=emitThinking?pending:'';
     pending='';
     insideTag=null;
     return emitPair('',rem);
   }
   if(!emittedNormal&&!orphanChecked){
     const cm=COT_CLOSE_TAG_RE.exec(pending);
     if(cm){
       const thinkRem=emitThinking?pending.slice(0,cm.index):'';
       const rest=pending.slice(cm.index+cm[0].length).replace(/^\s+/,'');
       pending='';
       orphanChecked=true;
       return emitPair(rest,thinkRem);
     }
   }
   const rem=pending;
   pending='';
   return emitPair(rem,'');
 }
 return {push,flush};
}

function filterSseResponse(res,w,{stripCot=true}={}){
 if(!res.body||typeof res.body.getReader!=='function'||typeof w.ReadableStream!=='function')return res;
 const dec=new TextDecoder(), enc=new TextEncoder();
 const emitThinking=!stripCot;
 const tagFilter=createStreamingTagFilter({emitThinking});
 let lineBuf='';
 const processLine=line=>{
   if(!line.startsWith('data:'))return line;
   const payload=line.slice(5).trim();
   if(!payload)return line;
   if(payload==='[DONE]'){
     const rem=tagFilter.flush();
     const remText=emitThinking?rem.content:rem;
     const remThink=emitThinking?rem.thinking:'';
     if(remText||remThink){
       const delta={};
       if(remText)delta.content=remText;
       if(remThink)delta.reasoning_content=remThink;
       return 'data: '+JSON.stringify({choices:[{index:0,delta}]})+'\n'+line;
     }
     return line;
   }
   try{
     const obj=JSON.parse(payload);
     if(Array.isArray(obj.choices)){
       for(const ch of obj.choices){
         if(ch?.delta&&typeof ch.delta==='object'){
           if(stripCot){
             delete ch.delta.reasoning_content;delete ch.delta.reasoning;delete ch.delta.thinking;delete ch.delta.thought;
             if(typeof ch.delta.content==='string'){
               ch.delta.content=tagFilter.push(ch.delta.content);
             }
           }else{
             const thinkChunks=[];
             for(const k of ['reasoning_content','reasoning','thinking','thought']){
               if(typeof ch.delta[k]==='string'&&ch.delta[k])thinkChunks.push(ch.delta[k]);
               if(k!=='reasoning_content')delete ch.delta[k];
             }
             if(typeof ch.delta.content==='string'){
               const r=tagFilter.push(ch.delta.content);
               ch.delta.content=r.content;
               if(r.thinking)thinkChunks.push(r.thinking);
             }
             if(thinkChunks.length){
               ch.delta.reasoning_content=thinkChunks.join('');
             }
           }
         }
         if(ch?.finish_reason){
           const rem=tagFilter.flush();
           const remText=emitThinking?rem.content:rem;
           const remThink=emitThinking?rem.thinking:'';
           if(remText||remThink){
             ch.delta=ch.delta&&typeof ch.delta==='object'?{...ch.delta}:{};
             if(remText)ch.delta.content=(ch.delta.content||'')+remText;
             if(remThink)ch.delta.reasoning_content=(ch.delta.reasoning_content||'')+remThink;
           }
         }
         if(ch?.message&&typeof ch.message==='object'){
           if(stripCot){
             delete ch.message.reasoning_content;delete ch.message.reasoning;delete ch.message.thinking;delete ch.message.thought;
             if(typeof ch.message.content==='string'){
               ch.message.content=stripChainOfThought(ch.message.content);
             }
           }else{
             normalizeChatJsonPayloadForFolding({choices:[ch]});
           }
         }
       }
     }
     if(obj.type==='content_block_delta'&&obj.delta&&typeof obj.delta==='object'){
       if(stripCot){
         if(obj.delta.type==='thinking_delta'){
           obj.delta={type:'text_delta',text:''};
         }else if(obj.delta.type==='text_delta'&&typeof obj.delta.text==='string'){
           obj.delta.text=tagFilter.push(obj.delta.text);
         }
       }else if(obj.delta.type==='text_delta'&&typeof obj.delta.text==='string'){
         const r=tagFilter.push(obj.delta.text);
         obj.delta.text=r.content;
       }
     }
     if(Array.isArray(obj.candidates)){
       for(const cand of obj.candidates){
         if(Array.isArray(cand?.content?.parts)){
           if(stripCot){
             cand.content.parts=cand.content.parts
               .filter(p=>p&&!p.thought)
               .map(p=>p&&typeof p.text==='string'?{...p,text:tagFilter.push(p.text)}:p);
           }else{
             cand.content.parts=cand.content.parts.map(p=>{
               if(!p||p.thought||typeof p.text!=='string')return p;
               const r=tagFilter.push(p.text);
               return {...p,text:r.content};
             });
           }
         }
       }
     }
     return 'data: '+JSON.stringify(obj);
   }catch{
     return line;
   }
 };
 // Use getReader() + iframe-realm ReadableStream instead of cross-realm pipeThrough(TransformStream)
 // so responses delegated from parent.fetch (e.g. 4A script) work reliably across all mobile WebViews.
 const reader=res.body.getReader();
 const stream=new w.ReadableStream({
   async pull(controller){
     try{
       const {done,value}=await reader.read();
       if(done){
         lineBuf+=dec.decode();
         if(lineBuf)controller.enqueue(enc.encode(processLine(lineBuf)));
         controller.close();
         return;
       }
       lineBuf+=dec.decode(value,{stream:true});
       const lines=lineBuf.split('\n');
       lineBuf=lines.pop()??'';
       if(lines.length)controller.enqueue(enc.encode(lines.map(processLine).join('\n')+'\n'));
     }catch(err){
       controller.error(err);
     }
   },
   cancel(reason){
     return reader.cancel(reason).catch(()=>{});
   },
 });
 const headers=new w.Headers(res.headers);
 headers.delete('content-length');
 return new w.Response(stream,{status:res.status,statusText:res.statusText,headers});
}

function resolveHostFetch(w){
 try{
   const p=w.parent;
   if(p&&p!==w&&typeof p.fetch==='function')return p.fetch.bind(p);
 }catch{}
 return null;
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
    const ctHeader=req.headers.get('content-type')||'';
    const isJsonOrTextBody=kind==='provider'&&!['GET','HEAD'].includes(req.method)&&(typeof init?.body==='string'||/application\/json|text\//i.test(ctHeader));
    let providerBodyText=null;
    // Only five explicit native generation hooks emit the one-frame marker. Backups, archiving,
    // embeddings, telemetry, TTS, and ordinary requests never acquire offline reference text.
    if(kind==='provider'&&req.method==='POST'&&/application\/json/i.test(ctHeader)&&env.tag){
      const text=await req.clone().text();const encoded=JSON.stringify(env.tag).slice(1,-1);
      if(text.includes(encoded)){
        const u=new URL(req.url);const llmStore={getItem:k=>['os_main_chat_provider_config','os_api_config','os_sub_api_config','os_sub_api_pool','sub_api_base_url'].includes(k)?w.localStorage.getItem(k):null};
        if(!/(?:\/chat\/completions|\/responses|\/messages|:streamGenerateContent|:generateContent)\/?$/i.test(u.pathname)||![...bases(llmStore)].some(v=>fits(v,u)))throw Error('未向非聊天服务发送酒馆剧情。');
        const ext=await env.context();if(!env.alive())throw new DOMException('会话已改变','AbortError');
        if(typeof env.recordNativePrompt==='function'){
          try{
            const rawParsed=JSON.parse(text);
            const nativeText=extractNativeSystemPromptFromPayload(rawParsed,env.tag);
            if(nativeText){
              await Promise.resolve(env.recordNativePrompt({charId:w.__csyStActiveChar?.id||'',charName:w.__csyStActiveChar?.name||'',text:nativeText})).catch(()=>{});
            }
          }catch{}
        }
        providerBodyText=text.split(encoded).join(JSON.stringify(ext).slice(1,-1));
        if(typeof env.resolveCustomPrompt==='function'){
          const customPrompt=await env.resolveCustomPrompt(w.__csyStActiveChar||{});
          if(!env.alive())throw new DOMException('会话已改变','AbortError');
          if(customPrompt?.content){
            try{
              const parsed=JSON.parse(providerBodyText);
              const nextPayload=applyCustomPromptToPayload(parsed,customPrompt,{preservedOfflineContext:ext});
              providerBodyText=JSON.stringify(nextPayload);
            }catch{}
          }
        }
        req=new w.Request(req,{body:providerBodyText});
      }else{
        providerBodyText=text;
      }
    }else if(isJsonOrTextBody){
      providerBodyText=typeof init?.body==='string'?init.body:await req.clone().text();
    }
    const headers=new w.Headers(req.headers);if(kind==='asset'){headers.delete('authorization');headers.delete('x-api-key');}
    const opts={headers,referrerPolicy:'no-referrer',credentials:kind==='asset'&&new URL(req.url).origin===w.location.origin?'same-origin':'omit',redirect:'error'};
    if(env.signal&&w.AbortSignal.any) opts.signal=w.AbortSignal.any([req.signal,env.signal]);
    if(!env.alive())throw new DOMException('会话已改变','AbortError');
    // Delegate provider LLM requests through the Tavern host window's fetch (as plain url + init)
    // so host-installed fetch interceptors (e.g. 4A anti-routing / stream anti-truncation scripts) apply seamlessly.
    const hostFetch=kind==='provider'&&(providerBodyText!==null||['GET','HEAD'].includes(req.method))?resolveHostFetch(w):null;
    let res;
    if(hostFetch){
      const plainHeaders={};headers.forEach((v,k)=>{plainHeaders[k]=v;});
      const hostInit={method:req.method,headers:plainHeaders,referrerPolicy:opts.referrerPolicy,credentials:opts.credentials,redirect:opts.redirect};
      if(providerBodyText!==null)hostInit.body=providerBodyText;
      if(opts.signal)hostInit.signal=opts.signal;
      res=await hostFetch(req.url,hostInit);
    }else{
      res=await native(req,opts);
    }
    if(!env.alive())throw new DOMException('会话已改变','AbortError');
    if(kind==='provider'&&req.method==='POST'&&res.ok&&LLM_CHAT_PATH_RE.test(new URL(req.url).pathname)){
      const stripCot=typeof env.stripCot!=='function'||env.stripCot();
      const ct=(res.headers.get('content-type')||'').toLowerCase();
      if(ct.includes('text/event-stream')){
        return filterSseResponse(res,w,{stripCot});
      }
      if(ct.includes('application/json')||!ct){
        const rawText=await res.text();
        try{
          const parsed=JSON.parse(rawText);
          const processed=stripCot?sanitizeChatJsonPayload(parsed):normalizeChatJsonPayloadForFolding(parsed);
          const cleaned=JSON.stringify(processed);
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
