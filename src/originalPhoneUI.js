import {scopeNames} from './originalStorage.js';
import {hostData} from './originalHostBridge.js';
const entry=new URL('../original/index.html',import.meta.url).href;
const butterfly=new URL('../original/assets/chuanjian/home-entry-butterfly.png',import.meta.url);
export class OriginalPhoneUI {
 constructor(controller,{account,isAccountCurrent=()=>true}){this.c=controller;this.account=account;this.accountOK=isAccountCurrent;this.seq=0;this.isOpen=false;}
 mount(){
   const orb=this.orb=document.createElement('button');orb.id='csy-st-orb';orb.type='button';orb.title='打开 CSY 小手机';orb.setAttribute('aria-label',orb.title);const img=document.createElement('img');img.src=butterfly.href;img.alt='';img.draggable=false;orb.append(img);document.body.append(orb);
   let start=null,dragged=false;orb.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;const r=orb.getBoundingClientRect();start={x:e.clientX,y:e.clientY,left:r.left,top:r.top};dragged=false;orb.setPointerCapture?.(e.pointerId);});
   orb.addEventListener('pointermove',e=>{if(!start)return;const dx=e.clientX-start.x,dy=e.clientY-start.y;if(Math.hypot(dx,dy)<6&&!dragged)return;dragged=true;Object.assign(orb.style,{right:'auto',bottom:'auto',left:Math.min(Math.max(start.left+dx,0),Math.max(0,innerWidth-orb.offsetWidth))+'px',top:Math.min(Math.max(start.top+dy,0),Math.max(0,innerHeight-orb.offsetHeight))+'px'});});for(const evt of ['pointerup','pointercancel'])orb.addEventListener(evt,()=>{start=null;});
   orb.addEventListener('click',()=>{if(!dragged)this.open().catch(err=>this.error(err));dragged=false;});
   this.stop=this.c.subscribe(()=>{if(this.isOpen&&(this.c.state.scopeKey!==this.key||!this.accountOK()))this.close();});
   this.onKey=e=>{if(this.isOpen&&e.key==='Escape'){e.preventDefault();this.close();}};window.addEventListener('keydown',this.onKey);
 }
 error(e){if(globalThis.toastr)globalThis.toastr.error(e.message,'CSY 小手机');else console.warn('[csy-st]',e.message);}
 async open(){
   this.c.observeHost();const key=this.c.assertScope();if(!this.accountOK())throw Error('酒馆账户已切换，请刷新页面。');if(this.isOpen&&this.key===key)return;
   this.close(false);const seq=++this.seq;this.key=key;this.isOpen=true;const names=await scopeNames(this.account,key);if(seq!==this.seq)return;this.c.assertScope(key);
   const root=this.root=document.createElement('div');root.id='csy-st-original';root.setAttribute('role','dialog');root.setAttribute('aria-label','CSY 小手机');root.setAttribute('aria-modal','true');
   const frame=this.frame=document.createElement('iframe');frame.title='CSY-OS';frame.id='csy-st-original-frame';frame.setAttribute('sandbox','allow-scripts allow-same-origin allow-downloads allow-modals');frame.referrerPolicy='no-referrer';frame.allow='autoplay';
   const abort=this.abort=new AbortController();const alive=()=>{try{return this.accountOK()&&this.seq===seq&&this.isOpen&&frame.isConnected&&frame.contentWindow.location.href===entry&&this.c.assertScope(key)===key;}catch{return false;}};
   const guard=()=>{if(!alive())throw new DOMException('酒馆会话已切换','AbortError');};
   frame.__csyStEnvironment=Object.freeze({names,alive,signal:abort.signal,...hostData(key,guard),close:()=>{if(alive())this.close();}});
   root.addEventListener('click',e=>{if(e.target===root)this.close();});root.append(frame);frame.src=entry;document.body.append(root);this.orb.hidden=true;frame.focus();
   this.poll=setInterval(()=>{try{this.c.observeHost();if(!this.accountOK())this.close();}catch{this.close();}},750);
 }
 close(focus=true){this.seq++;this.isOpen=false;this.key='';this.abort?.abort();clearInterval(this.poll);if(this.frame)delete this.frame.__csyStEnvironment;this.root?.remove();this.frame=null;this.root=null;if(this.orb){this.orb.hidden=false;if(focus)this.orb.focus({preventScroll:true});}}
 destroy(){this.stop?.();this.close(false);this.orb?.remove();window.removeEventListener('keydown',this.onKey);}
}
