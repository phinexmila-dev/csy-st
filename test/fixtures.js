import { EventEmitter } from 'node:events';
export function host() {
    const ctx = { characterId: 0, characters: [{ name: '苏宁', avatar: 'su.png', chat: 'A', data: { description: '{{char}} is a baker.', extensions: { world: 'shop' } } }], groupId: null, groups: [], name1: '阿夏', name2: '苏宁', userAvatar: 'summer.png',
        chatId: 'A', chatMetadata: {}, powerUserSettings: { persona_description: '陶艺师', persona_descriptions: { 'summer.png': { description: '陶艺师' } } },
        chat: [{ name: '苏宁', is_user: false, mes: 'CURRENT-FLOOR-umbrella', swipes: ['OTHER-SWIPE', 'CURRENT-FLOOR-umbrella'], swipe_id: 1 }],
        eventSource: new EventEmitter(), eventTypes: { CHAT_CHANGED: 'chat_changed', MESSAGE_SWIPED: 'message_swiped' },
        getCurrentChatId: () => ctx.chatId,
        loadWorldInfo: async name => name === 'shop' ? {entries:{0:{uid:0,constant:true,content:'WORLD-bread'}}} : {entries:{}},
        generate() { throw new Error('ST generation must never be used'); }, sendGenerationRequest() { throw new Error('ST generation must never be used'); },
        saveChat() { throw new Error('ST chat mutated'); }, saveWorldInfo() { throw new Error('ST book mutated'); },
    };
    globalThis.SillyTavern = { getContext: () => ctx };
    globalThis.STBaiBaiBook = { apiVersion: 1, pluginVersion:'1.3.5', getSnapshot: () => ({ chat: { id: ctx.chatId, groupId: ctx.groupId, characterName: ctx.name2, length: ctx.chat.length }, revision: 1, state: { location:'OFFLINE-book-shop' }, coverage:{ complete:true, missingAiFloors:[] } }), getInjectedHistory: () => ({chat:{id:ctx.chatId,groupId:ctx.groupId,characterName:ctx.name2,length:ctx.chat.length},revision:1, nodes:[], text:'OFFLINE-history', coverage:{complete:true,missingAiFloors:[]}}) };
    return ctx;
}
export function selectChat(ctx, id) { ctx.chatId = id; ctx.characters[0].chat = id; }
export const config = { mainApi: {baseUrl:'https://main.invalid/v1',model:'main-test'}, subApi:{baseUrl:'https://sub.invalid/v1',model:'sub-test'}, behavior:{enableInnerVoice:false,autoReplyOnSend:false} };
export function completion(value, model='fixture') { return Response.json({ model, choices:[{message:{content:value}}] }); }
export function mockProvider(calls) {
    return async (url,init) => {
        const body = JSON.parse(init.body); calls.push({url:String(url),body}); const u = body.messages?.at(-1).content || '';
        if (String(url).endsWith('/audio/speech')) return new Response(new Uint8Array([1,2,3]), {headers:{'content-type':'audio/mpeg'}});
        if (String(url).endsWith('/embeddings')) return Response.json({data:[{embedding:[0.6,0.8]}]});
        if (body.messages[0].content.includes('具体出场角色/NPC')) return completion('{"contacts":[{"name":"林川","persona":"同班同学，擅长摄影"}]}');
        if (body.messages[0].content.includes('线上记忆归档')) return completion('{"title":"周末约定","content":"线上约好周六通话"}');
        if (u.includes('朋友圈动态')) return completion('{"content":"今天有新面包","mood":"开心"}');
        if (u.includes('生活切片') || u.includes('未发出去') || u.includes('搜索记录')) return completion('{"notes":["买花"]}');
        if (u.includes('清醒梦') || u.includes('昨日小报')) return completion('{"title":"一封来信","content":"明早见"}');
        return completion('周六给你打电话。');
    };
}
