import {scopeNames} from './originalStorage.js';
import {hostData} from './originalHostBridge.js';
import {FanficTheaterUI} from './fanficTheaterUI.js?v=27';
const entryUrl=new URL('../original/index.html?v=27',import.meta.url);
const entry=entryUrl.href;
const butterfly=new URL('../original/assets/chuanjian/home-entry-butterfly.png',import.meta.url);
const MINI_ASPECT=1.85;
const MINI_BASE_W=390;
const MINI_BASE_H=Math.round(MINI_BASE_W*MINI_ASPECT); // 722
export class OriginalPhoneUI {
 constructor(controller,{account,isAccountCurrent=()=>true}){this.c=controller;this.account=account;this.accountOK=isAccountCurrent;this.seq=0;this.isOpen=false;this.isBackground=false;this.mode='fullscreen';this.miniDragged=false;this.userMiniW=null;this.unreadCount=0;this.theater=new FanficTheaterUI({account,getScopeKey:()=>this.key||this.c.state.scopeKey||'global'});}
 mount(){
   const orb=this.orb=document.createElement('button');orb.id='csy-st-orb';orb.type='button';orb.title='打开 CSY 小手机';orb.setAttribute('aria-label',orb.title);const img=document.createElement('img');img.src=butterfly.href;img.alt='';img.draggable=false;const badge=this.badge=document.createElement('span');badge.id='csy-st-orb-badge';badge.hidden=true;orb.append(img,badge);document.body.append(orb);
   let start=null,dragged=false;orb.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;const r=orb.getBoundingClientRect();start={x:e.clientX,y:e.clientY,left:r.left,top:r.top};dragged=false;orb.setPointerCapture?.(e.pointerId);});
   orb.addEventListener('pointermove',e=>{if(!start)return;const dx=e.clientX-start.x,dy=e.clientY-start.y;if(Math.hypot(dx,dy)<6&&!dragged)return;dragged=true;Object.assign(orb.style,{right:'auto',bottom:'auto',left:Math.min(Math.max(start.left+dx,0),Math.max(0,innerWidth-orb.offsetWidth))+'px',top:Math.min(Math.max(start.top+dy,0),Math.max(0,innerHeight-orb.offsetHeight))+'px'});});for(const evt of ['pointerup','pointercancel'])orb.addEventListener(evt,()=>{start=null;});
   orb.addEventListener('click',()=>{if(!dragged)this.open().catch(err=>this.error(err));dragged=false;});
   // Only close when SillyTavern genuinely switches to a DIFFERENT non-empty chat/character or account;
   // ignore transient empty scopeKey flickers during ST renders, saves, or message generation.
   this.stop=this.c.subscribe(()=>{
     if(!this.isOpen)return;
     const nextKey=this.c.state.scopeKey;
     if(!this.accountOK()||(nextKey&&nextKey!==this.key))this.close(false);
   });
   this.onKey=e=>{if(this.isOpen&&!this.isBackground&&e.key==='Escape'){e.preventDefault();if(this.menu&&!this.menu.hidden)this.setMenuOpen(false);else this.close();}};window.addEventListener('keydown',this.onKey);
   this.onResize=()=>{if(this.isOpen&&!this.isBackground&&this.mode==='mini')this.applyMiniGeometry();};window.addEventListener('resize',this.onResize);
 }
 error(e){if(globalThis.toastr)globalThis.toastr.error(e.message,'CSY 小手机');else console.warn('[csy-st]',e.message);}
 setUnread(count){
   this.unreadCount=Math.max(0,Number(count)||0);
   if(!this.badge)return;
   if(this.unreadCount>0){
     this.badge.textContent=this.unreadCount>99?'99+':String(this.unreadCount);
     this.badge.hidden=false;
   }else{
     this.badge.textContent='';
     this.badge.hidden=true;
   }
 }
 notifyProactiveMessage({charName='',content='',truncated=false}={}){
   if(this.isOpen&&this.frame?.contentWindow){
     try{
       this.frame.contentWindow.dispatchEvent(new Event('focus'));
       this.frame.contentWindow.dispatchEvent(new Event('online'));
     }catch{}
   }
   if(!this.isOpen||this.isBackground){
     this.setUnread(this.unreadCount+1);
     const preview=String(content||'').slice(0,42);
     globalThis.toastr?.info?.(preview?`${charName}：${preview}`:`${charName} 发来一条新消息`,'CSY 小手机');
   }
   if(truncated){
     globalThis.toastr?.warning?.(`${charName} 的主动回复被接口截断（finish_reason=length），请检查中转站或模型的最大输出限制。`,'CSY 小手机');
   }
 }
 setBackground(bg=true){
   if(!this.isOpen||!this.root)return;
   const next=Boolean(bg);
   this.isBackground=next;
   this.setMenuOpen(false);
   this.root.classList.toggle('is-background',next);
   if(next){
     try{
       if(this.root.contains(document.activeElement))document.activeElement?.blur?.();
     }catch{}
     this.root.setAttribute('aria-hidden','true');
     if(this.orb){
       this.orb.hidden=false;
       this.orb.classList.add('is-bg-running');
       this.orb.title='恢复后台小手机';
       this.orb.setAttribute('aria-label','恢复后台小手机');
     }
   }else{
     this.root.removeAttribute('aria-hidden');
     this.setUnread(0);
     if(this.orb){
       this.orb.hidden=true;
       this.orb.classList.remove('is-bg-running');
       this.orb.title='打开 CSY 小手机';
       this.orb.setAttribute('aria-label','打开 CSY 小手机');
     }
     if(this.mode==='mini')this.applyMiniGeometry();
     this.frame?.focus?.();
   }
 }
 setMenuOpen(open){
   if(!this.menu||!this.innerOrb)return;
   const next=Boolean(open);
   this.menu.hidden=!next;
   this.innerOrb.setAttribute('aria-expanded',String(next));
   if(next)this.positionMenu();
 }
 positionMenu(){
   if(!this.menu||!this.innerOrb||!this.shell)return;
   const sr=this.shell.getBoundingClientRect?.()||{left:0,top:0,width:390,height:844};
   const br=this.innerOrb.getBoundingClientRect?.()||{left:sr.left+sr.width-52,top:sr.top+sr.height*0.5,width:42,height:42};
   const relX=br.left-sr.left, relY=br.top-sr.top;
   const openLeft=relX>sr.width/2;
   const openUp=relY>sr.height*0.62;
   Object.assign(this.menu.style,{
     left:openLeft?'auto':Math.max(8,relX)+'px',
     right:openLeft?Math.max(8,sr.width-relX-br.width)+'px':'auto',
     top:openUp?'auto':Math.max(8,relY+br.height+6)+'px',
     bottom:openUp?Math.max(8,sr.height-relY+6)+'px':'auto',
   });
 }
 applyMiniGeometry(){
   if(!this.shell)return;
   const vw=Math.max(320,Number(window.innerWidth)||390);
   const vh=Math.max(480,Number(window.innerHeight)||844);
   const isMobile=vw<=620;
   const minW=isMobile?220:240;
   const maxW=isMobile?Math.round(vw*0.92):Math.min(430,Math.round(vw*0.58));
   const maxH=isMobile?Math.round(vh*0.84):Math.min(760,Math.round(vh*0.86));
   const maxWByHeight=Math.round(maxH/MINI_ASPECT);
   const boundMaxW=Math.max(minW,Math.min(maxW,maxWByHeight));

   let targetW;
   if(this.userMiniW){
     targetW=Math.max(minW,Math.min(boundMaxW,this.userMiniW));
   }else{
     const autoMaxW=isMobile?Math.round(vw*0.86):Math.min(368,Math.round(vw*0.44));
     const autoMaxH=isMobile?Math.round(vh*0.76):Math.min(700,Math.round(vh*0.82));
     const rawScale=Math.min(autoMaxW/MINI_BASE_W,autoMaxH/MINI_BASE_H,isMobile?0.88:0.92);
     const scale=Math.max(0.55,Math.min(0.92,rawScale));
     targetW=Math.round(MINI_BASE_W*scale);
   }
   const w=targetW;
   const h=Math.round(w*MINI_ASPECT);
   this.shell.style.setProperty('--csy-mini-base-w',MINI_BASE_W+'px');
   this.shell.style.setProperty('--csy-mini-base-h',MINI_BASE_H+'px');
   this.shell.style.setProperty('--csy-mini-scale',(w/MINI_BASE_W).toFixed(4));
   this.shell.style.width=w+'px';
   this.shell.style.height=h+'px';
   if(!this.miniDragged){
     if(isMobile){
       this.shell.style.left=Math.max(8,Math.round((vw-w)/2))+'px';
       this.shell.style.right='auto';
       this.shell.style.top=Math.max(24,Math.round((vh-h)*0.26))+'px';
     }else{
       this.shell.style.left='';
       this.shell.style.right='16px';
       this.shell.style.top='56px';
     }
   }
 }
 setMode(mode){
   const next=mode==='mini'?'mini':'fullscreen';
   this.mode=next;
   if(!this.root||!this.shell)return;
   this.root.classList.toggle('is-mini',next==='mini');
   this.root.classList.toggle('is-fullscreen',next==='fullscreen');
   this.root.setAttribute('aria-modal',next==='fullscreen'?'true':'false');
   if(next==='mini'){
     this.miniDragged=false;
     this.applyMiniGeometry();
   }else{
     this.shell.style.removeProperty('--csy-mini-base-w');
     this.shell.style.removeProperty('--csy-mini-base-h');
     this.shell.style.removeProperty('--csy-mini-scale');
     Object.assign(this.shell.style,{width:'',height:'',left:'',top:'',right:'',bottom:''});
   }
   if(this.innerOrb){
     Object.assign(this.innerOrb.style,{left:'',top:'',right:'',bottom:''});
   }
   this.menu?.querySelectorAll('[data-mode]').forEach(btn=>{
     const active=btn.dataset.mode===next;
     btn.classList.toggle('is-active',active);
     btn.setAttribute('aria-checked',String(active));
   });
   this.setMenuOpen(false);
 }
 attachInnerControls(shell){
   const dragBar=document.createElement('div');
   dragBar.id='csy-st-mini-drag';
   dragBar.title='拖动小窗位置';
   dragBar.setAttribute('aria-label','拖动小窗位置');
   const grip=document.createElement('span');
   grip.className='csy-st-mini-grip';
   dragBar.append(grip);
   let winStart=null;
   dragBar.addEventListener('pointerdown',e=>{
     if(this.mode!=='mini'||!e.isPrimary||e.button!==0)return;
     const r=shell.getBoundingClientRect();
     winStart={x:e.clientX,y:e.clientY,left:r.left,top:r.top};
     dragBar.setPointerCapture?.(e.pointerId);
   });
   dragBar.addEventListener('pointermove',e=>{
     if(!winStart)return;
     this.miniDragged=true;
     const dx=e.clientX-winStart.x, dy=e.clientY-winStart.y;
     const maxX=Math.max(0,innerWidth-shell.offsetWidth), maxY=Math.max(0,innerHeight-shell.offsetHeight);
     Object.assign(shell.style,{right:'auto',bottom:'auto',left:Math.min(Math.max(winStart.left+dx,0),maxX)+'px',top:Math.min(Math.max(winStart.top+dy,0),maxY)+'px'});
   });
   for(const evt of ['pointerup','pointercancel'])dragBar.addEventListener(evt,()=>{winStart=null;});

   const resizeHandle=document.createElement('div');
   resizeHandle.id='csy-st-mini-resize';
   resizeHandle.title='按住拖拽等比缩放小窗';
   resizeHandle.setAttribute('aria-label','按住拖拽等比缩放小窗');
   resizeHandle.innerHTML='<span class="csy-st-mini-resize-corner"></span>';
   let resizeStart=null;
   resizeHandle.addEventListener('pointerdown',e=>{
     if(this.mode!=='mini'||!e.isPrimary||e.button!==0)return;
     e.stopPropagation();
     const r=shell.getBoundingClientRect();
     resizeStart={x:e.clientX,y:e.clientY,w:r.width,h:r.height,left:r.left,top:r.top};
     resizeHandle.setPointerCapture?.(e.pointerId);
   });
   resizeHandle.addEventListener('pointermove',e=>{
     if(!resizeStart)return;
     const dx=e.clientX-resizeStart.x, dy=e.clientY-resizeStart.y;
     const vw=Math.max(320,Number(window.innerWidth)||390);
     const vh=Math.max(480,Number(window.innerHeight)||844);
     const isMobile=vw<=620;
     const minW=isMobile?220:240;
     const maxW=isMobile?Math.round(vw*0.92):Math.min(430,Math.round(vw*0.58));
     const maxH=isMobile?Math.round(vh*0.84):Math.min(760,Math.round(vh*0.86));
     const dw=Math.hypot(dx,dy)*(Math.sign(dx+dy*MINI_ASPECT)||1);
     const nextW=Math.max(minW,Math.min(maxW,Math.round(resizeStart.w+dw)));
     const nextH=Math.round(nextW*MINI_ASPECT);
     if(nextH>maxH)return;
     this.userMiniW=nextW;
     shell.style.setProperty('--csy-mini-scale',(nextW/MINI_BASE_W).toFixed(4));
     shell.style.width=nextW+'px';
     shell.style.height=nextH+'px';
   });
   for(const evt of ['pointerup','pointercancel'])resizeHandle.addEventListener(evt,()=>{resizeStart=null;});

   const innerOrb=this.innerOrb=document.createElement('button');
   innerOrb.id='csy-st-inner-orb';
   innerOrb.type='button';
   innerOrb.title='小手机悬浮菜单';
   innerOrb.setAttribute('aria-label','小手机悬浮菜单');
   innerOrb.setAttribute('aria-haspopup','menu');
   innerOrb.setAttribute('aria-expanded','false');
   const img=document.createElement('img');
   img.src=butterfly.href;img.alt='';img.draggable=false;
   innerOrb.append(img);

   let orbStart=null, orbDragged=false;
   innerOrb.addEventListener('pointerdown',e=>{
     if(!e.isPrimary||e.button!==0)return;
     const sr=shell.getBoundingClientRect(), br=innerOrb.getBoundingClientRect();
     orbStart={x:e.clientX,y:e.clientY,left:br.left-sr.left,top:br.top-sr.top};
     orbDragged=false;
     innerOrb.setPointerCapture?.(e.pointerId);
   });
   innerOrb.addEventListener('pointermove',e=>{
     if(!orbStart)return;
     const dx=e.clientX-orbStart.x, dy=e.clientY-orbStart.y;
     if(Math.hypot(dx,dy)<6&&!orbDragged)return;
     orbDragged=true;
     this.setMenuOpen(false);
     const maxX=Math.max(0,shell.clientWidth-innerOrb.offsetWidth), maxY=Math.max(0,shell.clientHeight-innerOrb.offsetHeight);
     Object.assign(innerOrb.style,{right:'auto',bottom:'auto',left:Math.min(Math.max(orbStart.left+dx,4),Math.max(4,maxX-4))+'px',top:Math.min(Math.max(orbStart.top+dy,4),Math.max(4,maxY-4))+'px'});
   });
   for(const evt of ['pointerup','pointercancel'])innerOrb.addEventListener(evt,()=>{orbStart=null;});
   innerOrb.addEventListener('click',e=>{
     e.stopPropagation();
     if(!orbDragged)this.setMenuOpen(this.menu.hidden);
     orbDragged=false;
   });

   const menu=this.menu=document.createElement('div');
   menu.id='csy-st-inner-menu';
   menu.setAttribute('role','menu');
   menu.hidden=true;

   const mkItem=(label,attrs,onClick)=>{
     const b=document.createElement('button');
     b.type='button';
     b.className='csy-st-inner-menu-item';
     b.textContent=label;
     for(const [k,v] of Object.entries(attrs))b.setAttribute(k,v);
     b.addEventListener('click',e=>{e.stopPropagation();onClick();});
     return b;
   };
   menu.append(
     mkItem('小窗小手机',{role:'menuitemradio','data-mode':'mini','aria-checked':'false'},()=>this.setMode('mini')),
     mkItem('全屏小手机',{role:'menuitemradio','data-mode':'fullscreen','aria-checked':'true'},()=>this.setMode('fullscreen')),
     mkItem('后台挂起小手机',{role:'menuitem','data-action':'background'},()=>this.setBackground(true)),
     mkItem('关闭小手机回到酒馆',{role:'menuitem','data-action':'close'},()=>this.close()),
   );

   shell.append(dragBar,this.frame,innerOrb,menu,resizeHandle);
 }
 async open(){
   this.c.observeHost();const key=this.c.assertScope();if(!this.accountOK())throw Error('酒馆账户已切换，请刷新页面。');
   if(this.isOpen&&this.key===key){
     if(this.isBackground)this.setBackground(false);
     return;
   }
   this.close(false);const seq=++this.seq;this.key=key;this.isOpen=true;this.isBackground=false;const names=await scopeNames(this.account,key);if(seq!==this.seq)return;this.c.assertScope(key);
   const root=this.root=document.createElement('div');root.id='csy-st-original';root.setAttribute('role','dialog');root.setAttribute('aria-label','CSY 小手机');
   const shell=this.shell=document.createElement('div');shell.id='csy-st-original-shell';
   const frame=this.frame=document.createElement('iframe');frame.title='CSY-OS';frame.id='csy-st-original-frame';frame.setAttribute('sandbox','allow-scripts allow-same-origin allow-downloads allow-modals');frame.referrerPolicy='no-referrer';frame.allow='autoplay';
   const abort=this.abort=new AbortController();const alive=()=>{try{const loc=frame.contentWindow.location;return this.accountOK()&&this.seq===seq&&this.isOpen&&frame.isConnected&&loc.origin===entryUrl.origin&&loc.pathname===entryUrl.pathname&&this.c.assertScope(key)===key;}catch{return false;}};
   const guard=()=>{if(!alive())throw new DOMException('酒馆会话已切换','AbortError');};
   frame.__csyStEnvironment=Object.freeze({names,alive,signal:abort.signal,...hostData(key,guard),openTheater:tab=>{try{if(!this.isOpen||this.seq!==seq)return;Promise.resolve(this.theater.open(tab)).catch(err=>{console.error('[csy-st] openTheater failed',err);this.error(err);});}catch(err){console.error('[csy-st] openTheater threw',err);this.error(err);}},close:()=>{if(this.isOpen&&this.seq===seq)this.close();}});
   root.addEventListener('click',e=>{
     if(this.menu&&!this.menu.hidden&&!this.menu.contains(e.target)&&e.target!==this.innerOrb){this.setMenuOpen(false);return;}
     if(e.target===root&&this.mode==='fullscreen'&&(Number(window.innerWidth)||0)>620)this.close();
   });
   this.attachInnerControls(shell);
   root.append(shell);
   this.setMode(this.mode||'fullscreen');
   this.setUnread(0);
   frame.src=entry;document.body.append(root);this.orb.hidden=true;frame.focus();
   this.poll=setInterval(()=>{
     try{
       if(!this.isOpen)return;
       if(!this.accountOK()){this.close();return;}
       this.c.observeHost();
     }catch{
       // Ignore transient ST host errors; never crash-close the phone on a momentary glitch
     }
   },1200);
 }
 close(focus=true){this.seq++;this.isOpen=false;this.isBackground=false;this.key='';this.abort?.abort();clearInterval(this.poll);if(this.frame)delete this.frame.__csyStEnvironment;this.root?.remove();this.frame=null;this.shell=null;this.innerOrb=null;this.menu=null;this.root=null;if(this.orb){this.orb.hidden=false;this.orb.classList.remove('is-bg-running');this.orb.title='打开 CSY 小手机';this.orb.setAttribute('aria-label','打开 CSY 小手机');if(focus)this.orb.focus({preventScroll:true});}}
 destroy(){this.stop?.();this.theater?.close?.();this.close(false);this.orb?.remove();window.removeEventListener('keydown',this.onKey);window.removeEventListener('resize',this.onResize);}
}
