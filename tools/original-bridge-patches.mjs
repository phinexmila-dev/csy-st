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
    s=once(s,'Lq=new Set([i.FAQ,i.Crosstime,i.Gemini,i.ChillBoxLiarsTavern,i.ChillBoxLife])','Lq=new Set([i.FAQ,i.Crosstime,i.Gemini,i.ChillBoxLiarsTavern,i.ChillBoxLife,i.Date,i.Theater,i.StoryPhone,i.ChatGPT,i.Claude,i.BusRealtime,i.ExpressTracking,i.HotSearch,i.XhsStock,i.XhsFreeRoam])');
    s=once(s,'## Available character accounts\\n${sy(e.characters,e.char)}`,user:o','## Available character accounts\\n${sy(e.characters,e.char)}${globalThis.__csyStTag}`,user:o');
    // Ledger and local memory receive the original, online-only prompt. The marker expands only in the final approved network request.
    s=once(s,'messages:ia(At),toolRegistry:on','messages:ia(globalThis.__csyStMark(At)),toolRegistry:on');
    s=once(s,'i={messages:At,...Yt','i={messages:globalThis.__csyStMark(At),...Yt');
 }
 if(file==='assets/GroupChat-DDydbkp1.js')s=once(s,'let v=[{role:`system`,content:se},...ne.apiMessages.map(e=>({...e}))]','let v=globalThis.__csyStMark([{role:`system`,content:se},...ne.apiMessages.map(e=>({...e}))])');
 if(file==='assets/JournalApp-CzH1hMV9.js')s=once(s,'messages:[{role:`system`,content:e},{role:`user`,content:`Users Diary:', 'messages:[{role:`system`,content:e+globalThis.__csyStTag},{role:`user`,content:`Users Diary:');
 if(file==='assets/lucidDreamRuntime-CVyFNOju.js')s=once(s,'messages:[{role:`system`,content:me(e)},{role:`user`,content:pe(e)}]', 'messages:globalThis.__csyStMark([{role:`system`,content:me(e)},{role:`user`,content:pe(e)}])');
 if(file==='assets/CheckPhone-DYt4ODJ5.js')s=once(s,'return[{role:`system`,content:p},...g,{role:`user`,content:ee}]','return globalThis.__csyStMark([{role:`system`,content:p},...g,{role:`user`,content:ee}])');
 if(file==='assets/appBootstrap-IN6zlO-3.js'){
    s=once(s,'history.pushState({sullyos:!0},``),e=!1}):e=!1','history.pushState({sullyos:!0},``),e=!1}):(e=!1,globalThis.__csyStExit())');
    s=once(
        s,
        'Si=[{title:`Together`,layout:`collage`,supportsDesktopDecorations:!1,appIds:[c.Theater,c.Trajectory,c.Date,c.Game,c.NianNian,c.LoveShow,c.QuickTransmigration]},{title:`Our Story`,layout:`grid`,supportsDesktopDecorations:!0,appIds:[c.CheckPhone,c.ResidentMode,c.Room,c.Social,c.EchoRecord,c.Gallery,c.LucidDream,c.XhsFreeRoam,c.XhsStock]},{title:`Daily Life`,layout:`grid`,supportsDesktopDecorations:!1,appIds:[c.Journal,c.CollectionHall,c.Novel,c.HalfSugar,c.Accounting,c.Study,c.Bank,c.Schedule,c.BusRealtime,c.ExpressTracking,c.HotSearch,c.ChatGPT,c.Claude,c.Music,c.Zhaixinglou,c.SpecialMoments]}',
        'Si=[{title:`Together`,layout:`collage`,supportsDesktopDecorations:!1,appIds:[c.Trajectory,c.Game,c.NianNian,c.LoveShow,c.QuickTransmigration]},{title:`Our Story`,layout:`grid`,supportsDesktopDecorations:!0,appIds:[c.CheckPhone,c.ResidentMode,c.Room,c.Social,c.EchoRecord,c.Gallery,c.LucidDream]},{title:`Daily Life`,layout:`grid`,supportsDesktopDecorations:!1,appIds:[c.Journal,c.CollectionHall,c.Novel,c.HalfSugar,c.Accounting,c.Study,c.Bank,c.Schedule,c.Music,c.Zhaixinglou,c.SpecialMoments]}'
    );
    s=once(
        s,
        'ho=[{id:`trajectory`,appId:c.Trajectory,name:`轨迹`,detail:`TRACE`,widgetKey:`together_trajectory`,left:1,top:7,width:15,height:57,className:`left-[1%] top-[7%] h-[57%] w-[15%]`},{id:`date`,appId:c.Date,name:`见面`,detail:`MEET`,widgetKey:`together_date`,left:21,top:28,width:15,height:67,className:`left-[21%] top-[28%] h-[67%] w-[15%]`},{id:`trpg`,appId:c.Game,name:`TRPG`,detail:`ROLE PLAY`,widgetKey:`together_trpg`,left:42,top:17,width:15,height:58,className:`left-[42%] top-[17%] h-[58%] w-[15%]`},{id:`niannian`,appId:c.NianNian,name:`水月观`,detail:`MOON`,widgetKey:`together_niannian`,left:63,top:9,width:15,height:50,className:`left-[63%] top-[9%] h-[50%] w-[15%]`},{id:`loveshow`,appId:c.LoveShow,name:`恋综`,detail:`LOVE SHOW`,widgetKey:`together_loveshow`,left:84,top:16,width:15,height:42,className:`right-[1%] top-[16%] h-[42%] w-[15%]`}],go=[{id:`ticket`,name:`约会`,widgetKey:mo}]',
        'ho=[{id:`trajectory`,appId:c.Trajectory,name:`轨迹`,detail:`TRACE`,widgetKey:`together_trajectory`,left:4,top:10,width:18,height:56,className:`left-[4%] top-[10%] h-[56%] w-[18%]`},{id:`trpg`,appId:c.Game,name:`TRPG`,detail:`ROLE PLAY`,widgetKey:`together_trpg`,left:29,top:18,width:18,height:58,className:`left-[29%] top-[18%] h-[58%] w-[18%]`},{id:`niannian`,appId:c.NianNian,name:`水月观`,detail:`MOON`,widgetKey:`together_niannian`,left:54,top:9,width:18,height:52,className:`left-[54%] top-[9%] h-[52%] w-[18%]`},{id:`loveshow`,appId:c.LoveShow,name:`恋综`,detail:`LOVE SHOW`,widgetKey:`together_loveshow`,left:78,top:16,width:18,height:44,className:`right-[4%] top-[16%] h-[44%] w-[18%]`}],go=[]'
    );
 }
 if(file==='assets/Settings-C__XEdH9.js'){
    s=once(
        s,
        'title:`副 API 配置`,desc:`小狐助手 / 心声 / 记忆提取`},{id:`realtime`',
        'title:`副 API 配置`,desc:`小狐助手 / 心声 / 记忆提取`},{id:`tavern_memory`,iconBg:`bg-teal-100/50 text-teal-600`,icon:(0,S.jsx)(`svg`,{xmlns:`http://www.w3.org/2000/svg`,fill:`none`,viewBox:`0 0 24 24`,strokeWidth:1.5,stroke:`currentColor`,className:`w-4 h-4`,children:(0,S.jsx)(`path`,{strokeLinecap:`round`,strokeLinejoin:`round`,d:`M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25`})}),title:`酒馆记忆设置`,desc:`柏宝书 / 酒馆楼层二选一`},{id:`realtime`'
    );
    s=once(s,'{id:`native`,iconBg:`bg-cyan-100/60 text-cyan-700`,icon:(0,S.jsx)(p,{className:`h-4 w-4`,weight:`duotone`,"aria-hidden":`true`}),title:`原生能力中心`,desc:`权限 · 服务 · 事件队列 · 系统角色`},','');
    s=once(s,'J={api:t.api,tts:t.tts,','J={api:t.api,tavern_memory:globalThis.__csyStMemorySettings?.label?.()||`柏宝书`,tts:t.tts,');
    s=once(s,',realtime:b.lazy(()=>t(()=>import(`./realtime-S0TgWa2P.js`',',tavern_memory:b.lazy(()=>import(`../../src/originalTavernMemorySettings.js?v=5`)),realtime:b.lazy(()=>t(()=>import(`./realtime-S0TgWa2P.js`');
    s=once(s,',native:b.lazy(()=>t(()=>import(`./NativeRuntimeSettings-BQ-gf1W4.js`),__vite__mapDeps([73,1,5,74,36,29,75,76,43,32,77,78,28])))','');
    s=once(s,'subapi:`副 API 配置`,realtime:`实时感知`','subapi:`副 API 配置`,tavern_memory:`酒馆记忆设置`,realtime:`实时感知`');
    s=once(s,',native:`原生能力中心`','');
 }
 return s;
}
