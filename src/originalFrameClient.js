// Idempotent migration into the original CSY DB. The legacy, account-bound data is left untouched.
export async function syncOriginalData(db,{cards,groups,user,messages,api},store){
 const hasMoved=store.getItem('csy-st-api-migrated');if(!hasMoved){
    const seed=(key,value)=>{if(store.getItem(key)==null)store.setItem(key,typeof value==='string'?value:JSON.stringify(value));};
    if(api.main?.baseUrl&&api.main?.model)seed('os_api_config',api.main);
    if(api.sub?.baseUrl&&api.sub?.model)seed('os_sub_api_config',api.sub);
    if(api.embedding?.enabled&&api.embedding.baseUrl){seed('embedding_base_url',api.embedding.baseUrl);seed('embedding_model',api.embedding.model);if(api.embedding.apiKey)seed('embedding_api_key',api.embedding.apiKey);}
    seed('csy-st-api-migrated','1');
 }
 const now=Date.now();
 // Purge the upstream default demo character ("Sully") so only the user's real Tavern/custom characters appear.
 if(typeof db.deleteCharacter==='function'){try{await db.deleteCharacter('preset-sully-v2');}catch{}}
 for(const card of cards){const old=await db.getCharacterById(card.id);await db.saveCharacter({createdAt:now,...old,...card,avatar:card.avatar||old?.avatar||''});}
 const oldGroups=await db.getGroups();for(const group of groups)await db.saveGroup({createdAt:now,...oldGroups.find(g=>g.id===group.id),...group});
 const me=await db.getUserProfile()||{};await db.saveUserProfile({...me,...user,avatar:user.avatar||me.avatar||''});
 // Use the native store's own backend-id de-duplication, including after an interrupted migration.
 for(const m of messages){const record={charId:m.group?(m.role==='user'?'user':(cards.find(c=>c.id==='st:npc:'+m.speaker||c.id==='st:member:'+m.speaker)?.id||groups.find(g=>g.id===m.charId)?.members[0]||m.charId)):m.charId,...m.group?{groupId:m.charId}:{},role:m.role,type:'text',content:m.content,timestamp:m.timestamp,metadata:{backendMessageId:'csy-st-v1:'+m.key,...(m.thinking?{thinking:m.thinking}:{}),...(m.truncated?{truncated:true}:{})}};await db.saveMessageOnceByBackendId(record);}
}
