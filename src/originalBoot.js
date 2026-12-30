// Runs only from original/index.html before the original program and before opening its database.
import {installStorage} from './originalStorage.js?v=28';
import {installNetwork} from './originalNetwork.js?v=28';
import {syncOriginalData} from './originalFrameClient.js?v=28';
const env=typeof window!=='undefined'?window.frameElement?.__csyStEnvironment:null;
async function boot(){
 if(!env?.alive())throw Error('请从酒馆的蝴蝶入口打开 CSY 小手机。');
 installStorage(window,env.names);Object.defineProperty(document,'cookie',{get:()=>'',set:()=>{},configurable:true});
 const tag='\n[CSYST-'+Array.from(crypto.getRandomValues(new Uint32Array(4)),n=>n.toString(16)).join('-')+']';
 window.__csyStTag=tag;window.__csyStMark=messages=>{const out=messages.map(m=>({...m})),m=out.find(m=>m.role==='system'&&typeof m.content==='string');if(m)m.content+=tag;else out.unshift({role:'system',content:tag});return out;};
 installNetwork(window,{...env,tag});window.__csyStExit=env.close;
 window.__csyStMemorySettings={get:env.getMemorySettings,save:env.saveMemorySettings,preview:env.previewOfflineContext,context:env.context,label:()=>env.memoryLabel?.()||'自动检测'};
 window.__csyStAgentSettings={get:env.getAgentSettings,save:env.saveAgentSettings};
 window.__csyStCustomPromptSettings={get:env.getCustomPromptSettings,save:env.saveCustomPromptSettings,label:()=>env.customPromptLabel?.()||'原生'};
 const theaterRoutes={ft_forum:'forum',ft_ao3:'ao3',ft_found:'foundPhone'};
 let fallbackTheater=null;
 const hostRoutes=new Set(['date','theater','story_phone','chatgpt','claude','gemini','bus_realtime','express_tracking','hot_search','xhs_stock','xhs_free_roam']);
 window.__csyStRoute=id=>{
   if(theaterRoutes[id]){
     const tab=theaterRoutes[id];
     if(typeof env.openTheater==='function'){env.openTheater(tab);return true;}
     // Fallback if parent host script is stale in browser cache: open directly inside frame
     import('./fanficTheaterUI.js?v=28').then(({FanficTheaterUI})=>{
       if(!fallbackTheater)fallbackTheater=new FanficTheaterUI({account:'default',getScopeKey:()=>env?.names?.prefix||'global'});
       return fallbackTheater.open(tab);
     }).catch(err=>{
       console.error('[csy-st] fallback theater open failed',err);
       alert('同人剧场打开失败：'+(err?.message||'请强刷酒馆页面后重试'));
     });
     return true;
   }
   if(!hostRoutes.has(id))return false;
   env.close();
   return true;
 };
 window.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();env.close();}});
 // Explicit close is handled via the inner floating butterfly menu or Escape key (no accidental swipe-down exit).
 const data=await env.seed();const visible=new Set([...data.cards,...data.groups].map(x=>x.id));window.__csyStVisible=x=>x.id!=='preset-sully-v2'&&(!x.id.startsWith('st:')||visible.has(x.id));if(!env.alive())return;const {n:db}=await import('../original/assets/db-B4xun7Xq.js');await syncOriginalData(db,data,localStorage);if(!env.alive())return;await import('../original/assets/index-WxTN4I5u.js?v=28');
}
if(typeof window!=='undefined'&&typeof document!=='undefined'){
 boot().catch(e=>{const root=document.getElementById('root');if(!root)return;root.textContent='小手机未能启动：'+(e.message||'未知错误');const back=document.createElement('button');back.textContent='返回酒馆';back.onclick=()=>env?.close();root.append(back);console.error('[csy-st]',e);});
}
