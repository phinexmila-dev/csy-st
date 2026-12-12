import{o as e}from"./rolldown-runtime-CMxvf4Kt.js";import{t}from"./react-ICqv4BO6.js";import{t as n}from"./jsx-runtime-DDrWIXeu.js";import{n as r}from"./OSContext-BD0bsZbn.js";import{t as i}from"./Modal-CvFxGtPJ.js";import{t as a}from"./SingleLineTextInput-CnB54s38.js";import{n as ee}from"./tavernCardImport-DdQZspTf.js";var o=e(t(),1),s=n(),c=`
@import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..600;1,9..144,300..500&family=Archivo:wght@400;500;600;700&family=Noto+Serif+SC:wght@400;500;600;700&display=swap');

.wb-root{
  --paper:#F1F0EB; --paper-2:#E8E6DD; --card:#F7F6F2;
  --ink:#1A1A18; --ink-2:#4D4C47; --ink-3:#8C8A82;
  --line:rgba(26,26,24,.16); --line-2:rgba(26,26,24,.36);
  --paper-line:rgba(241,240,235,.45);
  --oxblood:#6E2A28;
  --serif:"Fraunces","Songti SC","STSong","Noto Serif SC","Source Han Serif SC",serif;
  --sans:"Archivo",system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif;
  --mono:ui-monospace,SFMono-Regular,"SF Mono",Menlo,monospace;
  position:relative; isolation:isolate; height:100%; width:100%;
  display:flex; flex-direction:column; overflow:hidden;
  background:var(--paper); color:var(--ink); font-family:var(--sans);
  -webkit-font-smoothing:antialiased;
}
.wb-root *,.wb-root *::before,.wb-root *::after{box-sizing:border-box;}
.wb-grain{position:absolute;inset:0;pointer-events:none;z-index:0;opacity:.05;mix-blend-mode:multiply;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");}

.wb-cover{position:relative;z-index:10;background:var(--ink);color:var(--paper);
  display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 18px;flex:none;}
.wb-cover.compact{padding:14px 16px;}
.wb-mark{display:flex;flex-direction:column;gap:3px;line-height:1;align-items:center;flex:1;min-width:0;}
.wb-eyebrow{font-family:var(--sans);font-size:8.5px;font-weight:600;letter-spacing:.26em;
  text-transform:uppercase;color:rgba(241,240,235,.5);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.wb-wordmark{font-family:var(--serif);font-weight:500;font-size:23px;letter-spacing:.04em;color:var(--paper);}
.wb-iconbtn{display:inline-flex;align-items:center;justify-content:center;color:var(--paper);
  background:transparent;border:none;cursor:pointer;padding:4px;margin:-4px;flex:none;}
.wb-actions{display:flex;align-items:center;gap:7px;flex:none;}
.wb-new{display:inline-flex;align-items:center;gap:7px;font-family:var(--sans);font-size:10px;font-weight:600;
  letter-spacing:.16em;text-transform:uppercase;color:var(--paper);border:1px solid var(--paper-line);
  border-radius:2px;padding:8px 12px;background:transparent;cursor:pointer;transition:background .15s;flex:none;white-space:nowrap;}
.wb-new:active{background:rgba(241,240,235,.12);}
.wb-cancel{font-family:var(--sans);font-size:12px;letter-spacing:.06em;color:rgba(241,240,235,.72);
  background:transparent;border:none;cursor:pointer;padding:4px 2px;flex:none;}
.wb-titletxt{font-family:var(--serif);font-weight:500;font-size:16px;letter-spacing:.06em;color:var(--paper);
  min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.wb-save{font-family:var(--sans);font-size:10px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;
  background:var(--paper);color:var(--ink);border:none;border-radius:2px;padding:9px 16px;cursor:pointer;transition:opacity .15s;flex:none;}
.wb-save:active{opacity:.8;}

.wb-body{position:relative;z-index:1;flex:1;overflow-y:auto;padding:22px 18px 80px;}
.wb-body.form{padding:24px 20px 60px;}
.wb-noscroll::-webkit-scrollbar{display:none;}
.wb-noscroll{scrollbar-width:none;}

.wb-toc{display:flex;align-items:baseline;justify-content:space-between;gap:12px;}
.wb-toc .l{font-family:var(--serif);font-size:19px;font-weight:600;letter-spacing:.04em;color:var(--ink);}
.wb-toc .r{font-family:var(--serif);font-size:13px;color:var(--ink-3);font-variant-numeric:tabular-nums;white-space:nowrap;}
.wb-rule2{position:relative;height:0;border-top:1.5px solid var(--ink);margin:11px 0 6px;}
.wb-rule2::after{content:"";position:absolute;left:0;right:0;top:3px;border-top:.5px solid var(--line-2);}

.wb-cat{display:flex;align-items:center;gap:11px;cursor:pointer;user-select:none;padding:16px 2px 11px;}
.wb-cat .sign{flex:none;color:var(--ink-2);transition:transform .3s cubic-bezier(.2,.6,.2,1);display:inline-flex;}
.wb-cat.open .sign{transform:rotate(90deg);}
.wb-cat .name{font-family:var(--serif);font-size:15px;font-weight:600;letter-spacing:.03em;color:var(--ink);
  min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.wb-cat .hr{flex:1;height:1px;background:var(--line);min-width:16px;}
.wb-cat .num{font-family:var(--serif);font-size:13px;color:var(--ink-3);font-variant-numeric:tabular-nums;flex:none;}

.wb-collapse{display:grid;grid-template-rows:0fr;opacity:0;transition:grid-template-rows .32s ease,opacity .28s ease;}
.wb-collapse.open{grid-template-rows:1fr;opacity:1;margin-top:2px;}
.wb-collapse>div{overflow:hidden;}

.wb-plate{border:1px solid var(--line);border-radius:2px;background:var(--card);margin-bottom:10px;transition:border-color .2s;}
.wb-plate:hover{border-color:var(--line-2);}
.wb-plate.open{border-color:var(--ink);}
.wb-pmain{display:flex;gap:14px;padding:14px 14px 14px 15px;cursor:pointer;align-items:flex-start;}
.wb-no{font-family:var(--serif);font-weight:300;font-size:26px;line-height:.9;color:var(--ink-3);min-width:34px;
  font-variant-numeric:tabular-nums;letter-spacing:-.01em;padding-top:1px;transition:color .2s;}
.wb-plate.open .wb-no{color:var(--ink);}
.wb-pinfo{flex:1;min-width:0;}
.wb-ptitle{font-family:var(--serif);font-size:16px;font-weight:600;line-height:1.3;color:var(--ink);
  overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.wb-pmeta{margin-top:7px;display:flex;align-items:center;gap:9px;flex-wrap:wrap;}
.wb-tag{font-family:var(--sans);font-size:8.5px;font-weight:600;letter-spacing:.13em;text-transform:uppercase;
  color:var(--ink-2);border:1px solid var(--line);border-radius:2px;padding:2px 6px;line-height:1.4;}
.wb-date{font-family:var(--mono);font-size:10px;letter-spacing:.02em;color:var(--ink-3);}
.wb-acts{display:flex;gap:1px;flex:none;}
.wb-act{display:inline-flex;align-items:center;justify-content:center;padding:8px;color:var(--ink-3);
  background:transparent;border:none;border-radius:2px;cursor:pointer;transition:color .15s,background .15s;}
.wb-act:hover{color:var(--ink);background:rgba(26,26,24,.05);}
.wb-act.del:hover{color:var(--oxblood);background:rgba(110,42,40,.08);}

.wb-pbody{padding:0 15px 16px;}
.wb-div{position:relative;height:0;border-top:1px solid var(--ink);margin-bottom:13px;}
.wb-div::after{content:"";position:absolute;left:0;right:0;top:2.5px;border-top:.5px solid var(--line-2);}
.wb-content{font-family:var(--serif);font-size:13.5px;line-height:1.85;color:var(--ink-2);white-space:pre-wrap;word-break:break-word;}
.wb-content .empty{font-style:italic;color:var(--ink-3);}

.wb-empty{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:90px 24px;text-align:center;}
.wb-empty .orn{width:34px;height:1px;background:var(--line-2);}
.wb-empty .t{font-family:var(--serif);font-style:italic;font-size:16px;color:var(--ink-2);}
.wb-empty .s{font-family:var(--sans);font-size:9.5px;font-weight:600;letter-spacing:.2em;text-transform:uppercase;color:var(--ink-3);}

.wb-field{margin-bottom:26px;}
.wb-label{margin-bottom:11px;display:flex;align-items:baseline;}
.wb-label .cn{font-family:var(--serif);font-size:12.5px;font-weight:600;letter-spacing:.04em;color:var(--ink-2);}
.wb-label .en{font-family:var(--sans);font-size:8.5px;font-weight:600;letter-spacing:.18em;text-transform:uppercase;color:var(--ink-3);margin-left:.55em;}
.wb-input{width:100%;background:transparent;border:none;border-bottom:1px solid var(--line);padding:9px 2px;color:var(--ink);outline:none;transition:border-color .2s;}
.wb-input::placeholder{color:var(--ink-3);opacity:.75;font-style:italic;}
.wb-input:focus{border-bottom-color:var(--ink);}
.wb-input.title{font-family:var(--serif);font-size:21px;font-weight:600;letter-spacing:.01em;}
.wb-input.cat{font-family:var(--serif);font-size:15px;}
.wb-hint{font-family:var(--sans);font-size:10px;letter-spacing:.02em;color:var(--ink-3);margin-top:8px;}
.wb-hint.error{color:var(--oxblood);font-weight:600;}

.wb-activation-modes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border:1px solid var(--line-2);border-radius:2px;overflow:hidden;}
.wb-activation-mode{min-width:0;padding:12px 8px;background:transparent;border:0;border-right:1px solid var(--line);color:var(--ink-2);
  font-family:var(--serif);font-size:12px;font-weight:600;line-height:1.25;cursor:pointer;transition:background .15s,color .15s;}
.wb-activation-mode:last-child{border-right:0;}
.wb-activation-mode.on{background:var(--ink);color:var(--paper);}
.wb-activation-mode:focus-visible,.wb-advanced-toggle:focus-visible,.wb-check:focus-within{outline:2px solid var(--ink);outline-offset:2px;}
.wb-keywords{width:100%;min-height:104px;background:var(--paper-2);border:1px solid var(--line-2);border-radius:2px;padding:12px 13px;
  font-family:var(--serif);font-size:13px;line-height:1.7;color:var(--ink-2);resize:vertical;outline:none;transition:border-color .2s,background .2s;}
.wb-keywords::placeholder{color:var(--ink-3);opacity:.8;font-style:italic;}
.wb-keywords:focus{border-color:var(--ink);background:var(--card);}
.wb-keywords[aria-invalid="true"]{border-color:var(--oxblood);}
.wb-subfield{margin-top:17px;}
.wb-subfield-label{display:block;font-family:var(--serif);font-size:11.5px;font-weight:600;color:var(--ink-2);margin-bottom:8px;}
.wb-advanced-toggle{width:100%;display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:15px;padding:11px 2px;
  background:transparent;border:0;border-top:1px solid var(--line);border-bottom:1px solid var(--line);color:var(--ink-2);cursor:pointer;}
.wb-advanced-toggle .t{font-family:var(--serif);font-size:12px;font-weight:600;}
.wb-advanced-toggle .s{font-family:var(--sans);font-size:9px;letter-spacing:.08em;color:var(--ink-3);}
.wb-advanced-toggle .chev{font-family:var(--serif);font-size:16px;color:var(--ink-3);transition:transform .2s;}
.wb-advanced-toggle.open .chev{transform:rotate(45deg);}
.wb-advanced{padding:14px 0 2px;}
.wb-checks{display:grid;grid-template-columns:1fr 1fr;gap:8px;}
.wb-check{position:relative;display:flex;align-items:flex-start;gap:9px;border:1px solid var(--line);border-radius:2px;padding:11px;cursor:pointer;background:rgba(247,246,242,.5);}
.wb-check input{width:15px;height:15px;margin:1px 0 0;accent-color:var(--ink);flex:none;}
.wb-check .copy{min-width:0;}
.wb-check .t{display:block;font-family:var(--serif);font-size:11.5px;font-weight:600;color:var(--ink-2);}
.wb-check .d{display:block;margin-top:3px;font-family:var(--sans);font-size:8.5px;line-height:1.45;color:var(--ink-3);}
.wb-advanced-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px;}
.wb-select,.wb-number{width:100%;height:38px;border:1px solid var(--line);border-radius:2px;background:var(--card);padding:0 10px;
  font-family:var(--serif);font-size:12px;color:var(--ink-2);outline:none;}
.wb-select:focus,.wb-number:focus{border-color:var(--ink);}
.wb-activation-summary{display:flex;align-items:center;gap:6px;min-width:0;}
.wb-activation-tag{font-family:var(--sans);font-size:8.5px;font-weight:600;letter-spacing:.08em;color:var(--ink-2);border:1px solid var(--line);border-radius:2px;padding:2px 6px;line-height:1.4;white-space:nowrap;}
.wb-activation-tag.keyword{border-color:var(--ink);color:var(--ink);}
.wb-activation-tag.disabled{border-color:rgba(110,42,40,.35);color:var(--oxblood);}
.wb-keyword-preview{margin:13px 0 2px;padding:11px 0 0;border-top:1px solid var(--line);}
.wb-keyword-preview .label{font-family:var(--sans);font-size:8.5px;font-weight:600;letter-spacing:.13em;text-transform:uppercase;color:var(--ink-3);}
.wb-keyword-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;}
.wb-keyword-chip{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;border:1px solid var(--line);border-radius:2px;padding:4px 7px;
  font-family:var(--serif);font-size:10.5px;color:var(--ink-2);background:var(--paper-2);}

.wb-posgrid{display:grid;grid-template-columns:1fr 1fr;gap:8px;}
.wb-pos{text-align:left;border:1px solid var(--line);border-radius:2px;padding:11px 12px;background:transparent;cursor:pointer;transition:all .15s;}
.wb-pos:hover{border-color:var(--line-2);}
.wb-pos.on{background:var(--ink);border-color:var(--ink);}
.wb-pos .t{font-family:var(--serif);font-size:13px;font-weight:600;color:var(--ink);transition:color .15s;}
.wb-pos .d{font-family:var(--sans);font-size:8.5px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:var(--ink-3);margin-top:4px;transition:color .15s;}
.wb-pos.on .t{color:var(--paper);}
.wb-pos.on .d{color:rgba(241,240,235,.62);}

.wb-textarea{width:100%;min-height:280px;background:var(--paper-2);border:1px solid var(--line-2);border-radius:2px;padding:16px;
  font-family:var(--serif);font-size:14px;line-height:1.85;color:var(--ink-2);resize:none;outline:none;transition:border-color .2s,background .2s;}
.wb-textarea::placeholder{color:var(--ink-3);opacity:.8;font-style:italic;}
.wb-textarea:focus{border-color:var(--ink);background:var(--card);}

/* delete-modal inner styling (the Modal wrapper itself lives in components/os/Modal) */
.wb-mbody .e{font-family:var(--sans);font-size:8.5px;font-weight:600;letter-spacing:.22em;text-transform:uppercase;color:var(--oxblood);}
.wb-mbody{font-family:var(--serif);font-size:14px;line-height:1.7;color:var(--ink-2);text-align:center;padding:6px 0;}
.wb-mbody b{font-weight:600;color:var(--ink);}
.wb-mbody .warn{font-family:var(--sans);font-size:10px;letter-spacing:.04em;color:var(--ink-3);margin-top:8px;display:block;}
.wb-btn{flex:1;padding:11px;border-radius:2px;font-family:var(--sans);font-size:11px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;cursor:pointer;transition:opacity .15s;}
.wb-btn:active{opacity:.85;}
.wb-btn.ghost{background:transparent;border:1px solid var(--ink);color:var(--ink);}
.wb-btn.danger{background:var(--oxblood);border:1px solid var(--oxblood);color:var(--paper);}

@keyframes wbFade{from{opacity:0}to{opacity:1}}
@keyframes wbRise{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.wb-fade{animation:wbFade .3s ease both;}
.wb-rise{animation:wbRise .36s cubic-bezier(.2,.6,.2,1) both;}
@media (max-width:380px){
  .wb-cover{gap:8px;padding-left:14px;padding-right:14px;}
  .wb-cover.compact{padding-left:12px;padding-right:12px;}
  .wb-eyebrow{font-size:7.5px;letter-spacing:.18em;}
  .wb-wordmark{font-size:20px;}
  .wb-new{font-size:0;gap:0;padding:8px 9px;}
  .wb-actions{gap:5px;}
  .wb-body{padding:19px 14px 72px;}
  .wb-body.form{padding:20px 14px 52px;}
  .wb-pmain{gap:10px;padding:13px 10px 13px 12px;}
  .wb-no{font-size:23px;min-width:30px;}
  .wb-act{padding:7px;}
  .wb-textarea{min-height:230px;}
  .wb-checks,.wb-advanced-grid{grid-template-columns:1fr;}
}
@media (max-width:340px){
  .wb-posgrid{grid-template-columns:1fr;}
  .wb-save{padding:8px 12px;}
  .wb-titletxt{font-size:15px;}
}
@media (prefers-reduced-motion:reduce){
  .wb-fade,.wb-rise{animation:none!important;}
  .wb-collapse,.wb-cat .sign{transition:none!important;}
}
`,l=[{value:`top`,cn:`人设之前`,desc:`最顶部`},{value:`after_worldview`,cn:`世界观之后`,desc:`默认`},{value:`after_impression`,cn:`印象之后`,desc:`记忆之前`},{value:`bottom`,cn:`记忆之后`,desc:`最底部`}],u=[{value:`always`,label:`始终启用`},{value:`keyword`,label:`关键词触发`},{value:`disabled`,label:`已禁用`}],te=[{value:`and_any`,label:`命中任意附加词`},{value:`and_all`,label:`命中全部附加词`},{value:`not_any`,label:`不得命中任何附加词`},{value:`not_all`,label:`不得同时命中全部附加词`}],ne=e=>l.find(t=>t.value===e)||l[1],re=e=>new Date(e).toLocaleDateString(`en-CA`),ie=e=>String(e).padStart(2,`0`);function d(e){return e?.enabled===!1?`disabled`:!e||e.constant===!0?`always`:`keyword`}function f(e){return(e||[]).join(`
`)}function p(e){let t=new Set;return e.split(/\r?\n/).map(e=>e.trim()).filter(e=>!e||t.has(e)?!1:(t.add(e),!0))}function ae(e){let t=d(e);if(t===`disabled`)return{label:`已禁用`,tone:t};if(t===`always`)return{label:`始终启用`,tone:t};let n=e?.keys?.filter(Boolean).length||0;return{label:n>0?`关键词 · ${n}`:`关键词未设置`,tone:t}}var oe=()=>(0,s.jsx)(`svg`,{width:`22`,height:`22`,viewBox:`0 0 24 24`,fill:`none`,stroke:`currentColor`,strokeWidth:`1.4`,children:(0,s.jsx)(`path`,{d:`M15 19 8 12l7-7`,strokeLinecap:`round`,strokeLinejoin:`round`})}),se=()=>(0,s.jsx)(`svg`,{width:`13`,height:`13`,viewBox:`0 0 24 24`,fill:`none`,stroke:`currentColor`,strokeWidth:`2`,children:(0,s.jsx)(`path`,{d:`M12 5v14M5 12h14`,strokeLinecap:`round`})}),ce=()=>(0,s.jsx)(`svg`,{width:`13`,height:`13`,viewBox:`0 0 24 24`,fill:`none`,stroke:`currentColor`,strokeWidth:`1.8`,children:(0,s.jsx)(`path`,{d:`M12 3v12m0 0 4-4m-4 4-4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2`,strokeLinecap:`round`,strokeLinejoin:`round`})}),le=()=>(0,s.jsx)(`svg`,{width:`13`,height:`13`,viewBox:`0 0 24 24`,fill:`none`,stroke:`currentColor`,strokeWidth:`1.6`,children:(0,s.jsx)(`path`,{d:`m9 6 6 6-6 6`,strokeLinecap:`round`,strokeLinejoin:`round`})}),ue=()=>(0,s.jsx)(`svg`,{width:`16`,height:`16`,viewBox:`0 0 24 24`,fill:`none`,stroke:`currentColor`,strokeWidth:`1.25`,children:(0,s.jsx)(`path`,{d:`m16.5 3.5 4 4L8 20l-4 1 1-4L16.5 3.5Z`,strokeLinecap:`round`,strokeLinejoin:`round`})}),de=()=>(0,s.jsx)(`svg`,{width:`16`,height:`16`,viewBox:`0 0 24 24`,fill:`none`,stroke:`currentColor`,strokeWidth:`1.25`,children:(0,s.jsx)(`path`,{d:`M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13`,strokeLinecap:`round`,strokeLinejoin:`round`})});function fe(e,t){return(e.content||``).trim()===(t.content||``).trim()}function m(e,t,n){let r=t.trim()||`wb-imported-${Date.now()}-${n}`,i=r,a=2;for(;e.has(i);)i=`${r}-${a}`,a+=1;return e.add(i),i}var h=()=>{let{closeApp:e,worldbooks:t,addWorldbook:n,updateWorldbook:h,deleteWorldbook:pe,addToast:g,registerBackHandler:_}=r(),v=(0,o.useRef)(null),[y,b]=(0,o.useState)(!1),[x,S]=(0,o.useState)(null),[me,he]=(0,o.useState)(null),[C,ge]=(0,o.useState)(null),[w,T]=(0,o.useState)(``),[E,D]=(0,o.useState)(``),[_e,O]=(0,o.useState)(``),[k,A]=(0,o.useState)(`after_worldview`),[j,M]=(0,o.useState)(`always`),[N,P]=(0,o.useState)(``),[F,I]=(0,o.useState)(``),[L,R]=(0,o.useState)(!1),[z,B]=(0,o.useState)(`and_any`),[V,H]=(0,o.useState)(!1),[U,W]=(0,o.useState)(!1),[ve,G]=(0,o.useState)(``),[K,q]=(0,o.useState)(!1),[J,Y]=(0,o.useState)(``),[X,Z]=(0,o.useState)(!1),Q=(0,o.useCallback)(()=>X?(Z(!1),!0):y?(b(!1),!0):C?(ge(null),!0):(e(),!0),[e,y,C,X]);(0,o.useEffect)(()=>_(Q),[Q,_]);let $=(0,o.useMemo)(()=>{let e={};return t.forEach(t=>{let n=t.category||`未分类设定 (General)`;e[n]||(e[n]=[]),e[n].push(t)}),e},[t]),ye=()=>{S(null),T(``),D(``),O(``),A(`after_worldview`),M(`always`),P(``),I(``),R(!1),B(`and_any`),H(!1),W(!1),G(``),q(!1),Y(``),b(!0)},be=e=>{let r=e.target.files?.[0];r&&(async()=>{try{let e=await ee(r),i=new Map(t.map(e=>[e.id,e])),a=new Set(t.map(e=>e.id)),o=[],s=0,c=0;if(e.books.forEach((e,t)=>{let n=i.get(e.id);if(n&&fe(n,e)){s+=1;return}let r=n?{...e,id:m(a,`${e.id}-copy`,t),createdAt:Date.now(),updatedAt:Date.now()}:{...e,id:m(a,e.id,t)};n&&(c+=1),o.push(r),i.set(r.id,r)}),o.length===0){g(s>0?`没有新增条目：这本世界书已经导入过`:`没有找到可导入的世界书条目`,`info`);return}for(let e of o)await n(e);he(o[0].category||e.name);let l=e.metadata.disabledCount>0?`，含 ${e.metadata.disabledCount} 条禁用词条`:``,u=c>0?`，${c} 条同 ID 内容不同已另存`:``,te=s>0?`，跳过 ${s} 条重复内容`:``;g(`已导入 ${o.length} 本世界书${l}${u}${te}`,`success`)}catch(e){console.error(e),g(e?.message||`世界书导入失败`,`error`)}finally{v.current&&(v.current.value=``)}})()},xe=e=>{S(e),T(e.title),D(e.content),O(e.category||``),A(e.position||`after_worldview`);let t=e.activation;M(d(t)),P(f(t?.keys)),I(f(t?.secondaryKeys)),R(t?.selective===!0),B(t?.selectiveLogic||`and_any`),H(t?.caseSensitive===!0),W(t?.matchWholeWords===!0),G(t?.scanDepth?String(t.scanDepth):``),q(!!(t?.secondaryKeys?.length||t?.selective||t?.caseSensitive||t?.matchWholeWords||t?.scanDepth)),Y(``),b(!0)},Se=async()=>{if(!w.trim()){g(`请输入标题`,`error`);return}let e=p(N);if(j===`keyword`&&e.length===0){Y(`关键词触发至少需要填写一个触发词。`),g(`请至少填写一个触发关键词`,`error`);return}let t=p(F),r={...x?.activation||{},enabled:j!==`disabled`,constant:j===`always`,selective:L&&t.length>0,selectiveLogic:z,caseSensitive:V,matchWholeWords:U};e.length>0?r.keys=e:delete r.keys,t.length>0?r.secondaryKeys=t:delete r.secondaryKeys;let i=Number.parseInt(ve,10);Number.isFinite(i)&&i>0?r.scanDepth=i:delete r.scanDepth;let a=_e.trim()||`未分类设定 (General)`;x?(await h(x.id,{title:w,content:E,category:a,position:k,activation:r}),g(`已保存 (同步至相关角色)`,`success`)):(await n({id:`wb-${Date.now()}`,title:w,content:E,category:a,position:k,activation:r,createdAt:Date.now(),updatedAt:Date.now()}),g(`新书已创建`,`success`)),b(!1)},Ce=(e,t)=>{e.stopPropagation(),S(t),Z(!0)},we=()=>{x&&(pe(x.id),Z(!1),S(null),b(!1))},Te=e=>he(me===e?null:e),Ee=e=>ge(C===e?null:e);if(y)return(0,s.jsxs)(`div`,{className:`wb-root wb-fade`,children:[(0,s.jsx)(`style`,{children:c}),(0,s.jsx)(`div`,{className:`wb-grain`}),(0,s.jsxs)(`div`,{className:`wb-cover compact sully-safe-topbar-compact`,children:[(0,s.jsx)(`button`,{className:`wb-cancel`,onClick:Q,children:`取消`}),(0,s.jsx)(`span`,{className:`wb-titletxt`,children:x?`编辑条目`:`新建条目`}),(0,s.jsx)(`button`,{className:`wb-save`,onClick:Se,children:`保存`})]}),(0,s.jsxs)(`div`,{className:`wb-body form wb-noscroll`,children:[(0,s.jsxs)(`div`,{className:`wb-field`,children:[(0,s.jsxs)(`div`,{className:`wb-label`,children:[(0,s.jsx)(`span`,{className:`cn`,children:`标题`}),(0,s.jsx)(`span`,{className:`en`,children:`Title`})]}),(0,s.jsx)(a,{className:`wb-input title`,value:w,onChange:e=>T(e.target.value),placeholder:`魔法体系、公司背景...`})]}),(0,s.jsxs)(`div`,{className:`wb-field`,children:[(0,s.jsxs)(`div`,{className:`wb-label`,children:[(0,s.jsx)(`span`,{className:`cn`,children:`分组`}),(0,s.jsx)(`span`,{className:`en`,children:`Category`})]}),(0,s.jsx)(a,{className:`wb-input cat`,value:_e,onChange:e=>O(e.target.value),placeholder:`世界观、人物、地理...`,list:`wb-category-suggestions`}),(0,s.jsx)(`datalist`,{id:`wb-category-suggestions`,children:Object.keys($).map(e=>(0,s.jsx)(`option`,{value:e},e))}),(0,s.jsx)(`p`,{className:`wb-hint`,children:`输入相同名称可自动归入已有分组。`})]}),(0,s.jsxs)(`div`,{className:`wb-field`,children:[(0,s.jsxs)(`div`,{className:`wb-label`,children:[(0,s.jsx)(`span`,{className:`cn`,children:`插入位置`}),(0,s.jsx)(`span`,{className:`en`,children:`Injection`})]}),(0,s.jsx)(`div`,{className:`wb-posgrid`,children:l.map(e=>(0,s.jsxs)(`button`,{type:`button`,onClick:()=>A(e.value),className:`wb-pos${k===e.value?` on`:``}`,children:[(0,s.jsx)(`div`,{className:`t`,children:e.cn}),(0,s.jsx)(`div`,{className:`d`,children:e.desc})]},e.value))})]}),(0,s.jsxs)(`div`,{className:`wb-field`,children:[(0,s.jsxs)(`div`,{className:`wb-label`,children:[(0,s.jsx)(`span`,{className:`cn`,children:`读取方式`}),(0,s.jsx)(`span`,{className:`en`,children:`Activation`})]}),(0,s.jsx)(`div`,{className:`wb-activation-modes`,role:`group`,"aria-label":`世界书读取方式`,children:u.map(e=>(0,s.jsx)(`button`,{type:`button`,className:`wb-activation-mode${j===e.value?` on`:``}`,"aria-pressed":j===e.value,onClick:()=>{M(e.value),Y(``)},children:e.label},e.value))}),(0,s.jsxs)(`p`,{className:`wb-hint`,children:[j===`always`&&`每次生成回复时都会读取这条设定。`,j===`keyword`&&`只有近期聊天命中触发词时，才会把这条设定发送给 AI。`,j===`disabled`&&(N.trim()?`条目不会发送给 AI；已保留 ${p(N).length} 个关键词，可在下方继续编辑。`:`保留条目，但不会把它发送给 AI。`)]}),(j===`keyword`||j===`disabled`&&!!N.trim())&&(0,s.jsxs)(s.Fragment,{children:[(0,s.jsxs)(`div`,{className:`wb-subfield`,children:[(0,s.jsx)(`label`,{className:`wb-subfield-label`,htmlFor:`wb-primary-keywords`,children:`触发关键词`}),(0,s.jsx)(`textarea`,{id:`wb-primary-keywords`,className:`wb-keywords`,value:N,onChange:e=>{P(e.target.value),Y(``)},placeholder:`合同
办公室
/顾\\s*瑾瑜/i`,"aria-invalid":!!J,"aria-describedby":`wb-primary-keywords-hint`}),(0,s.jsx)(`p`,{id:`wb-primary-keywords-hint`,className:`wb-hint${J?` error`:``}`,children:J||(j===`disabled`?`这些关键词会随条目保留；重新启用关键词触发后继续生效。`:`每行填写一个；任意一个命中即可触发。需要正则时可写成 /表达式/i。`)})]}),(0,s.jsxs)(`button`,{type:`button`,className:`wb-advanced-toggle${K?` open`:``}`,"aria-expanded":K,onClick:()=>q(e=>!e),children:[(0,s.jsxs)(`span`,{children:[(0,s.jsx)(`span`,{className:`t`,children:`高级匹配`}),` `,(0,s.jsx)(`span`,{className:`s`,children:`可选`})]}),(0,s.jsx)(`span`,{className:`chev`,"aria-hidden":`true`,children:`＋`})]}),K&&(0,s.jsxs)(`div`,{className:`wb-advanced wb-fade`,children:[(0,s.jsxs)(`div`,{className:`wb-checks`,children:[(0,s.jsxs)(`label`,{className:`wb-check`,children:[(0,s.jsx)(`input`,{type:`checkbox`,checked:V,onChange:e=>H(e.target.checked)}),(0,s.jsxs)(`span`,{className:`copy`,children:[(0,s.jsx)(`span`,{className:`t`,children:`区分大小写`}),(0,s.jsx)(`span`,{className:`d`,children:`适用于英文关键词`})]})]}),(0,s.jsxs)(`label`,{className:`wb-check`,children:[(0,s.jsx)(`input`,{type:`checkbox`,checked:U,onChange:e=>W(e.target.checked)}),(0,s.jsxs)(`span`,{className:`copy`,children:[(0,s.jsx)(`span`,{className:`t`,children:`完整单词`}),(0,s.jsx)(`span`,{className:`d`,children:`避免匹配单词片段`})]})]}),(0,s.jsxs)(`label`,{className:`wb-check`,children:[(0,s.jsx)(`input`,{type:`checkbox`,checked:L,onChange:e=>R(e.target.checked)}),(0,s.jsxs)(`span`,{className:`copy`,children:[(0,s.jsx)(`span`,{className:`t`,children:`附加条件`}),(0,s.jsx)(`span`,{className:`d`,children:`主关键词命中后继续判断`})]})]})]}),L&&(0,s.jsxs)(`div`,{className:`wb-subfield`,children:[(0,s.jsx)(`label`,{className:`wb-subfield-label`,htmlFor:`wb-secondary-keywords`,children:`附加关键词`}),(0,s.jsx)(`textarea`,{id:`wb-secondary-keywords`,className:`wb-keywords`,value:F,onChange:e=>I(e.target.value),placeholder:`月光
雨夜`}),(0,s.jsx)(`p`,{className:`wb-hint`,children:`每行一个；没有填写时会忽略附加条件。`})]}),(0,s.jsxs)(`div`,{className:`wb-advanced-grid`,children:[L&&(0,s.jsxs)(`div`,{children:[(0,s.jsx)(`label`,{className:`wb-subfield-label`,htmlFor:`wb-selective-logic`,children:`附加词规则`}),(0,s.jsx)(`select`,{id:`wb-selective-logic`,className:`wb-select`,value:z,onChange:e=>B(e.target.value),children:te.map(e=>(0,s.jsx)(`option`,{value:e.value,children:e.label},e.value))})]}),(0,s.jsxs)(`div`,{children:[(0,s.jsx)(`label`,{className:`wb-subfield-label`,htmlFor:`wb-scan-depth`,children:`扫描最近消息数`}),(0,s.jsx)(`input`,{id:`wb-scan-depth`,className:`wb-number`,type:`number`,min:`1`,inputMode:`numeric`,value:ve,onChange:e=>G(e.target.value),placeholder:`全部`})]})]})]})]})]}),(0,s.jsxs)(`div`,{className:`wb-field`,children:[(0,s.jsxs)(`div`,{className:`wb-label`,children:[(0,s.jsx)(`span`,{className:`cn`,children:`设定内容`}),(0,s.jsx)(`span`,{className:`en`,children:`Content`})]}),(0,s.jsx)(`textarea`,{className:`wb-textarea`,value:E,onChange:e=>D(e.target.value),placeholder:`在此写下详细设定，支持 Markdown...`})]})]})]});let De=t.length;return(0,s.jsxs)(`div`,{className:`wb-root wb-fade`,children:[(0,s.jsx)(`style`,{children:c}),(0,s.jsx)(`div`,{className:`wb-grain`}),(0,s.jsxs)(`div`,{className:`wb-cover sully-safe-topbar`,children:[(0,s.jsx)(`button`,{className:`wb-iconbtn`,onClick:Q,"aria-label":`返回`,children:(0,s.jsx)(oe,{})}),(0,s.jsxs)(`div`,{className:`wb-mark`,children:[(0,s.jsx)(`span`,{className:`wb-eyebrow`,children:`Lorebook · 世界设定集`}),(0,s.jsx)(`span`,{className:`wb-wordmark`,children:`世界书`})]}),(0,s.jsxs)(`div`,{className:`wb-actions`,children:[(0,s.jsxs)(`button`,{className:`wb-new`,onClick:()=>v.current?.click(),title:`导入 JSON、TXT 或 DOCX 世界书`,children:[(0,s.jsx)(ce,{}),`导入`]}),(0,s.jsxs)(`button`,{className:`wb-new`,onClick:ye,children:[(0,s.jsx)(se,{}),`新建`]})]}),(0,s.jsx)(`input`,{ref:v,"aria-label":`导入 JSON、TXT 或 DOCX 世界书`,type:`file`,accept:`.json,.txt,.docx,application/json,text/plain,application/vnd.openxmlformats-officedocument.wordprocessingml.document`,className:`hidden`,onChange:be})]}),(0,s.jsxs)(`div`,{className:`wb-body wb-noscroll`,children:[(0,s.jsxs)(`div`,{className:`wb-toc`,children:[(0,s.jsx)(`span`,{className:`l`,children:`目录`}),(0,s.jsxs)(`span`,{className:`r`,children:[De,` 则 · `,Object.keys($).length,` 类`]})]}),(0,s.jsx)(`div`,{className:`wb-rule2`}),De===0&&(0,s.jsxs)(`div`,{className:`wb-empty`,children:[(0,s.jsx)(`div`,{className:`orn`}),(0,s.jsx)(`div`,{className:`t`,children:`尚未写下任何设定`}),(0,s.jsx)(`div`,{className:`s`,children:`Begin the codex`}),(0,s.jsx)(`div`,{className:`orn`})]}),Object.entries($).map(([e,t])=>{let n=me===e;return(0,s.jsxs)(`div`,{className:`wb-rise`,children:[(0,s.jsxs)(`div`,{className:`wb-cat${n?` open`:``}`,onClick:()=>Te(e),children:[(0,s.jsx)(`span`,{className:`sign`,children:(0,s.jsx)(le,{})}),(0,s.jsx)(`span`,{className:`name`,children:e}),(0,s.jsx)(`span`,{className:`hr`}),(0,s.jsx)(`span`,{className:`num`,children:ie(t.length)})]}),(0,s.jsx)(`div`,{className:`wb-collapse${n?` open`:``}`,children:(0,s.jsx)(`div`,{children:t.map((e,t)=>{let n=C===e.id,r=ne(e.position),i=ae(e.activation);return(0,s.jsxs)(`div`,{className:`wb-plate${n?` open`:``}`,children:[(0,s.jsxs)(`div`,{className:`wb-pmain`,onClick:()=>Ee(e.id),children:[(0,s.jsx)(`div`,{className:`wb-no`,children:ie(t+1)}),(0,s.jsxs)(`div`,{className:`wb-pinfo`,children:[(0,s.jsx)(`div`,{className:`wb-ptitle`,children:e.title}),(0,s.jsxs)(`div`,{className:`wb-pmeta`,children:[(0,s.jsx)(`span`,{className:`wb-tag`,children:r.cn}),(0,s.jsx)(`span`,{className:`wb-activation-tag ${i.tone}`,children:i.label}),(0,s.jsx)(`span`,{className:`wb-date`,children:re(e.updatedAt)})]})]}),(0,s.jsxs)(`div`,{className:`wb-acts`,children:[(0,s.jsx)(`button`,{className:`wb-act`,title:`编辑`,"aria-label":`编辑 ${e.title}`,onClick:t=>{t.stopPropagation(),xe(e)},children:(0,s.jsx)(ue,{})}),(0,s.jsx)(`button`,{className:`wb-act del`,title:`删除`,"aria-label":`删除 ${e.title}`,onClick:t=>Ce(t,e),children:(0,s.jsx)(de,{})})]})]}),n&&(0,s.jsxs)(`div`,{className:`wb-pbody wb-fade`,children:[(0,s.jsx)(`div`,{className:`wb-div`}),(0,s.jsx)(`div`,{className:`wb-content`,children:e.content||(0,s.jsx)(`span`,{className:`empty`,children:`暂无内容...`})}),!!e.activation?.keys?.length&&(0,s.jsxs)(`div`,{className:`wb-keyword-preview`,children:[(0,s.jsx)(`div`,{className:`label`,children:d(e.activation)===`disabled`?`已保留关键词`:`触发关键词`}),(0,s.jsxs)(`div`,{className:`wb-keyword-chips`,children:[(e.activation?.keys||[]).map(e=>(0,s.jsx)(`span`,{className:`wb-keyword-chip`,children:e},e)),!e.activation?.keys?.length&&(0,s.jsx)(`span`,{className:`wb-keyword-chip`,children:`尚未设置`})]})]})]})]},e.id)})})})]},e)})]}),(0,s.jsx)(i,{isOpen:X,title:`删除确认`,onClose:()=>Z(!1),footer:(0,s.jsxs)(`div`,{className:`flex gap-3 w-full`,children:[(0,s.jsx)(`button`,{onClick:()=>Z(!1),className:`wb-btn ghost`,children:`取消`}),(0,s.jsx)(`button`,{onClick:we,className:`wb-btn danger`,children:`确认删除`})]}),children:(0,s.jsxs)(`div`,{className:`wb-mbody`,children:[(0,s.jsx)(`div`,{className:`e`,style:{marginBottom:6},children:`Confirm`}),`确定要删除 `,(0,s.jsxs)(`b`,{children:[`「`,x?.title,`」`]}),` 吗？`,(0,s.jsx)(`span`,{className:`warn`,children:`此操作无法撤销。`})]})})]})};export{h as default};