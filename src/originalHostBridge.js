import * as db from './db.js';
import { getActiveCharacterState, getActiveUserPersona, getRecentSTFloors, getActiveWorldInfoEntries, getSTRegexScripts, getHiddenSTFloors, getSTContext } from './stBridge.js';
import { makeThreadScope } from './phoneController.js';
import { readBaiBaiOfflineContext } from './baibaiBridge.js';
import { readMyriadKnotsOfflineContext } from './myriadKnotsBridge.js';
import { getAutonomyCharactersForScope } from './originalProactiveEngine.js';
import {
    normalizeCustomPromptsState,
    normalizePromptPreset,
    getCharBindingValue,
    resolveEffectiveCustomPrompt,
} from './originalCustomPromptEngine.js';
const bounded=(s,n)=>String(s??'').slice(0,n);
const MAX_OFFLINE_FLOOR_CHARS=200000;
const stripHtmlNoise=s=>String(s??'').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,'').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'').trim();
// This object is exposed only to the pinned local document. We never use cross-origin postMessage or forward ST credentials.
export function hostData(scope,guard){
 let stripCotEnabled=true;
 let cachedOfflineSource='baibai';
 let cachedMemoryLabel='自动检测';
 let cachedCustomPromptLabel='原生';
 function resolveAutoMemorySource(char,host,maxSummaryFloors=20){
    const summaryLimit=Number.isFinite(Number(maxSummaryFloors))?Math.max(0,Math.floor(Number(maxSummaryFloors))):20;
    const book=readBaiBaiOfflineContext(char.chatId,{expectedGroupId:char.groupId||'',expectedCharacterName:char.isGroup?'':host?.name2,expectedChatLength:host?.chat?.length,maxSummaryFloors:summaryLimit});
    const mk=readMyriadKnotsOfflineContext(char.chatId,{maxSummaryFloors:summaryLimit});
    const bookReady=Boolean(book?.available&&book.chatMatched&&book.formattedContext);
    const mkReady=Boolean(mk?.available&&mk.chatMatched&&mk.formattedContext);
    const active=bookReady?'baibai':mkReady?'myriad_knots':'st_native';
    return {book,mk,bookReady,mkReady,active};
 }
 function labelForMemory(source,active){
    if(source==='st_native')return '酒馆楼层';
    if(active==='myriad_knots')return '千千结';
    if(active==='baibai')return '柏宝书';
    return '酒馆楼层';
 }
 db.getSettings().then(s=>{
    stripCotEnabled=s?.sync?.stripChainOfThought!==false;
    cachedOfflineSource=s?.sync?.offlineSource==='st_native'?'st_native':'baibai';
    const cp=normalizeCustomPromptsState(s?.customPrompts);
    const gp=cp.presets.find(p=>p.id===cp.globalPresetId);
    cachedCustomPromptLabel=gp?gp.name:(cp.presets.length?`${cp.presets.length} 套预设`:'原生');
 }).catch(()=>{});
 async function seed(){
    guard();const char=getActiveCharacterState(),user=getActiveUserPersona();
    const [settings,contacts,extra]=await Promise.all([db.getSettings(),db.getContacts(scope),db.getCharExtra(char.charKey)]);guard();
    stripCotEnabled=settings?.sync?.stripChainOfThought!==false;
    cachedOfflineSource=settings?.sync?.offlineSource==='st_native'?'st_native':'baibai';
    const host=contacts.find(c=>c.isHostDefault), own=contacts.filter(c=>!c.isHostDefault), cards=[], groups=[], history=[];
    const card=(id,name,avatar,desc)=>({id,name,avatar:avatar||'',description:desc||'',persona:desc||'',runtimeProfile:'message'});
    function add(c,thread){cards.push(c);if(thread)history.push([c.id,thread,false]);}
    if(!char.isGroup&&!host?.hidden){add(card('st:host',host?.alias||char.name,char.avatarUrl,[char.description,char.personality,char.scenario,char.systemPrompt,extra.lifeProfile,extra.onlineExtraLore].filter(Boolean).join('\n')),scope);}
    if(char.isGroup){const members=[];for(const m of char.groupMembers){const id='st:member:'+m.avatar;members.push(id);const avatar=m.avatar?'/characters/'+encodeURIComponent(m.avatar):'';add(card(id,m.name,avatar,[m.description,m.personality,m.scenario].filter(Boolean).join('\n')));}groups.push({id:'st:group',name:char.name,members,avatar:char.avatarUrl||''});history.push(['st:group',scope,true]);}
    for(const c of own){const id='st:npc:'+c.id;const thread=makeThreadScope(scope,c.id);if(c.kind==='group'){groups.push({id,name:c.alias||c.name,members:(c.members||[]).map(v=>'st:npc:'+v),avatar:c.avatarUrl||''});history.push([id,thread,true]);}else add(card(id,c.alias||c.name,c.avatarUrl,[c.persona,c.lifeProfile,c.onlineExtraLore].filter(Boolean).join('\n')),thread);}
    const msgs=[];for(const [charId,thread,group] of history){for(const m of await db.getMessages(thread))if(['assistant','user'].includes(m.role)&&m.content)msgs.push({key:m.id,charId,group,role:m.role,content:m.content,timestamp:m.createdAt,speaker:m.meta?.speakerKey,thinking:m.meta?.thinking||'',truncated:Boolean(m.meta?.truncated)});}guard();
    return {cards,groups,messages:msgs,user:{name:user.name,bio:user.personaDescription,avatar:user.avatarUrl},api:{main:settings.mainApi,sub:settings.subApi,embedding:settings.embeddingApi}};
 }
 async function buildOfflineContextSnapshot(){
    guard();const {sync}=await db.getSettings();guard();const host=getSTContext(),char=getActiveCharacterState();
    const rawSummaryCount=Number(sync.memorySummaryFloorsCount??20);
    const summaryFloorsLimit=Math.max(0,Number.isFinite(rawSummaryCount)?Math.floor(rawSummaryCount):20);
    const wantPlugin=sync.offlineSource!=='st_native'&&sync.includeBaiBaiBook!==false;
    const auto=wantPlugin?resolveAutoMemorySource(char,host,summaryFloorsLimit):{book:null,mk:null,bookReady:false,mkReady:false,active:'st_native'};
    const sections=[];let query='';
    const bookReady=auto.bookReady||auto.mkReady;
    const activeMemorySource=auto.active;
    cachedMemoryLabel=labelForMemory(sync.offlineSource==='st_native'?'st_native':'baibai',activeMemorySource);
    if(auto.bookReady){
        const bookText=bounded(stripHtmlNoise(auto.book.formattedContext),MAX_OFFLINE_FLOOR_CHARS);
        if(bookText){query=bookText;sections.push('【柏宝书剧情摘要】\n'+bookText);}
    }else if(auto.mkReady){
        const mkText=bounded(stripHtmlNoise(auto.mk.formattedContext),MAX_OFFLINE_FLOOR_CHARS);
        if(mkText){query=mkText;sections.push('【千千结剧情记忆】\n'+mkText);}
    }
    const sendAll=Boolean(sync.sendAllStFloors);
    const rawCount=Number(sync.stRecentFloorsCount??6);
    const count=Math.max(0,Number.isFinite(rawCount)?Math.floor(rawCount):6);
    const effectiveLimit=sendAll?Infinity:count;
    const wantFloors=sync.offlineSource==='st_native'||sync.includeStRecentFloors!==false||!bookReady;
    let floorCount=0;
    if(wantFloors&&(effectiveLimit===Infinity||effectiveLimit>0)){
        const unhiddenFloors=Array.isArray(sync.phoneUnhiddenFloorsByScope?.[scope])?sync.phoneUnhiddenFloorsByScope[scope]:[];
        const regexOverrides=sync.phoneRegexOverrides&&typeof sync.phoneRegexOverrides==='object'?sync.phoneRegexOverrides:{};
        const floors=getRecentSTFloors(effectiveLimit,{
            applyRegex:sync.applyStRegex!==false,
            regexOverrides,
            unhiddenFloors,
            // Only apply prompt-level regexes (never display/HTML beautification regexes that turn prose into <style>/<div>)
            strictVisible:false,
        });
        const floorText=floors
            .map(f=>`[第${f.floor}楼] ${f.name}: ${bounded(stripHtmlNoise(f.text),MAX_OFFLINE_FLOOR_CHARS)}`)
            .filter(Boolean)
            .join('\n\n');
        floorCount=floors.length;
        if(floorText){
            query=query?`${query}\n\n${floorText}`:floorText;
            sections.push((bookReady?'【酒馆最新实时楼层（正在发生的最新主线）】\n':'【酒馆最近楼层正文】\n')+floorText);
        }
    }
    let worldInfoCount=0;
    if(sync.includeStWorldInfo!==false){
        const world=await getActiveWorldInfoEntries({queryText:query.slice(-12000)});guard();
        if(world.entries.length){
            worldInfoCount=world.entries.length;
            sections.push('相关世界书：\n'+world.entries.map(e=>bounded(stripHtmlNoise(e.content),4000)).join('\n'));
        }
    }
    guard();
    const text=sections.length
        ? '\n\n【酒馆线下剧情 · 正在发生的真实主线，请自然知情并承接，不要当成手机聊天记录】\n'+sections.join('\n\n')+'\n请以当前手机联系人的身份自然聊天，知晓上述酒馆正文进展，但不要扮演整张模拟器卡的旁白。'
        : '';
    return {
        text,
        bookUsed:bookReady,
        memorySource:activeMemorySource,
        memoryLabel:cachedMemoryLabel,
        floorCount,
        worldInfoCount,
        charLength:text.length,
    };
 }
 async function context(){
    const snap=await buildOfflineContextSnapshot();
    return snap.text;
 }
 async function previewOfflineContext(){
    return buildOfflineContextSnapshot();
 }
 async function getMemorySettings(){
    guard();
    const s=await db.getSettings();guard();
    const host=getSTContext(),char=getActiveCharacterState();
    const rawSummaryCount=Number(s.sync.memorySummaryFloorsCount??20);
    const summaryFloorsLimit=Math.max(0,Number.isFinite(rawSummaryCount)?Math.floor(rawSummaryCount):20);
    const {book,mk,active}=resolveAutoMemorySource(char,host,summaryFloorsLimit);
    const offlineSource=s.sync.offlineSource==='st_native'?'st_native':'baibai';
    cachedOfflineSource=offlineSource;
    cachedMemoryLabel=labelForMemory(offlineSource,active);
    stripCotEnabled=s.sync.stripChainOfThought!==false;

    const overrides=s.sync.phoneRegexOverrides&&typeof s.sync.phoneRegexOverrides==='object'?s.sync.phoneRegexOverrides:{};
    const regexScripts=getSTRegexScripts().map(r=>({
        id:r.id,
        scriptName:r.scriptName,
        scope:r.scope,
        findRegex:r.findRegex,
        tavernEnabled:!r.tavernDisabled,
        phoneEnabled:Object.prototype.hasOwnProperty.call(overrides,r.id)?Boolean(overrides[r.id]):!r.tavernDisabled,
        overridden:Object.prototype.hasOwnProperty.call(overrides,r.id),
    }));

    const unhiddenArr=Array.isArray(s.sync.phoneUnhiddenFloorsByScope?.[scope])?s.sync.phoneUnhiddenFloorsByScope[scope]:[];
    const unhiddenSet=new Set(unhiddenArr.map(Number));
    const hiddenFloors=getHiddenSTFloors().map(h=>({
        floor:h.floor,
        isUser:h.isUser,
        name:h.name,
        preview:h.preview,
        fullLength:h.fullLength,
        unhiddenInPhone:unhiddenSet.has(h.floor),
    }));

    const rawCount=Number(s.sync.stRecentFloorsCount??6);
    return {
        offlineSource,
        sendAllStFloors:Boolean(s.sync.sendAllStFloors),
        stRecentFloorsCount:Math.max(0,Number.isFinite(rawCount)?Math.floor(rawCount):6),
        memorySummaryFloorsCount:summaryFloorsLimit,
        includeStWorldInfo:s.sync.includeStWorldInfo!==false,
        applyStRegex:s.sync.applyStRegex!==false,
        stripChainOfThought:stripCotEnabled,
        charName:char.name||'未选择角色',
        baibaiAvailable:Boolean(book?.available),
        baibaiMatched:Boolean(book?.available&&book?.chatMatched),
        baibaiHasSummary:Boolean(book?.available&&book?.chatMatched&&book?.formattedContext),
        myriadAvailable:Boolean(mk?.available),
        myriadStatus:mk?.status||'unavailable',
        myriadMatched:Boolean(mk?.available&&mk?.chatMatched),
        myriadHasSummary:Boolean(mk?.available&&mk?.chatMatched&&mk?.formattedContext),
        myriadFloorCount:Number(mk?.floorCount||0),
        myriadCseCount:Number(mk?.cseCount||0),
        myriadPeopleCount:Number(mk?.peopleCount||0),
        activeMemorySource:offlineSource==='st_native'?'st_native':active,
        regexScripts,
        hiddenFloors,
    };
 }
 async function saveMemorySettings(patch={}){
    guard();
    const current=await db.getSettings();guard();
    const nextSync={...current.sync};
    if(patch.offlineSource==='st_native'||patch.offlineSource==='baibai'){
        nextSync.offlineSource=patch.offlineSource;
        nextSync.includeBaiBaiBook=patch.offlineSource!=='st_native';
        cachedOfflineSource=patch.offlineSource;
    }
    if(typeof patch.sendAllStFloors==='boolean'){
        nextSync.sendAllStFloors=patch.sendAllStFloors;
        if(patch.sendAllStFloors)nextSync.includeStRecentFloors=true;
    }
    if(patch.stRecentFloorsCount!==undefined){
        const n=Math.max(0,Math.floor(Number(patch.stRecentFloorsCount)||0));
        nextSync.stRecentFloorsCount=n;
        nextSync.includeStRecentFloors=nextSync.sendAllStFloors||n>0;
    }
    if(patch.memorySummaryFloorsCount!==undefined){
        const n=Math.max(0,Math.floor(Number(patch.memorySummaryFloorsCount)||0));
        nextSync.memorySummaryFloorsCount=n;
    }
    if(typeof patch.includeStWorldInfo==='boolean')nextSync.includeStWorldInfo=patch.includeStWorldInfo;
    if(typeof patch.applyStRegex==='boolean')nextSync.applyStRegex=patch.applyStRegex;
    if(typeof patch.stripChainOfThought==='boolean'){
        nextSync.stripChainOfThought=patch.stripChainOfThought;
        stripCotEnabled=patch.stripChainOfThought;
    }
    if(patch.toggleRegex&&typeof patch.toggleRegex.id==='string'){
        const prev=current.sync.phoneRegexOverrides&&typeof current.sync.phoneRegexOverrides==='object'?{...current.sync.phoneRegexOverrides}:{};
        prev[patch.toggleRegex.id]=Boolean(patch.toggleRegex.enabled);
        nextSync.phoneRegexOverrides=prev;
    }
    if(patch.resetRegexOverrides){
        nextSync.phoneRegexOverrides={};
    }
    if(patch.toggleUnhiddenFloor&&Number.isInteger(patch.toggleUnhiddenFloor.floor)){
        const map=current.sync.phoneUnhiddenFloorsByScope&&typeof current.sync.phoneUnhiddenFloorsByScope==='object'?{...current.sync.phoneUnhiddenFloorsByScope}:{};
        const set=new Set(Array.isArray(map[scope])?map[scope].map(Number):[]);
        if(patch.toggleUnhiddenFloor.unhide)set.add(patch.toggleUnhiddenFloor.floor);
        else set.delete(patch.toggleUnhiddenFloor.floor);
        map[scope]=[...set].sort((a,b)=>a-b);
        nextSync.phoneUnhiddenFloorsByScope=map;
    }
    if(Array.isArray(patch.setUnhiddenFloors)){
        const map=current.sync.phoneUnhiddenFloorsByScope&&typeof current.sync.phoneUnhiddenFloorsByScope==='object'?{...current.sync.phoneUnhiddenFloorsByScope}:{};
        map[scope]=[...new Set(patch.setUnhiddenFloors.map(Number).filter(Number.isInteger))].sort((a,b)=>a-b);
        nextSync.phoneUnhiddenFloorsByScope=map;
    }
    await db.saveSettings({sync:nextSync});
    return getMemorySettings();
 }
 async function getAgentSettings(){
    guard();
    const [s,characters]=await Promise.all([db.getSettings(),getAutonomyCharactersForScope(scope)]);
    guard();
    const auto=s.autonomy||db.DEFAULT_SETTINGS.autonomy;
    const stats=auto.runtimeStatsByScope&&typeof auto.runtimeStatsByScope==='object'?auto.runtimeStatsByScope:{};
    const enrichedChars=characters.map(c=>{
        const st=stats[`${scope}::${c.id}`]||null;
        return {
            id:c.id,
            name:c.name,
            avatar:c.avatar,
            enabled:Boolean(c.enabled),
            todayCount:st?.todayCount||0,
            lastAt:st?.lastAt||0,
            lastPreview:st?.lastPreview||'',
            lastTruncated:Boolean(st?.lastTruncated),
            lastFinishReason:st?.lastFinishReason||'',
        };
    });
    return {
        enabled:auto.enabled!==false,
        triggerOnFloorRendered:auto.triggerOnFloorRendered!==false,
        mode:auto.mode==='strategy'?'strategy':'always',
        cooldownMinutes:Math.max(0,Number(auto.cooldownMinutes??0)),
        dailyLimit:Math.max(1,Number(auto.dailyLimit??20)),
        triggerProbability:Math.min(100,Math.max(1,Number(auto.triggerProbability??100))),
        maxUnrepliedCount:Math.max(1,Number(auto.maxUnrepliedCount??5)),
        preferSubApi:Boolean(auto.preferSubApi),
        characters:enrichedChars,
    };
 }
 async function saveAgentSettings(patch={}){
    guard();
    const current=await db.getSettings();guard();
    const nextAuto={...(current.autonomy||db.DEFAULT_SETTINGS.autonomy)};
    if(typeof patch.enabled==='boolean')nextAuto.enabled=patch.enabled;
    if(typeof patch.triggerOnFloorRendered==='boolean')nextAuto.triggerOnFloorRendered=patch.triggerOnFloorRendered;
    if(patch.mode==='always'||patch.mode==='strategy')nextAuto.mode=patch.mode;
    if(patch.cooldownMinutes!==undefined)nextAuto.cooldownMinutes=Math.max(0,Math.floor(Number(patch.cooldownMinutes)||0));
    if(patch.dailyLimit!==undefined)nextAuto.dailyLimit=Math.max(1,Math.floor(Number(patch.dailyLimit)||1));
    if(patch.triggerProbability!==undefined)nextAuto.triggerProbability=Math.min(100,Math.max(1,Math.floor(Number(patch.triggerProbability)||100)));
    if(patch.maxUnrepliedCount!==undefined)nextAuto.maxUnrepliedCount=Math.max(1,Math.floor(Number(patch.maxUnrepliedCount)||1));
    if(typeof patch.preferSubApi==='boolean')nextAuto.preferSubApi=patch.preferSubApi;
    if(patch.toggleChar&&typeof patch.toggleChar.id==='string'){
        const map=nextAuto.allowedCharMap&&typeof nextAuto.allowedCharMap==='object'?{...nextAuto.allowedCharMap}:{};
        map[`${scope}::${patch.toggleChar.id}`]=Boolean(patch.toggleChar.enabled);
        nextAuto.allowedCharMap=map;
    }
    await db.saveSettings({autonomy:nextAuto});
    return getAgentSettings();
 }
 async function getCustomPromptSettings(charId=''){
    guard();
    const s=await db.getSettings();guard();
    const cp=normalizeCustomPromptsState(s.customPrompts);
    const gp=cp.presets.find(p=>p.id===cp.globalPresetId);
    cachedCustomPromptLabel=gp?gp.name:(cp.presets.length?`${cp.presets.length} 套预设`:'原生');
    return {
        ...cp,
        charBinding:charId?getCharBindingValue(cp,{scopeKey:scope,charId}):'__inherit__',
    };
 }
 async function saveCustomPromptSettings(patch={}){
    guard();
    const current=await db.getSettings();guard();
    const cp=normalizeCustomPromptsState(current.customPrompts);
    let presets=[...cp.presets];
    let globalPresetId=cp.globalPresetId;
    let applyToProactive=cp.applyToProactive;
    const charBindings={...cp.charBindings};

    if(typeof patch.applyToProactive==='boolean'){
        applyToProactive=patch.applyToProactive;
    }
    if(patch.upsertPreset&&typeof patch.upsertPreset==='object'){
        const norm=normalizePromptPreset(patch.upsertPreset);
        if(norm){
            const idx=presets.findIndex(p=>p.id===norm.id);
            if(idx>=0)presets[idx]=norm;
            else presets.unshift(norm);
            if(patch.bindNewToCharId){
                charBindings[`${scope}::${patch.bindNewToCharId}`]=norm.id;
            }
        }
    }
    if(Array.isArray(patch.importPresets)){
        for(const raw of patch.importPresets){
            const norm=normalizePromptPreset(raw);
            if(!norm)continue;
            const idx=presets.findIndex(p=>p.id===norm.id);
            if(idx>=0)presets[idx]=norm;
            else presets.unshift(norm);
        }
    }
    if(typeof patch.deletePresetId==='string'&&patch.deletePresetId){
        presets=presets.filter(p=>p.id!==patch.deletePresetId);
        if(globalPresetId===patch.deletePresetId)globalPresetId='';
        for(const [k,v] of Object.entries(charBindings)){
            if(v===patch.deletePresetId)delete charBindings[k];
        }
    }
    if(typeof patch.globalPresetId==='string'){
        globalPresetId=presets.some(p=>p.id===patch.globalPresetId)?patch.globalPresetId:'';
    }
    if(patch.setCharBinding&&typeof patch.setCharBinding.charId==='string'&&patch.setCharBinding.charId){
        const key=`${scope}::${patch.setCharBinding.charId}`;
        const val=String(patch.setCharBinding.value||'__inherit__').trim();
        if(val==='__inherit__'||val===''){
            delete charBindings[key];
            delete charBindings[patch.setCharBinding.charId];
        }else if(val==='__off__'||presets.some(p=>p.id===val)){
            charBindings[key]=val;
        }
    }

    const nextCp=normalizeCustomPromptsState({
        globalPresetId,
        applyToProactive,
        presets,
        charBindings,
        lastNativePrompt:cp.lastNativePrompt,
        lastNativePromptChar:cp.lastNativePromptChar,
        lastNativePromptAt:cp.lastNativePromptAt,
    });
    await db.saveSettings({customPrompts:nextCp});
    return getCustomPromptSettings(patch.charId||patch.setCharBinding?.charId||'');
 }
 async function recordNativePrompt({charName='',text=''}={}){
    const clean=String(text||'').trim().slice(0,40000);
    if(!clean)return;
    try{
        guard();
        const current=await db.getSettings();guard();
        const cp=normalizeCustomPromptsState(current.customPrompts);
        if(cp.lastNativePrompt===clean&&cp.lastNativePromptChar===String(charName||''))return;
        await db.saveSettings({
            customPrompts:{
                ...cp,
                lastNativePrompt:clean,
                lastNativePromptChar:String(charName||'').slice(0,80),
                lastNativePromptAt:Date.now(),
            },
        });
    }catch{}
 }
 async function resolveCustomPrompt(charInfo={}){
    guard();
    const s=await db.getSettings();guard();
    const user=getActiveUserPersona();
    const char=getActiveCharacterState();
    return resolveEffectiveCustomPrompt(s.customPrompts,{
        scopeKey:scope,
        charId:String(charInfo?.id||''),
        charName:String(charInfo?.name||char.name||''),
        userName:String(user?.name||'User'),
    });
 }
 return {seed,context,previewOfflineContext,stripCot:()=>stripCotEnabled,getMemorySettings,saveMemorySettings,getAgentSettings,saveAgentSettings,getCustomPromptSettings,saveCustomPromptSettings,recordNativePrompt,resolveCustomPrompt,memoryLabel:()=>cachedOfflineSource==='st_native'?'酒馆楼层':cachedMemoryLabel,customPromptLabel:()=>cachedCustomPromptLabel};
}
