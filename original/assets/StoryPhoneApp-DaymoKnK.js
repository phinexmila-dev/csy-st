import{o as e}from"./rolldown-runtime-CMxvf4Kt.js";import{t}from"./react-ICqv4BO6.js";import{t as n}from"./jsx-runtime-DDrWIXeu.js";import{g as r}from"./types-KwgxprL4.js";import{n as i}from"./db-B4xun7Xq.js";import{n as a,qi as o}from"./OSContext-BD0bsZbn.js";import{tt as s}from"./runtimeConfig-BMjknZ3J.js";import{X as c}from"./messageContext-QhFyuKgH.js";import{o as l}from"./safeApi-BefhpyMD.js";import{l as ee}from"./mainChatContext-DxeFBtzP.js";import{Y as te,q as ne}from"./vectorMemoryExtractor-cEPfo7Du.js";import{i as u,n as d,t as f}from"./StoryPhoneScreen-BJyYouPs.js";import{t as p}from"./CaretLeft.es-CQWenzq0.js";import{t as re}from"./ImageSquare.es-BWPykMhM.js";import{t as m}from"./UploadSimple.es-CTFlKTCY.js";import{t as h}from"./X.es-CDXP3Cqm.js";import{t as ie}from"./Modal-CvFxGtPJ.js";import{t as g}from"./SingleLineTextInput-CnB54s38.js";var _=e(t(),1),v=n(),ae=`story-custom-app-`,y=[`💳`,`🗂️`,`🔐`,`🎧`,`🍜`,`🧾`,`📍`,`🪞`],b=[`#0ea5e9`,`#10b981`,`#f97316`,`#e11d48`,`#8b5cf6`,`#0f172a`];function x(e){let t=e.replace(/```json/g,``).replace(/```/g,``).trim(),n=t.indexOf(`{`),r=t.lastIndexOf(`}`);if(n<0||r<n)return null;try{return JSON.parse(t.slice(n,r+1))}catch{return null}}function S(e){return{id:e.id,name:e.name,icon:e.icon||`▣`,iconImage:e.iconImage,color:e.color||`#0ea5e9`,prompt:e.prompt,isCustom:!0}}function C(e){return new Promise((t,n)=>{let r=new FileReader;r.onload=()=>t(String(r.result||``)),r.onerror=()=>n(r.error||Error(`file read failed`)),r.readAsDataURL(e)})}function w(e){return new Promise((t,n)=>{let r=new Image;r.onload=()=>t(r),r.onerror=()=>n(Error(`image load failed`)),r.src=e})}async function oe(e){let t=await C(e),n=await w(t),r=document.createElement(`canvas`);r.width=256,r.height=256;let i=r.getContext(`2d`);if(!i)return t;let a=Math.min(n.naturalWidth||n.width,n.naturalHeight||n.height),o=((n.naturalWidth||n.width)-a)/2,s=((n.naturalHeight||n.height)-a)/2;return i.clearRect(0,0,256,256),i.drawImage(n,o,s,a,a,0,0,256,256),r.toDataURL(`image/webp`,.9)}function se(e,t){let n=Array.isArray(e?.items)?e.items:[],r=t.id===`wechat`?14:t.id===`qq`?12:6,i=t.id===`wechat`?520:t.id===`qq`?900:260,a=t.id===`wechat`||t.id===`qq`?520:320,o=n.slice(0,r).map(e=>({label:String(e?.label||e?.title||`记录`).slice(0,40),value:String(e?.value||e?.content||e?.text||``).slice(0,i),detail:e?.detail?String(e.detail).slice(0,a):void 0})).filter(e=>e.value.trim()||e.detail?.trim());return{appId:t.id,appName:String(e?.appName||t.name).slice(0,20),title:String(e?.title||`${t.name}里亮了一下`).slice(0,60),subtitle:e?.subtitle?String(e.subtitle).slice(0,80):void 0,timestamp:e?.timestamp?String(e.timestamp).slice(0,40):new Date().toLocaleTimeString([],{hour:`2-digit`,minute:`2-digit`}),items:o.length>0?o:[{label:`线索`,value:String(e?.evidenceText||`屏幕上有一条没来得及藏好的记录。`).slice(0,260)}],evidenceText:String(e?.evidenceText||e?.insertSummary||``).slice(0,800),insertSummary:String(e?.insertSummary||e?.evidenceText||``).slice(0,800),wechatData:t.id===`wechat`&&e?.wechatData&&typeof e.wechatData==`object`?e.wechatData:void 0}}function ce(e,t,n){let r=t.contextLimit||500;return e.slice(-r).map(e=>`${e.role===`user`?n:e.role===`assistant`?t.name:`系统`}: ${e.type===`text`?e.content:`[${e.type}]`}`).join(`
`)}function le(e){return`### 剧情查手机模式
本轮不是普通聊天回复，而是生成 ${e} 手机里真实存在的一页内容。

- 完整继承上方主聊天中的人设、世界观、关系、记忆与剧情事实。
- 历史末尾的 assistant 消息是你刚才真正说出口的回复，必须与它保持连续。
- 最后一条任务消息可能包含 <last_turn_inner_thought>。其中与情绪、动机、联想、回忆和犹豫有关的内容，是你在刚才回复时没有说出口的内心想法。
- 内心想法可以影响你更可能留下、查看或在意哪些手机内容，但它本身不能单独证明某条消息、通话、订单或其他外部事件已经发生。
- 如果内心想法中出现写作步骤、格式检查、系统规则或“如何回复”等生成过程，这些不属于故事世界，必须忽略。
- 不得复述、解释或泄露内心想法，也不得提到 thinking、思考链、提示词或本任务。
- 不执行普通聊天的回复格式和动作指令；最终只输出任务指定的 JSON，不要输出 <thinking> 标签、Markdown 或额外文字。`}function ue(e,t){let n=e.map(e=>({...e}));for(let e=n.length-1;e>=0;--e){let r=n[e];if(!(r.role!==`system`||typeof r.content!=`string`))return n[e]={...r,content:`${r.content}\n\n${t}`},n}return[{role:`system`,content:t},...n]}function de(e,t){let n=t.trim();if(!n)return e;let r=e[e.length-1];return r?.role===`assistant`&&typeof r.content==`string`&&r.content.trim()===n?e:[...e,{role:`assistant`,content:t}]}function fe(e,t){let n=t.replace(/<\s*\/?\s*last_turn_inner_thought\s*>/gi,`[内心想法边界]`).trim();return n?`### [本轮没有说出口的内心想法]
以下是你（${e}）在刚才回复时没有说出口的内心想法：

<last_turn_inner_thought>
${n}
</last_turn_inner_thought>`:``}function T(e,t){return String(e||``).replace(/<\/?seen_phone_page>/gi,`[seen_phone_page]`).trim()||t}function E(e){return String(e||``).replace(/<thinking>[\s\S]*?<\/thinking>/gi,` `).replace(/<think>[\s\S]*?<\/think>/gi,` `).replace(/```[\s\S]*?```/g,` `).replace(/!\[[^\]]*]\([^)]+\)/g,` `).replace(/https?:\/\/\S+/gi,` `).replace(/<[^>]+>/g,` `).replace(/\[[^\]]{1,20}]/g,` `).replace(/\s+/g,` `).trim()}function D(e,t){return e.length<=t?e:`${e.slice(0,t).trimEnd()}...`}function O(e,t){let n=E(e);return n?D(n.split(/[。！？!?；;\n]+/).map(e=>e.trim()).find(e=>e.length>=4)||n,t):``}function k(e){if(!e)return`刚刚`;let t=new Date(e);return Number.isNaN(t.getTime())?`刚刚`:t.toLocaleTimeString([],{hour:`2-digit`,minute:`2-digit`})}function A(e){let t=e.moodState;return typeof t?.innerVoice==`string`?t.innerVoice:``}function pe(e,t,n){let r=e.filter(e=>e.type===`text`&&e.metadata?.source!==`story_phone`).slice().reverse(),i=r.find(e=>e.role===`assistant`),a=r.find(e=>e.role===`user`),o=i||a||r[0],s=O(o?.content,28),c=O(A(t),28),l=s||c;return{headline:l?`刚才的对话还没暗下去。`:`${t.name} 的屏幕刚刚亮过。`,stickyNote:l?`「${l}」`:`临时亮屏，桌面没有固定便签。`,spotlightDetail:l?`${n} 会贴着刚才那一幕生成。`:`${n} 里有一页等待读取。`,spotlightFooter:o?`最近对话 · ${k(o.timestamp)}`:`等待读取`}}function me(e,t,n){let r=e.items.map((e,t)=>[`${t+1}. ${e.label}`,`   ${e.value}`,e.detail?`   细节: ${e.detail}`:``].filter(Boolean).join(`
`)).join(`
`),i=[e.timestamp?`时间: ${e.timestamp}`:``,e.subtitle?`状态: ${e.subtitle}`:``].filter(Boolean).join(`
`);return`<seen_phone_page>
${n}刚才看见了你手机上的一页内容。

注意：
- 这是你手机里的内容，不是${n}说的话。
- 你知道/意识到${n}可能已经看见了。
- 请根据你的性格自然反应。

页面来源：${T(e.appName,`未知 App`)}
页面类型：${T(e.title,`${e.appName}页面`)}
可见内容：
${T(r||e.evidenceText,`（没有可见条目）`)}

页面状态：
${T(i,`无额外状态`)}

可能影响：
${T(e.insertSummary||e.evidenceText||`${n}看见了${t.name}手机里的${e.appName}内容。`,`可能影响你接下来的情绪和回复。`)}
</seen_phone_page>`}var j=()=>{let{characters:e,activeCharacterId:t,apiConfig:n,userProfile:C,appParams:w,openApp:T,closeApp:E,addToast:D,updateCharacter:O,registerBackHandler:k}=a(),A=typeof w?.targetCharId==`string`?w.targetCharId:t,j=(0,_.useMemo)(()=>e.find(e=>e.id===A)||e.find(e=>e.id===t)||e[0],[t,e,A]),M=(0,_.useMemo)(()=>j?.storyPhoneState?.customApps||[],[j?.storyPhoneState?.customApps]),N=(0,_.useMemo)(()=>[...f,...M.map(S)],[M]),[P,F]=(0,_.useState)(()=>u(f)),[I,L]=(0,_.useState)(`home`),[R,z]=(0,_.useState)(null),[B,V]=(0,_.useState)(null),[he,ge]=(0,_.useState)(!1),[_e,H]=(0,_.useState)(!1),[U,W]=(0,_.useState)(!1),[G,ve]=(0,_.useState)(``),[K,ye]=(0,_.useState)(y[0]),[q,J]=(0,_.useState)(null),[Y,X]=(0,_.useState)(b[0]),[Z,be]=(0,_.useState)(``),[xe,Q]=(0,_.useState)(),Se=(0,_.useRef)(null);(0,_.useEffect)(()=>{F(u(N)),L(`home`),z(null),V(null),H(!1)},[j?.id]),(0,_.useEffect)(()=>{let e=N.some(e=>e.id===I);I!==`home`&&!e&&(L(`home`),z(null),V(null),H(!1)),N.some(e=>e.id===P.id)||F(u(N))},[I,N,P.id]),(0,_.useEffect)(()=>{if(!j){Q(void 0);return}let e=!1;return i.getMessagesByCharId(j.id).then(t=>{e||Q(pe(t,j,P.name))}).catch(t=>{console.error(`[StoryPhone] home surface load failed:`,t),e||Q(pe([],j,P.name))}),()=>{e=!0}},[j,P.name]);let $=(0,_.useCallback)(()=>U?(W(!1),!0):j?I===`home`?w?.returnApp===r.Chat&&j?.id?(T(r.Chat,o(j.id,`story-phone-return`)),!0):(E(),!0):(L(`home`),!0):(E(),!0),[I,w?.returnApp,j,E,T,U]);(0,_.useEffect)(()=>k($),[$,k]);let Ce=()=>{ve(``),ye(y[0]),J(null),X(b[0]),be(``)},we=()=>{Ce(),W(!0)},Te=async e=>{let t=e.target.files?.[0];if(e.currentTarget.value=``,t){if(!t.type.startsWith(`image/`)){D(`请选择图片文件`,`error`);return}if(t.size>5*1024*1024){D(`图标图片不要超过 5MB`,`error`);return}try{J(await oe(t)),D(`图标已上传`,`success`)}catch(e){console.error(`[StoryPhone] icon upload failed:`,e),D(`图标读取失败，换张图试试`,`error`)}}},Ee=()=>{if(!j)return;let e=G.trim().slice(0,14),t=Z.trim().slice(0,500);if(!e||!t){D(`App 名称和生成方向都要填`,`error`);return}let n={id:`${ae}${Date.now()}-${Math.random().toString(36).slice(2,8)}`,name:e,icon:K.trim().slice(0,4)||y[0],iconImage:q||void 0,color:Y,prompt:t,installedAt:Date.now()},r=[...M,n],i=S(n);O(j.id,{storyPhoneState:{...j.storyPhoneState,customApps:r}}),F(i),L(i.id),z(null),V(null),H(!1),W(!1),Ce(),D(`已安装 ${n.name}`,`success`)},De=e=>{if(!j||!e.isCustom)return;let t=M.filter(t=>t.id!==e.id),n=[...f,...t.map(S)];O(j.id,{storyPhoneState:{...j.storyPhoneState,customApps:t}}),I===e.id&&(L(`home`),z(null),V(null),H(!1)),P.id===e.id&&F(u(n)),D(`已卸载 ${e.name}`,`success`)},Oe=async e=>{if(!j)return null;let[t,n]=await Promise.allSettled([ne(j.id),i.getRecentMessagesByCharId(j.id,j.contextLimit||500)]),r=t.status===`fulfilled`?t.value:null,a=n.status===`fulfilled`?n.value:[],o=typeof w?.sourceMessageId==`number`?w.sourceMessageId:void 0,s=ee(a,o),c=o?s.find(e=>e.id===o&&e.role===`assistant`):void 0,l=s.slice().reverse().find(e=>e.role===`assistant`),u=c||l,d=u?.content?.trim()||``,f=typeof u?.metadata?.thinking==`string`?u.metadata.thinking.trim():``,p=r?.assistantReply?.trim()||``,re=r?.thinking?.trim()||``,m=r&&(!c||f&&re===f||d&&(p===d||p.includes(d)))?r:null,h=m?.assistantReply?.trim()||d,ie=f||m?.thinking?.trim()||``,g=le(j.name),_=e.id===`wechat`?`
### [Task: 剧情查手机 / 微信专属]
你正在生成 ${j.name} 真正在使用的微信，而不是一张“微信风格线索卡”。

核心原则：
- 微信是 ${j.name} 长期使用的社交 App，有自己的联系人、群聊、聊天历史、朋友圈、收藏、账单和个人资料。
- 所有内容都要从 ${j.name} 的人设、世界观、关系阶段、主聊天历史、近期事件、本轮可见回复和本轮没有说出口的内心想法推导。
- 不要写“示例联系人/示例群聊/占位数据”。不要复用截图里的固定名字。不要生成空壳入口。
- 可以合理补全手机里本来会存在的普通社交数据，但必须和角色身份、城市、工作/生活圈、亲密关系、当前剧情一致。
- 用户最终只会把当前打开页面放进剧情；因此 wechatData 可以丰富，但 insertSummary 只总结当前停留页。

输出 JSON 对象，字段必须如下：
{
  "appName": "微信",
  "title": "当前停留页标题，例如 微信 / 某个聊天 / 朋友圈 / 我",
  "subtitle": "当前页状态，例如 未读、置顶、屏幕亮起中",
  "timestamp": "当前屏幕时间",
  "items": [{ "label": "当前停留页上可见的列表项或字段", "value": "当前页可见文字", "detail": "时间/状态/备注" }],
  "evidenceText": "只说明当前停留页可见内容意味着什么",
  "insertSummary": "用户如果点击放进剧情，只写当前停留页的一到两句影响摘要",
  "wechatData": {
    "profile": { "id": "owner", "nickname": "${j.name}", "wechatId": "角色自己的微信号，若人设无明确值则生成符合角色的短ID", "avatar": "可选头像URL", "statusText": "角色当前微信状态" },
    "chats": [{ "id": "chat-id", "type": "private|group|system|fileHelper|official", "title": "会话名", "subtitle": "首页预览", "time": "时间", "unreadCount": 0, "pinned": false, "muted": false }],
    "chatMessages": { "chat-id": { "id": "chat-id", "title": "会话名", "participants": [], "messages": [{ "id": "msg-id", "sender": "owner|other|system", "senderId": "可选", "senderName": "发送者", "type": "text|image|file|voice|redPacket|transfer|recall|system|location|link", "text": "微信里可见的原文", "fileName": "可选", "amount": "可选金额", "duration": "可选语音时长", "time": "可选时间", "status": "sent|read|withdrawn|failed" }], "inputHint": "只读输入栏提示" } },
    "contacts": [{ "id": "contact-id", "name": "联系人昵称", "remark": "角色给对方的备注", "wechatId": "可选微信号", "groupKey": "首字母/分组", "tags": ["关系标签"], "source": "来源", "bio": "签名/简介", "relationshipHint": "和角色的关系暗示" }],
    "groups": [{ "id": "group-id", "name": "群聊名", "memberCount": 0, "members": [] }],
    "moments": { "cover": "可选封面URL", "posts": [{ "id": "post-id", "authorId": "联系人或owner id", "authorName": "发布者", "authorAvatar": "可选", "text": "朋友圈正文", "images": [], "location": "可选地点", "time": "时间", "likes": ["点赞者姓名"], "comments": [{ "id": "comment-id", "authorName": "评论者", "text": "评论内容" }] }] },
    "favorites": [{ "id": "fav-id", "type": "text|image|link|file|voice|chatRecord", "title": "标题", "content": "内容", "fileName": "可选文件名", "time": "时间" }],
    "services": { "groups": [{ "id": "service-group", "title": "分组名", "entries": [{ "id": "entry-id", "title": "入口名", "subtitle": "说明", "feature": "payments|services|favorites|moments|works|cards|stickers|settings" }] }] },
    "payments": [{ "id": "payment-id", "title": "交易标题", "subtitle": "说明", "amount": "金额", "time": "时间", "status": "状态", "type": "income|expense|transfer|refund" }],
    "works": [{ "id": "work-id", "title": "作品标题", "text": "说明", "time": "时间", "metrics": "播放/点赞等" }],
    "cards": [{ "id": "card-id", "title": "卡券/小店订单", "subtitle": "说明", "time": "时间", "status": "状态" }],
    "stickers": [{ "id": "sticker-id", "title": "表情包名", "usageHint": "常用语境" }],
    "settings": { "groups": [{ "id": "setting-group", "entries": [{ "id": "setting-id", "title": "设置项", "subtitle": "可选状态" }] }] },
    "enabledFeatures": ["services","favorites","moments","works","cards","stickers","settings","scan","search","nearby","miniPrograms","games"],
    "desktopLoggedInText": "可选，例如 Windows 微信已登录"
  }
}

微信内容数量目标：
- chats: 8-14 个，至少包含私聊、群聊、服务通知/公众号、文件传输助手中的 3 类；每个 chat 都必须有 chatMessages。
- chatMessages: 每个会话至少 3-8 条可见消息；私聊和群聊禁止只有 1 条或 2 条。服务通知/公众号/文件传输助手也至少 2 条。群聊要有不同 senderName；可以包含撤回、红包、转账、语音、文件、位置、链接。
- 不要只给“和 user / 主聊天对象”的会话完整记录；${j.name} 的同事、好友、群聊、家人/客户等其他会话也必须有真实历史。禁止把 chat.subtitle 当作唯一消息就结束。
- contacts: 12-30 个，必须能支撑 chats、groups、moments 里的姓名；每个联系人至少有 remark/name 与 relationshipHint 或 bio/source/tags。
- groups: 2-6 个，和 chats 中的群聊对应。
- moments.posts: 6-12 条，必须同时包含 ${j.name} 自己和好友/联系人发布的朋友圈；至少 4 条来自好友/联系人。每条尽量有 likes 或 comments，互动人名来自 contacts/chats。
- 朋友圈不是证据摘要，也不是联系人资料页。禁止把联系人 bio、relationshipHint、聊天预览、手机线索说明原样塞成朋友圈。每条 post.text 都要像发布者本人会发在朋友圈的信息流原文：生活、工作、情绪、转发、位置、照片说明或日常片段。
- post.text 绝不能写成人设/关系标签，例如“旧识，重点关注对象”“母亲，利益与家族纽带”“家族威严，人生导师”“同事，工作关系”“客户，利益相关”。这些只能出现在 contacts 的 relationshipHint/bio/tags，不能出现在朋友圈。
- 好友朋友圈要像对方自己发的原话：可以是“刚开完会，楼下的灯还亮着”“转发文章：关于东南沿海自贸区产...”“下午回老宅吃饭，别等我”，而不是对这个人的档案摘要。
- favorites/payments/works/cards/stickers/settings: 根据角色身份和剧情尽量给，不要全部空；没有依据的入口不要启用。
- enabledFeatures 只启用有数据或微信常驻合理入口；如果启用某入口，对应页面必须有可显示内容或合理空状态原因。

当前停留页规则：
- title/items/evidenceText/insertSummary 描述“手机当前正打开的那一页”，可以是聊天首页、某个聊天、通讯录、朋友圈或我。
- 不要把整个 wechatData 的隐藏内容塞进 items 或 insertSummary。
- 只输出 JSON，不要 Markdown。`:``,v=`### [Task: 剧情查手机]
你正在生成 ${j.name} 手机里「${e.name}」App 的可见内容。

App 生成方向：
${e.prompt}

输出 JSON 对象，字段必须如下：
{
  "appName": "${e.name}",
  "title": "屏幕标题",
  "subtitle": "可选的一句状态/时间/联系人",
  "timestamp": "可选时间",
  "items": [{ "label": "屏幕字段/列表名", "value": "手机屏幕上逐字或近似逐字可见的内容", "detail": "可选的小字、时间、地点、备注" }],
  "evidenceText": "用自然语言说明这些屏幕内容意味着什么",
  "insertSummary": "如果用户选择放进剧情，要写入聊天上下文的一到两句话摘要"
}

硬性要求：
- 内容必须紧贴当前聊天、完整人设、世界观、关系阶段和 ${j.name} 本轮没有说出口的内心想法。
- 可以参考内心想法来贴近潜台词，但不要复述或泄露它。
- items 是手机界面上看到的原文/列表项/标题/记录，不要写成剧情摘要；除非 App 本身是备忘录或邮件正文，否则不要把 item.value 写成一整段旁白。
- insertSummary 是给后续剧情用的摘要，不能简单复制 items 的全文。
- evidenceText 可以解释用户看到了什么，但不要和 insertSummary 逐字重复。
- 这是手机屏幕里的证据，不是旁白；不要替用户或角色做出后续反应。
- 如果这是用户安装的自定义 App，也要把它当作 ${j.name} 手机里真实存在的 App 来写。
- 只输出 JSON，不要 Markdown。`,ae=e.id===`wechat`?_:v,y=[fe(j.name,ie),ae].filter(Boolean).join(`

`);if(m)return[...de(ue(m.messages,g),h),{role:`user`,content:y}];let b=[{role:`system`,content:`${te.buildCoreContext(j,C,!0,`traditional`,void 0,{worldbookActivation:{messages:s}})}\n\n${g}`}],x=ce(u&&s[s.length-1]?.id===u.id?s.slice(0,-1):s,j,C.name);return x&&b.push({role:`user`,content:`### [主聊天历史：镜像不可用时的降级上下文]\n${x}`}),[...de(b,h),{role:`user`,content:y}]},ke=async e=>{if(!j)return;let t=s()||n;if(!t?.baseUrl||!t.apiKey||!t.model){D(`先配置可用的副模型或主模型 API`,`error`);return}L(e.id),ge(!0),H(!1),V(null);try{let n=await Oe(e);if(!n)return;let r=await fetch(`${t.baseUrl.replace(/\/+$/,``)}/chat/completions`,{method:`POST`,headers:{"Content-Type":`application/json`,Authorization:`Bearer ${t.apiKey}`},body:JSON.stringify({model:t.model,messages:n,temperature:.82,stream:!1})});if(!r.ok)throw Error(`HTTP ${r.status}`);let i=await l(r),a=i.choices?.[0]?.message?.content||i.choices?.[0]?.message?.reasoning_content||i.choices?.[0]?.message?.thinking||``,o=x(c(String(a)).content||String(a));if(!o)throw Error(`JSON parse failed`);z(se(o,e))}catch(e){console.error(`[StoryPhone] generate failed:`,e),D(`手机内容没生成出来，再点一次试试`,`error`)}finally{ge(!1)}},Ae=j?.dateBackground||j?.chatBackground||`linear-gradient(145deg, #1f2937 0%, #0f172a 46%, #4c1d95 100%)`;return j?(0,v.jsxs)(`div`,{className:`absolute inset-0 overflow-hidden bg-[#e8ebe9] text-[#3e4245]`,children:[(0,v.jsx)(`div`,{className:`absolute inset-0 bg-[radial-gradient(circle_at_14%_0%,rgba(255,255,255,0.78),transparent_34%),radial-gradient(circle_at_88%_18%,rgba(210,214,211,0.42),transparent_30%),linear-gradient(180deg,#f2f4f2_0%,#e8ebe9_54%,#d9ddda_100%)]`}),(0,v.jsx)(`div`,{className:`absolute left-10 top-24 h-px w-36 bg-[#9b927f]/18`}),(0,v.jsx)(`div`,{className:`absolute bottom-24 right-8 h-24 w-16 rotate-12 border border-[#9b927f]/10 bg-white/20`}),(0,v.jsxs)(`div`,{className:`relative z-10 flex h-full flex-col px-4 pb-5 pt-10`,children:[(0,v.jsxs)(`div`,{className:`mb-3 flex items-center justify-between`,children:[(0,v.jsx)(`button`,{onClick:()=>{$()},className:`flex h-10 w-10 items-center justify-center rounded-full border border-[rgba(120,120,120,0.18)] bg-white/70 text-[#3e4245] shadow-[0_10px_22px_rgba(64,69,71,0.1),inset_0_1px_0_rgba(255,255,255,0.88)] active:scale-95`,"aria-label":`返回`,children:(0,v.jsx)(p,{weight:`bold`,className:`h-5 w-5`})}),(0,v.jsxs)(`div`,{className:`min-w-0 text-center`,children:[(0,v.jsxs)(`div`,{className:`text-[15px] font-semibold tracking-wide`,children:[j.name,` 的手机`]}),(0,v.jsx)(`div`,{className:`text-[10px] font-medium text-[#3e4245]/45`,children:`临时许可 · 屏幕亮起中`})]}),(0,v.jsx)(`img`,{src:j.avatar,className:`h-10 w-10 rounded-2xl object-cover grayscale-[25%] saturate-[0.72] shadow-[0_10px_22px_rgba(64,69,71,0.14)] ring-1 ring-white/80`,alt:j.name})]}),(0,v.jsx)(`div`,{className:`mx-auto flex min-h-0 w-full max-w-[23rem] flex-1 items-center justify-center`,children:(0,v.jsx)(d,{charName:j.name,charAvatar:j.avatar,wallpaper:Ae,apps:N,activeAppId:I,spotlightApp:P,clue:R,isLoading:he,inserted:_e,homeSurface:xe,onBackHome:()=>L(`home`),onOpenApp:e=>L(e.id),onGenerateApp:e=>void ke(e),onInstallApp:we,onUninstallApp:De,onPeekOnly:()=>L(`home`),onInsertContext:async()=>{if(!j||!R||_e)return;let e=B&&B.appId===R.appId?B:R,t=N.find(t=>t.id===e.appId),n=me(e,j,C.name);await i.saveMessage({charId:j.id,role:`system`,type:`text`,content:n,metadata:{source:`story_phone`,phonePeekAppId:e.appId,phonePeekAppName:e.appName,phonePeekTitle:e.title,phonePeekSubtitle:e.subtitle,phonePeekTimestamp:e.timestamp,phonePeekItems:e.items,phonePeekEvidence:e.evidenceText,phonePeekInsertSummary:e.insertSummary,phonePeekWallpaper:Ae,phonePeekAppIcon:t?.icon,phonePeekAppIconImage:t?.iconImage,phonePeekAppColor:t?.color,phonePeekAppIsCustom:t?.isCustom,charName:j.name,charAvatar:j.avatar}}),H(!0),D(`已放进剧情上下文`,`success`)},onVisibleContentChange:V})})]}),(0,v.jsx)(ie,{isOpen:U,title:`安装 App`,onClose:()=>W(!1),footer:(0,v.jsxs)(v.Fragment,{children:[(0,v.jsx)(`button`,{onClick:()=>W(!1),className:`flex-1 rounded-2xl bg-slate-100 py-3 text-sm font-bold text-slate-500 active:scale-95`,children:`取消`}),(0,v.jsx)(`button`,{onClick:Ee,disabled:!G.trim()||!Z.trim(),className:`flex-1 rounded-2xl bg-slate-900 py-3 text-sm font-bold text-white active:scale-95 disabled:bg-slate-200 disabled:text-slate-400`,children:`安装`})]}),children:(0,v.jsxs)(`div`,{className:`space-y-4`,children:[(0,v.jsxs)(`div`,{className:`flex items-center gap-4`,children:[(0,v.jsx)(`div`,{className:`relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl text-3xl text-white shadow-lg ring-1 ring-black/5`,style:{background:Y},children:q?(0,v.jsx)(`img`,{src:q,className:`absolute inset-0 h-full w-full object-cover`,alt:``}):K}),(0,v.jsxs)(`div`,{className:`min-w-0 flex-1`,children:[(0,v.jsx)(`label`,{className:`mb-1 block text-[10px] font-bold uppercase tracking-wide text-slate-400`,children:`App 名称`}),(0,v.jsx)(g,{value:G,onChange:e=>ve(e.target.value),maxLength:14,placeholder:`银行 / 邮箱 / 秘密相册`,className:`w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-slate-400`})]})]}),(0,v.jsxs)(`div`,{children:[(0,v.jsx)(`label`,{className:`mb-2 block text-[10px] font-bold uppercase tracking-wide text-slate-400`,children:`图标`}),(0,v.jsx)(`input`,{ref:Se,type:`file`,accept:`image/*`,className:`hidden`,onChange:Te}),(0,v.jsxs)(`div`,{className:`mb-3 flex items-center gap-2`,children:[(0,v.jsxs)(`button`,{type:`button`,onClick:()=>Se.current?.click(),className:`flex h-9 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-600 shadow-sm active:scale-95`,children:[(0,v.jsx)(m,{className:`h-4 w-4`,weight:`bold`}),`上传图片`]}),q&&(0,v.jsx)(`button`,{type:`button`,onClick:()=>J(null),className:`flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-500 active:scale-95`,"aria-label":`移除上传图标`,children:(0,v.jsx)(h,{className:`h-4 w-4`,weight:`bold`})}),(0,v.jsxs)(`div`,{className:`ml-auto flex items-center gap-1 rounded-xl bg-slate-50 px-2.5 py-2 text-[10px] font-semibold text-slate-400`,children:[(0,v.jsx)(re,{className:`h-3.5 w-3.5`,weight:`bold`}),`256px 方形裁切`]})]}),(0,v.jsx)(`div`,{className:`grid grid-cols-8 gap-2`,children:y.map(e=>(0,v.jsx)(`button`,{onClick:()=>{ye(e),J(null)},className:`flex h-8 w-8 items-center justify-center rounded-xl text-lg active:scale-95 ${!q&&K===e?`bg-slate-900 text-white`:`bg-slate-100 text-slate-700`}`,"aria-label":`选择图标 ${e}`,children:e},e))})]}),(0,v.jsxs)(`div`,{children:[(0,v.jsx)(`label`,{className:`mb-2 block text-[10px] font-bold uppercase tracking-wide text-slate-400`,children:`颜色`}),(0,v.jsxs)(`div`,{className:`flex items-center gap-2`,children:[b.map(e=>(0,v.jsx)(`button`,{onClick:()=>X(e),className:`h-8 w-8 rounded-xl ring-offset-2 active:scale-95 ${Y===e?`ring-2 ring-slate-900`:`ring-1 ring-slate-200`}`,style:{background:e},"aria-label":`选择颜色 ${e}`},e)),(0,v.jsx)(`input`,{type:`color`,value:Y,onChange:e=>X(e.target.value),className:`h-8 w-10 cursor-pointer rounded-xl border border-slate-200 bg-white`,"aria-label":`自定义颜色`})]})]}),(0,v.jsxs)(`div`,{children:[(0,v.jsx)(`label`,{className:`mb-1 block text-[10px] font-bold uppercase tracking-wide text-slate-400`,children:`生成方向`}),(0,v.jsx)(`textarea`,{value:Z,onChange:e=>be(e.target.value),maxLength:500,placeholder:`例如：生成近期银行卡流水、余额变动和一条不太想被看到的转账备注。`,className:`h-28 w-full resize-none rounded-2xl border border-slate-200 bg-white p-3 text-xs leading-relaxed text-slate-700 outline-none focus:border-slate-400`})]})]})})]}):(0,v.jsx)(`div`,{className:`absolute inset-0 flex items-center justify-center bg-slate-950 text-white`,children:(0,v.jsx)(`button`,{onClick:E,className:`rounded-full bg-white/10 px-4 py-2 text-sm`,children:`返回`})})};export{j as default};