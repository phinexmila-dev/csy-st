import * as db from './db.js';
import { getActiveCharacterState, getActiveUserPersona, getRecentSTFloors, getActiveWorldInfoEntries } from './stBridge.js';
import { makeThreadScope } from './phoneController.js';
import { readBaiBaiOfflineContext } from './baibaiBridge.js';
import { getSTContext } from './stBridge.js';
const bounded=(s,n)=>String(s??'').slice(0,n);
// This object is exposed only to the pinned local document. We never use cross-origin postMessage or forward ST credentials.
export function hostData(scope,guard){
 let stripCotEnabled=true;
 db.getSettings().then(s=>{stripCotEnabled=s?.sync?.stripChainOfThought!==false;}).catch(()=>{});
 async function seed(){
    guard();const char=getActiveCharacterState(),user=getActiveUserPersona();
    const [settings,contacts,extra]=await Promise.all([db.getSettings(),db.getContacts(scope),db.getCharExtra(char.charKey)]);guard();
    stripCotEnabled=settings?.sync?.stripChainOfThought!==false;
    const host=contacts.find(c=>c.isHostDefault), own=contacts.filter(c=>!c.isHostDefault), cards=[], groups=[], history=[];
    const card=(id,name,avatar,desc)=>({id,name,avatar:avatar||'',description:desc||'',persona:desc||'',runtimeProfile:'message'});
    function add(c,thread){cards.push(c);if(thread)history.push([c.id,thread,false]);}
    if(!char.isGroup&&!host?.hidden){add(card('st:host',host?.alias||char.name,char.avatarUrl,[char.description,char.personality,char.scenario,char.systemPrompt,extra.lifeProfile,extra.onlineExtraLore].filter(Boolean).join('\n')),scope);}
    if(char.isGroup){const members=[];for(const m of char.groupMembers){const id='st:member:'+m.avatar;members.push(id);const avatar=m.avatar?'/characters/'+encodeURIComponent(m.avatar):'';add(card(id,m.name,avatar,[m.description,m.personality,m.scenario].filter(Boolean).join('\n')));}groups.push({id:'st:group',name:char.name,members,avatar:char.avatarUrl||''});history.push(['st:group',scope,true]);}
    for(const c of own){const id='st:npc:'+c.id;const thread=makeThreadScope(scope,c.id);if(c.kind==='group'){groups.push({id,name:c.alias||c.name,members:(c.members||[]).map(v=>'st:npc:'+v),avatar:c.avatarUrl||''});history.push([id,thread,true]);}else add(card(id,c.alias||c.name,c.avatarUrl,[c.persona,c.lifeProfile,c.onlineExtraLore].filter(Boolean).join('\n')),thread);}
    const msgs=[];for(const [charId,thread,group] of history){for(const m of await db.getMessages(thread))if(['assistant','user'].includes(m.role)&&m.content)msgs.push({key:m.id,charId,group,role:m.role,content:m.content,timestamp:m.createdAt,speaker:m.meta?.speakerKey});}guard();
    return {cards,groups,messages:msgs,user:{name:user.name,bio:user.personaDescription,avatar:user.avatarUrl},api:{main:settings.mainApi,sub:settings.subApi,embedding:settings.embeddingApi}};
 }
 async function context(){
    guard();const {sync}=await db.getSettings();guard();const host=getSTContext(),char=getActiveCharacterState();
    const book=sync.offlineSource!=='st_native'&&sync.includeBaiBaiBook!==false?readBaiBaiOfflineContext(char.chatId,{expectedGroupId:char.groupId||'',expectedCharacterName:char.isGroup?'':host.name2,expectedChatLength:host.chat?.length}):null;
    const sections=[];let query='';if(book?.available&&book.chatMatched&&book.formattedContext){query=bounded(book.formattedContext,14000);sections.push(query);}else if(!book?.available&&(sync.includeStRecentFloors!==false||book)){
        const floors=getRecentSTFloors(Math.min(40,Math.max(0,Number(sync.stRecentFloorsCount??6)||0))||(!book?0:6),{applyRegex:true,strictVisible:true});query=floors.map(f=>`[第${f.floor}楼] ${f.name}: ${bounded(f.text,850)}`).join('\n');if(query)sections.push(query);
    }
    if(sync.includeStWorldInfo!==false){const world=await getActiveWorldInfoEntries({queryText:query});guard();if(world.entries.length)sections.push('相关世界书：\n'+world.entries.map(e=>bounded(e.content,1200)).join('\n'));}
    guard();if(!sections.length)return '';return '\n\n【酒馆线下剧情 · 仅供本次生成参考，不是手机聊天记录】\n'+sections.join('\n\n')+'\n依照当前手机联系人的身份回复，而不是扮演整张模拟器卡的旁白。';
 }
 return {seed,context,stripCot:()=>stripCotEnabled};
}
