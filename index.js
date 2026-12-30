import {PhoneController} from './src/phoneController.js';
import {OriginalPhoneUI} from './src/originalPhoneUI.js?v=25';
import {makeHostOptions} from './src/originalHostOptions.js';
import {FloorProactiveEngine} from './src/originalProactiveEngine.js';
import {bindAccount} from './src/db.js';
import {getSTContext,primeSTReadOnlyModules,subscribeSTEvents} from './src/stBridge.js';
const STYLE_VERSION='25';
function ensureFreshStyle(){
 try{
   const id='csy-st-fresh-style';
   const href=new URL(`./style.css?v=${STYLE_VERSION}`,import.meta.url).href;
   let link=document.getElementById(id);
   if(!link){
     link=document.createElement('link');
     link.id=id;link.rel='stylesheet';
     document.head.append(link);
   }
   if(link.href!==href)link.href=href;
 }catch{}
}
let live=null,started=null,generation=0;
function bootError(e){console.warn('[csy-st]',e?.message||'初始化失败');globalThis.toastr?.error?.(e?.message||'无法打开小手机','CSY 小手机');}
async function resolveUser(host){
 if(host?.accountsEnabled){for(let n=0;n<40;n++){if(host.currentUser?.handle)return host.currentUser.handle;await new Promise(r=>setTimeout(r,50));}throw Error('酒馆多账户身份尚未就绪，请刷新后再开小手机。');}
 return host?.getCurrentUserHandle?.()||host?.currentUser?.handle||getSTContext()?.getCurrentUserHandle?.()||'default-user';
}
async function start(token){
 ensureFreshStyle();
 const [host]=await Promise.all([import('/scripts/user.js').catch(()=>null),primeSTReadOnlyModules()]);const account=await resolveUser(host);if(token!==generation)return;bindAccount(account);
 const c=new PhoneController();const ui=new OriginalPhoneUI(c,{account,isAccountCurrent:()=>!host?.accountsEnabled||host.currentUser?.handle===account});ui.mount();
 const proactive=new FloorProactiveEngine({account,ui});
 const options=makeHostOptions(c,ui,bootError);const item=document.createElement('button');item.type='button';item.id='csy-st-menu-item';item.className='list-group-item flex-container flexGap5 interactable';item.textContent='打开 CSY 小手机';item.onclick=()=>ui.open().catch(bootError);
 const attach=()=>{const menu=document.querySelector('#extensionsMenu');if(menu&&!item.isConnected)menu.append(item);const settings=document.querySelector('#extensions_settings2, #extensions_settings');if(settings&&!options.isConnected)settings.append(options);};attach();
 const stop=subscribeSTEvents(ev=>{attach();c.observeHost();proactive.onSTEvent(ev);});live=()=>{stop();proactive.destroy();options.remove();item.remove();ui.destroy();c.destroy();};
}
export function onEnable(){if(!started)started=start(generation).catch(e=>{started=null;bootError(e);});return started;}
export function onDisable(){generation++;live?.();live=null;started=null;}
function autoInit(){const ctx=getSTContext();if(ctx?.eventSource&&ctx.eventTypes?.APP_READY){ctx.eventSource.once(ctx.eventTypes.APP_READY,onEnable);setTimeout(onEnable,500);}else if(document.readyState==='loading')window.addEventListener('DOMContentLoaded',onEnable,{once:true});else onEnable();}
if(typeof window!=='undefined')autoInit();
