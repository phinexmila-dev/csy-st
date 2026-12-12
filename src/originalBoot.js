// Runs only from original/index.html before the original program and before opening its database.
import {installStorage} from './originalStorage.js';
import {installNetwork} from './originalNetwork.js';
import {syncOriginalData} from './originalFrameClient.js';
const env=window.frameElement?.__csyStEnvironment;
async function boot(){
 if(!env?.alive())throw Error('请从酒馆的蝴蝶入口打开 CSY 小手机。');
 installStorage(window,env.names);Object.defineProperty(document,'cookie',{get:()=>'',set:()=>{},configurable:true});
 const tag='\n[CSYST-'+Array.from(crypto.getRandomValues(new Uint32Array(4)),n=>n.toString(16)).join('-')+']';
 window.__csyStTag=tag;window.__csyStMark=messages=>{const out=messages.map(m=>({...m})),m=out.find(m=>m.role==='system'&&typeof m.content==='string');if(m)m.content+=tag;else out.unshift({role:'system',content:tag});return out;};
 installNetwork(window,{...env,tag});window.__csyStExit=env.close;
 window.__csyStMemorySettings={get:env.getMemorySettings,save:env.saveMemorySettings,label:()=>env.memoryLabel?.()||'柏宝书'};
 const hostRoutes=new Set(['date','theater','story_phone','chatgpt','claude','gemini','bus_realtime','express_tracking','hot_search','xhs_stock','xhs_free_roam']);
 window.__csyStRoute=id=>{if(!hostRoutes.has(id))return false;env.close();return true;};
 window.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();env.close();}});
 // No custom button over the original screen. Mobile exit gesture: pull down from the status bar.
 let start=null;window.addEventListener('touchstart',e=>{const t=e.touches[0];start=t&&t.clientY<=35?[t.clientX,t.clientY]:null;},{passive:true});window.addEventListener('touchend',e=>{const t=e.changedTouches[0];if(start&&t&&t.clientY-start[1]>70&&Math.abs(t.clientX-start[0])<70)env.close();start=null;},{passive:true});
 const data=await env.seed();const visible=new Set([...data.cards,...data.groups].map(x=>x.id));window.__csyStVisible=x=>x.id!=='preset-sully-v2'&&(!x.id.startsWith('st:')||visible.has(x.id));if(!env.alive())return;const {n:db}=await import('../original/assets/db-B4xun7Xq.js');await syncOriginalData(db,data,localStorage);if(!env.alive())return;await import('../original/assets/index-WxTN4I5u.js');
}
boot().catch(e=>{const root=document.getElementById('root');if(!root)return;root.textContent='小手机未能启动：'+(e.message||'未知错误');const back=document.createElement('button');back.textContent='返回酒馆';back.onclick=()=>env?.close();root.append(back);console.error('[csy-st]',e);});
