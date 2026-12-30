// Deterministic integration points in the pinned distribution. Do not change React markup, CSS classes, SVG paths or icon maps.
function once(text,from,to){if(text.split(from).length!==2)throw Error('Original hook changed: '+from.slice(0,85));return text.replace(from,()=>to);}
export function patchBridge(file,s){
 if(['assets/core-iDpDEyES.js','assets/OSContext-BD0bsZbn.js','assets/backendClient-C8rmHHw4.js'].includes(file)){
    // Do not redistribute upstream build-time cloud credentials in any of the three bundles.
    const prod=s.match(/VITE_CSYOS_BACKEND_TOKEN:`[^`]+`/g);if(!prod?.length)throw Error('Upstream cloud defaults changed');
    s=s.replace(/VITE_CSYOS_BACKEND_TOKEN:`[^`]+`/g,'VITE_CSYOS_BACKEND_TOKEN:``');
 }
 if(file==='assets/core-iDpDEyES.js'){
    s=once(s,'function Ce(){return xe().value}','function Ce(){return ``}');s=once(s,'function x(){return Se().value}','function x(){return ``}');
 }
 if(file==='assets/pushSubscription-BKV9_ja1.js'){
    s=once(s,'let a=e.status===`fulfilled`?e.value:[],o=t.status===`fulfilled`?t.value:[]','let a=e.status===`fulfilled`?e.value.filter(globalThis.__csyStVisible):[],o=t.status===`fulfilled`?t.value.filter(globalThis.__csyStVisible):[]');
    s=once(s,'if(!f.some(e=>e.id===n.id))await E.saveCharacter(n),f=[...f,n];','if(globalThis.__csyStVisible(n)&&!f.some(e=>e.id===n.id))await E.saveCharacter(n),f=[...f,n];');
    s=once(s,'r.find(e=>e.id===n.id)?n.id:r[0].id','((r.find(e=>e.id.startsWith(`st:`))||r.find(e=>e.id===n.id)||r[0])?.id||``)');
    s=once(s,'else{await E.saveCharacter(n),f=[n];','else if(globalThis.__csyStVisible(n)){await E.saveCharacter(n),f=[n];');
 }
 if(file==='assets/OSContext-BD0bsZbn.js'){
    s=once(s,'N(t.map(xX)),n&&oe(n);','N(t.map(xX)),n&&oe({...n,avatar:n.avatar||SX(n.name||`User`)});');
    s=once(s,',{id:i.Gemini,name:`Gemini`,icon:`Gemini`,color:`blue`}],Lq=new Set',',{id:i.Gemini,name:`Gemini`,icon:`Gemini`,color:`blue`},{id:`ft_forum`,name:`论坛体`,icon:`Social`,color:`indigo`},{id:`ft_ao3`,name:`AO3`,icon:`Novel`,color:`rose`},{id:`ft_found`,name:`捡手机`,icon:`CheckPhone`,color:`emerald`}],Lq=new Set');
    s=once(s,'Lq=new Set([i.FAQ,i.Crosstime,i.Gemini,i.ChillBoxLiarsTavern,i.ChillBoxLife])','Lq=new Set([i.FAQ,i.Crosstime,i.Gemini,i.ChillBoxLiarsTavern,i.ChillBoxLife,i.Date,i.Theater,i.StoryPhone,i.ChatGPT,i.Claude,i.BusRealtime,i.ExpressTracking,i.HotSearch,i.XhsStock,i.XhsFreeRoam,i.HalfSugar,i.Accounting,i.Study,i.Bank,i.SpecialMoments])');
    s=once(s,'## Available character accounts\\n${sy(e.characters,e.char)}`,user:o','## Available character accounts\\n${sy(e.characters,e.char)}${globalThis.__csyStTag}`,user:o');
    // Ledger and local memory receive the original, online-only prompt. The marker expands only in the final approved network request.
    s=once(s,'messages:ia(At),toolRegistry:on','messages:ia(globalThis.__csyStMark(At)),toolRegistry:on');
    s=once(s,'i={messages:At,...Yt','i={messages:globalThis.__csyStMark(At),...Yt');
    s=once(s,'pn,mn=!1,hn,gn=[];if(on.tools.length>0){','pn,mn=!1,hn,gn=[];globalThis.__csyStActiveChar={id:e?.id||``,name:e?.name||``};if(on.tools.length>0){');
 }
 if(file==='assets/Chat-BmsVBrJa.js'){
    s='import{ChatSettingsPromptSection as __csyCustomPromptSection}from"../../src/originalCustomPromptSettings.js?v=20";'+s;
    s=once(s,'开启后，支持思考的模型的推理过程将显示在气泡中的可折叠区域内。`})]}),ft&&(','开启后，支持思考的模型的推理过程将显示在气泡中的可折叠区域内。`})]}),(0,J.jsx)(__csyCustomPromptSection,{charId:k?.id,charName:k?.name}),ft&&(');
 }
 if(file==='assets/GroupChat-DDydbkp1.js')s=once(s,'let v=[{role:`system`,content:se},...ne.apiMessages.map(e=>({...e}))]','let v=globalThis.__csyStMark([{role:`system`,content:se},...ne.apiMessages.map(e=>({...e}))])');
 if(file==='assets/JournalApp-CzH1hMV9.js')s=once(s,'messages:[{role:`system`,content:e},{role:`user`,content:`Users Diary:', 'messages:[{role:`system`,content:e+globalThis.__csyStTag},{role:`user`,content:`Users Diary:');
 if(file==='assets/lucidDreamRuntime-CVyFNOju.js')s=once(s,'messages:[{role:`system`,content:me(e)},{role:`user`,content:pe(e)}]', 'messages:globalThis.__csyStMark([{role:`system`,content:me(e)},{role:`user`,content:pe(e)}])');
 if(file==='assets/CheckPhone-DYt4ODJ5.js')s=once(s,'return[{role:`system`,content:p},...g,{role:`user`,content:ee}]','return globalThis.__csyStMark([{role:`system`,content:p},...g,{role:`user`,content:ee}])');
 if(file==='assets/NianNianApp-BRvN2Ix1.js')s=s.replace(/\/worldpacks\//g,'./worldpacks/');
 if(file==='assets/appBootstrap-IN6zlO-3.js'){
    // Prevent accidental mobile edge-swipe back (popstate) on Launcher from closing the phone unexpectedly
    s=once(s,'history.pushState({sullyos:!0},``),e=!1}):e=!1','history.pushState({sullyos:!0},``),e=!1}):requestAnimationFrame(()=>{history.pushState({sullyos:!0},``),e=!1})');
    s=once(
        s,
        'Si=[{title:`Together`,layout:`collage`,supportsDesktopDecorations:!1,appIds:[c.Theater,c.Trajectory,c.Date,c.Game,c.NianNian,c.LoveShow,c.QuickTransmigration]},{title:`Our Story`,layout:`grid`,supportsDesktopDecorations:!0,appIds:[c.CheckPhone,c.ResidentMode,c.Room,c.Social,c.EchoRecord,c.Gallery,c.LucidDream,c.XhsFreeRoam,c.XhsStock]},{title:`Daily Life`,layout:`grid`,supportsDesktopDecorations:!1,appIds:[c.Journal,c.CollectionHall,c.Novel,c.HalfSugar,c.Accounting,c.Study,c.Bank,c.Schedule,c.BusRealtime,c.ExpressTracking,c.HotSearch,c.ChatGPT,c.Claude,c.Music,c.Zhaixinglou,c.SpecialMoments]}',
        'Si=[{title:`Together`,layout:`collage`,supportsDesktopDecorations:!1,appIds:[c.Trajectory,c.Game,c.NianNian,c.LoveShow,c.QuickTransmigration]},{title:`Our Story`,layout:`grid`,supportsDesktopDecorations:!0,appIds:[c.CheckPhone,c.ResidentMode,c.Room,c.Social,c.EchoRecord,c.Gallery,c.LucidDream]},{title:`Daily Life`,layout:`grid`,supportsDesktopDecorations:!1,appIds:[c.Journal,c.CollectionHall,c.Novel,c.Schedule,c.Music,c.Zhaixinglou,`ft_forum`,`ft_ao3`,`ft_found`]}'
    );
    s=once(
        s,
        'ho=[{id:`trajectory`,appId:c.Trajectory,name:`轨迹`,detail:`TRACE`,widgetKey:`together_trajectory`,left:1,top:7,width:15,height:57,className:`left-[1%] top-[7%] h-[57%] w-[15%]`},{id:`date`,appId:c.Date,name:`见面`,detail:`MEET`,widgetKey:`together_date`,left:21,top:28,width:15,height:67,className:`left-[21%] top-[28%] h-[67%] w-[15%]`},{id:`trpg`,appId:c.Game,name:`TRPG`,detail:`ROLE PLAY`,widgetKey:`together_trpg`,left:42,top:17,width:15,height:58,className:`left-[42%] top-[17%] h-[58%] w-[15%]`},{id:`niannian`,appId:c.NianNian,name:`水月观`,detail:`MOON`,widgetKey:`together_niannian`,left:63,top:9,width:15,height:50,className:`left-[63%] top-[9%] h-[50%] w-[15%]`},{id:`loveshow`,appId:c.LoveShow,name:`恋综`,detail:`LOVE SHOW`,widgetKey:`together_loveshow`,left:84,top:16,width:15,height:42,className:`right-[1%] top-[16%] h-[42%] w-[15%]`}],go=[{id:`ticket`,name:`约会`,widgetKey:mo}]',
        'ho=[{id:`trajectory`,appId:c.Trajectory,name:`轨迹`,detail:`TRACE`,widgetKey:`together_trajectory`,left:4,top:7,width:18,height:57,className:`left-[1%] top-[7%] h-[57%] w-[15%]`},{id:`trpg`,appId:c.Game,name:`TRPG`,detail:`ROLE PLAY`,widgetKey:`together_trpg`,left:29,top:17,width:18,height:58,className:`left-[42%] top-[17%] h-[58%] w-[15%]`},{id:`niannian`,appId:c.NianNian,name:`水月观`,detail:`MOON`,widgetKey:`together_niannian`,left:54,top:9,width:18,height:50,className:`left-[63%] top-[9%] h-[50%] w-[15%]`},{id:`loveshow`,appId:c.LoveShow,name:`恋综`,detail:`LOVE SHOW`,widgetKey:`together_loveshow`,left:79,top:16,width:18,height:42,className:`right-[1%] top-[16%] h-[42%] w-[15%]`}],go=[]'
    );
    s=once(s,'一张图保持完整构图，只从五个长条所在的位置露出来，其他区域不会显示。','一张图保持完整构图，只从四个长条所在的位置露出来，其他区域不会显示。');
    s=once(s,'上传后预览五处裁切','上传后预览四处裁切');
    s=once(s,'五个长条各用一张图，图片会在对应长条内单独铺满。','四个长条各用一张图，图片会在对应长条内单独铺满。');
    s=once(
        s,
        ',(0,Z.jsxs)(`section`,{className:`mt-5 border-t border-slate-200 pt-5`,"aria-labelledby":`together-standalone-decoration-title`,children:[(0,Z.jsxs)(`div`,{className:`mb-3`,children:[(0,Z.jsx)(`h3`,{id:`together-standalone-decoration-title`,className:`text-sm font-black text-slate-800`,children:`约会入口`}),(0,Z.jsx)(`p`,{className:`mt-1 text-xs leading-5 text-slate-500`,children:`约会入口可单独上传图片，不受五个长条的装修模式影响。`})]}),(0,Z.jsx)(`div`,{className:`grid grid-cols-1 gap-3`,children:go.map(e=>{let t=n[e.widgetKey];return(0,Z.jsxs)(`div`,{className:`rounded-2xl border border-slate-200 bg-slate-50 p-3`,children:[(0,Z.jsx)(`div`,{className:`mx-auto flex aspect-[2/1] w-24 items-center justify-center overflow-hidden border border-white bg-white shadow-sm`,style:{clipPath:lo},children:t?(0,Z.jsx)(`img`,{src:t,alt:`${e.name}当前装饰`,className:`h-full w-full object-cover`}):(0,Z.jsx)(B,{className:`h-5 w-5 text-slate-300`,"aria-hidden":`true`})}),(0,Z.jsx)(`div`,{className:`mt-2 text-center text-xs font-bold text-slate-700`,children:e.name}),(0,Z.jsxs)(`div`,{className:`mt-2 flex items-center justify-center gap-1.5`,children:[(0,Z.jsx)(`button`,{type:`button`,className:`min-h-10 rounded-xl bg-slate-800 px-3 text-[11px] font-bold text-white active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-700`,onClick:()=>s(e.widgetKey),"aria-label":`${t?`替换`:`上传`}${e.name}装饰图片`,children:t?`替换`:`上传`}),t&&(0,Z.jsx)(`button`,{type:`button`,className:`flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-700`,onClick:()=>c(e.widgetKey),"aria-label":`清除${e.name}装饰图片`,children:(0,Z.jsx)(Ye,{className:`h-4 w-4`,"aria-hidden":`true`})})]})]},e.id)})})]})',
        ''
    );
    s=once(
        s,
        'return(0,Z.jsx)(`div`,{className:`absolute z-10 ${o.className}`,children:(0,Z.jsx)(fo,{app:u,kind:`pillar`',
        'return(0,Z.jsx)(`div`,{className:`absolute z-10 ${o.className}`,style:{left:`${o.left}%`,top:`${o.top}%`,width:`${o.width}%`,height:`${o.height}%`},children:(0,Z.jsx)(fo,{app:u,kind:`pillar`'
    );
 }
 if(file==='assets/Settings-C__XEdH9.js'){
    s=once(
        s,
        'title:`副 API 配置`,desc:`小狐助手 / 心声 / 记忆提取`},{id:`realtime`',
        'title:`副 API 配置`,desc:`小狐助手 / 心声 / 记忆提取`},{id:`tavern_memory`,iconBg:`bg-teal-100/50 text-teal-600`,icon:(0,S.jsx)(`svg`,{xmlns:`http://www.w3.org/2000/svg`,fill:`none`,viewBox:`0 0 24 24`,strokeWidth:1.5,stroke:`currentColor`,className:`w-4 h-4`,children:(0,S.jsx)(`path`,{strokeLinecap:`round`,strokeLinejoin:`round`,d:`M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25`})}),title:`酒馆记忆设置`,desc:`柏宝书 / 酒馆楼层二选一`},{id:`custom_prompt`,iconBg:`bg-indigo-100/60 text-indigo-600`,icon:(0,S.jsx)(`svg`,{xmlns:`http://www.w3.org/2000/svg`,fill:`none`,viewBox:`0 0 24 24`,strokeWidth:1.5,stroke:`currentColor`,className:`w-4 h-4`,children:(0,S.jsx)(`path`,{strokeLinecap:`round`,strokeLinejoin:`round`,d:`M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z`})}),title:`自定义聊天 Prompt`,desc:`多预设 · 全局或单角色破甲与活人文风`},{id:`realtime`'
    );
    s=once(s,'{id:`native`,iconBg:`bg-cyan-100/60 text-cyan-700`,icon:(0,S.jsx)(p,{className:`h-4 w-4`,weight:`duotone`,"aria-hidden":`true`}),title:`原生能力中心`,desc:`权限 · 服务 · 事件队列 · 系统角色`},','');
    s=once(s,'J={api:t.api,tts:t.tts,','J={api:t.api,tavern_memory:globalThis.__csyStMemorySettings?.label?.()||`柏宝书`,custom_prompt:globalThis.__csyStCustomPromptSettings?.label?.()||`原生`,tts:t.tts,');
    s=once(s,',realtime:b.lazy(()=>t(()=>import(`./realtime-S0TgWa2P.js`',',tavern_memory:b.lazy(()=>import(`../../src/originalTavernMemorySettings.js?v=20`)),custom_prompt:b.lazy(()=>import(`../../src/originalCustomPromptSettings.js?v=20`)),realtime:b.lazy(()=>t(()=>import(`./realtime-S0TgWa2P.js`');
    s=once(s,',agent:b.lazy(()=>t(()=>import(`./AgentSettings-C8d6VGgf.js`),__vite__mapDeps([71,1,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32])))',',agent:b.lazy(()=>import(`../../src/originalAgentSettings.js?v=20`))');
    s=once(s,',native:b.lazy(()=>t(()=>import(`./NativeRuntimeSettings-BQ-gf1W4.js`),__vite__mapDeps([73,1,5,74,36,29,75,76,43,32,77,78,28])))','');
    s=once(s,'subapi:`副 API 配置`,realtime:`实时感知`','subapi:`副 API 配置`,tavern_memory:`酒馆记忆设置`,custom_prompt:`自定义聊天 Prompt`,realtime:`实时感知`');
    s=once(s,',native:`原生能力中心`','');
 }
 return s;
}
