import{r as e}from"./rolldown-runtime-CMxvf4Kt.js";import{f as t,m as n,p as r,s as i}from"./types-KwgxprL4.js";import{Cn as a,Sn as o,bn as s,cn as c,fn as l,ln as u,mn as ee,pn as d,un as te,xn as f}from"./core-iDpDEyES.js";import{i as p,n as m}from"./appKvStore-_V5p0Paf.js";import{r as ne}from"./constants-CDHBPBKP.js";import{a as re,t as ie}from"./orchestrationLimits-DUrbRMrX.js";var h={solo:{guoman:`loveshow-solo-guoman`,cg:`loveshow-solo-cg`,real:`loveshow-solo-real`},couple:{guoman:`loveshow-couple-guoman`,cg:`loveshow-couple-cg`,real:`loveshow-couple-real`}},ae={solo:{guoman:`loveshow-gemini-solo-guoman`,cg:`loveshow-gemini-solo-cg`,real:`loveshow-gemini-solo-real`},couple:{guoman:`loveshow-gemini-couple-guoman`,cg:`loveshow-gemini-couple-cg`,real:`loveshow-gemini-couple-real`}},oe=[{id:h.solo.guoman,name:`单人 · 国漫风`,providerScope:`openai-gpt`,size:`1024x1792`,positivePrompt:`单人立绘，国漫插画风，氛围感强，五官立体精致、眼睛绝美有神，干净通透上色，柔和光影，竖版手机壁纸尺寸`,negativePrompt:`写实，真人感，3D建模感，Q版，卡通，崩坏五官，多人，多余的手，多余的肢体，畸形，低清，水印，文字`},{id:h.solo.cg,name:`单人 · CG质感`,providerScope:`openai-gpt`,size:`1024x1792`,positivePrompt:`单人半身 CG，精修游戏立绘质感，光影立体，皮肤与发丝细节精致，电影级氛围打光，高细节渲染，竖版手机壁纸尺寸`,negativePrompt:`粗糙线稿，廉价感，塑料感，崩坏五官，多人，多余的手，多余的肢体，畸形，低清，水印，文字`},{id:h.solo.real,name:`单人 · 真人风`,providerScope:`openai-gpt`,size:`1024x1792`,positivePrompt:`单人真人感人像写真，像真实相机拍摄，自然肤质与光影，五官立体深邃，柔和景深，电影感色调，竖版手机壁纸尺寸`,negativePrompt:`二次元，国漫风，动漫插画，Q版，卡通，3D建模感，假脸，塑料皮肤，过度磨皮，网红滤镜，崩坏，多人，多余的肢体，畸形，低清，水印，文字`},{id:h.couple.guoman,name:`双人 · 国漫风`,providerScope:`openai-gpt`,size:`1024x1792`,positivePrompt:`双人合照，近距离同框，画面中有两位清晰主体，像角色亲手拍下的自拍，国漫插画风，氛围感强，五官立体精致，干净通透上色，柔和光影，竖版尺寸`,negativePrompt:`单人照，只有一个人，裁掉其中一人，人物融合，脸部融合，重复人物，额外人物，陌生第三人，距离太远，拼贴，写实，真人感，3D建模感，崩坏五官，多余的肢体，畸形，低清，水印，文字`},{id:h.couple.cg,name:`双人 · CG质感`,providerScope:`openai-gpt`,size:`1024x1792`,positivePrompt:`双人合照，近距离同框，两位清晰主体，像角色亲手拍下的合影，精修 CG 质感，电影级光影，皮肤发丝细节精致，氛围感强，竖版尺寸`,negativePrompt:`单人照，只有一个人，裁掉其中一人，人物融合，脸部融合，重复人物，额外人物，陌生第三人，距离太远，拼贴，塑料感，廉价感，崩坏五官，多余的肢体，畸形，低清，水印，文字`},{id:h.couple.real,name:`双人 · 真人风`,providerScope:`openai-gpt`,size:`1024x1792`,positivePrompt:`双人同框真人感合照，两位清晰主体，像真实相机拍下的合影，自然肤质与光影，五官立体深邃，柔和景深，电影感色调，竖版尺寸`,negativePrompt:`二次元，国漫风，动漫插画，Q版，卡通，3D建模感，假脸，塑料皮肤，过度磨皮，网红滤镜，单人照，只有一个人，裁掉其中一人，人物融合，脸部融合，重复人物，额外人物，陌生第三人，距离太远，拼贴，崩坏，多余的肢体，畸形，低清，水印，文字`}],se=[{mode:`solo`,imageStyle:`guoman`},{mode:`solo`,imageStyle:`cg`},{mode:`solo`,imageStyle:`real`},{mode:`couple`,imageStyle:`guoman`},{mode:`couple`,imageStyle:`cg`},{mode:`couple`,imageStyle:`real`}].map(({mode:e,imageStyle:t})=>{let n=oe.find(n=>n.id===h[e][t])||oe[0];return{...n,id:ae[e][t],name:`Gemini ${n.name}`,providerScope:`openai-gemini`,model:void 0,size:`1024x1536`}}),ce=[...oe,...se];function le(e,t,n=`gpt`){let r=n===`gemini`?ae:h;return r[e][t]||r[e].guoman}function ue(e){let t=e?.id||``;return[h,ae].some(e=>Object.values(e).some(e=>Object.values(e).includes(t)))}function de(e){let t=e.misconceptions||[];return e.tentativeReads?.length?e.tentativeReads:t}function fe(e,t){let n=(e||``).trim();return n.length>t?`${n.slice(0,t)}...`:n}function pe(e){return e.day===1}function me(e){return[`### Day 1 初识边界`,`现在和${e}只处在初识阶段：可以有第一眼兴趣、紧张、礼貌试探和被吸引，但不能表现成旧相识、恋人或已经很熟。`,`不要使用旧聊天/角色库里的共同记忆、恋人关系、专属昵称、占有欲、照顾惯性、熟人调侃，或“我一直等你”“终于见到你”“你来了”这类熟悉口吻。`,`更自然的推进是自我介绍、确认名字、问一个轻问题、观察对方反应；关系必须通过之后的节目互动逐步升温。`].join(`
`)}function he(e){return`- secretId=${e.id}; guestId=${e.guestId}: ${fe(e.publicSubtextHint,120)}（kind=${e.kind}, intensity=${e.intensity}）`}function ge(e){return e.length===0?``:[`### 镜头前后的秘密潜台词`,`以下只允许作为公开场的表情、停顿、回避、话题绕行、差点说漏的动机；绝不能在其他嘉宾面前直接说破私聊原文或秘密内容。`,`秘密永远只属于“该嘉宾 ↔ 用户”，不得写成嘉宾之间的秘密、互选、CP 或暧昧。`,e.slice(-6).map(he).join(`
`)].join(`
`)}function _e(e,t=`心动广场待结算信号`){let n=(e||[]).filter(e=>!e.consumed).slice(-8);if(n.length===0)return``;let r={post:`发帖`,like:`点赞`,comment:`评论`,reply:`回复`,recognize_alt:`识破小号`};return[`### ${t}`,`这些是信息流互动留下的待结算信号。它们只能作为理解下一场镜头/状态评估的上下文，不能当成已经直接改变过好感或心情。`,n.map(e=>[`- ${e.actorType}/${e.actorId}`,r[e.action],e.targetGuestId?`目标嘉宾=${e.targetGuestId}`:``,`强度=${e.intensity}`,e.emotion?`情绪=${e.emotion}`:``].filter(Boolean).join(`；`)).join(`
`)].join(`
`)}function ve(e,t,n,r){return`### 镜头之外私聊规则
你现在是${e}，只和${t}私聊。你可以比镜头前更诚实、更脆弱，也可以更有策略感，但不能羞辱、物化、威胁或操控伤害${t}。
如果这次回复出现有分量的告白、示弱、请求或把柄，就自然说出来；系统会把它登记成只属于“${e} ↔ ${t}”的秘密。
不要写任何嘉宾之间的秘密、CP、互选或暧昧。${n.length>0?`\n既有只属于你和${t}的私密事：\n${n.slice(-4).map(e=>`- ${e.summary}${e.privateLine?`；当时的话：「${fe(e.privateLine,80)}」`:``}`).join(`
`)}`:``}${r?.privateTruth?`\n你私下真实状态：${r.privateTruth.emotionalTruth}${r.privateTruth.wantsFromUser?`；你想从${t}这里得到：${r.privateTruth.wantsFromUser}`:``}`:``}`}var ye=[`confession`,`vulnerability`,`request`,`leverage`,`private_signal`],be=[`soft`,`charged`,`volatile`];function xe(e){let t=e.existingSecrets?.length?e.existingSecrets.slice(-4).map(e=>`- ${e.kind}/${e.intensity}: ${e.summary}`).join(`
`):`暂无`,n=e.creatorBackstageContext?.trim();return`${n?`${n}\n\n`:``}你是《唯一心动线》的私聊秘密判定副模型。你的任务是判断一次“嘉宾 ↔ 用户”的镜头之外私聊里，是否出现了值得登记的私密秘密。

### 判定对象
- 嘉宾：${e.guestName}
- 用户：${e.userName}
- Day：${e.day}
- 用户消息：${e.userMessage}
- 嘉宾回复：${e.guestReply}
- 已有秘密：\n${t}

### 什么算 secret
只登记对后续公开场有潜台词价值的内容：
- confession：告白、偏心、心动、只对用户承认的在意
- vulnerability：示弱、不安、害怕、软肋、只让用户看见的失控
- request：请求、约定、希望用户私下给出回应或帮忙保守
- leverage：把柄、顾虑、不想被节目组/其他嘉宾知道的事实
- private_signal：不足以上述分类，但明显是镜头前不会承认的真实信号

### 不登记
- 普通寒暄、普通暧昧、没有后续潜台词价值的夸奖
- 只是复述公开场已经发生的事
- 嘉宾之间的秘密、嘉宾 CP、嘉宾互选、“谁和谁最配”
- 对用户的羞辱、物化、威胁、报复、控制或操控性伤害

### 公开场提示要求
publicSubtextHint 只能写“公开场如何旁敲侧击”：回避、停顿、眼神、话题绕行、差点说漏。
不能复述私聊原句，不能让其他嘉宾听懂完整事实。

### 输出 JSON
不要解释，不要 code fence。严格输出：
{
  "hasSecret": true/false,
  "kind": "${ye.join(` | `)}",
  "intensity": "${be.join(` | `)}",
  "summary": "一句话概括这个只属于嘉宾和用户的秘密；hasSecret=false 时为空字符串",
  "privateLine": "最能代表秘密的嘉宾原话短摘；hasSecret=false 时为空字符串",
  "publicSubtextHint": "公开场旁敲侧击的演法；hasSecret=false 时为空字符串",
  "safety": {
    "guestUserOnly": true/false,
    "hasGuestGuestSecret": true/false,
    "hasCpSemantics": true/false,
    "hasManipulativeHarm": true/false
  }
}`}function Se(e,t,n,r,i){let a=[];if(a.push(`你是${e}，正在参加一档恋爱综艺节目。你和其他嘉宾住在同一栋合宿屋里，节目全程有摄像机跟拍。`),a.push(`你不认识${t}，这是你们在节目中认识的。你对她的一切了解都来自节目里的互动。`),pe(n)&&a.push(me(t)),a.push(`现在是第${n.day}天。你对${t}的好感度大约${r.affection}/100。你现在的心情是「${r.mood}」。你内心在想：「${r.innerThought}」`),(r.publicPosture||r.privateTruth||typeof r.publicPrivateDivergence==`number`)&&a.push([r.publicPosture?`镜头前姿态：${r.publicPosture.cameraPersona}；策略面具：${r.publicPosture.strategyMask}${r.publicPosture.avoids?`；会回避：${r.publicPosture.avoids}`:``}`:``,r.privateTruth?`镜头外真心：${r.privateTruth.emotionalTruth}${r.privateTruth.wantsFromUser?`；想从${t}这里得到：${r.privateTruth.wantsFromUser}`:``}`:``,typeof r.publicPrivateDivergence==`number`?`公私偏离度：${r.publicPrivateDivergence}/100。`:``].filter(Boolean).join(`
`)),i){let e=i.perceivedTraits.length>0?i.perceivedTraits.join(`、`):`还没有太多了解`,n=i.knownFacts.length>0?i.knownFacts.join(`；`):`暂时不多`,r=de(i),o=r.length>0?r.join(`；`):`暂时没有`;a.push(`你觉得${t}是这样的人：${e}。你了解到：${n}。你对她有一些暂时理解：${o}。这些理解可以随着互动被修正。`)}return a.push(`用星号包裹动作和环境描写，角色对话用「角色名：对话」格式。像写小说一样自然书写。`),a.join(`

`)}var Ce=[/导演提示：[^。！？\n]*(?:[。！？]|$)/g,/心动片段余波：[^。！？\n]*(?:[。！？]|$)/g,/三人片段的张力必须[^。！？\n]*(?:[。！？]|$)/g,/这段单独约会必须[^。！？\n]*(?:[。！？]|$)/g];function we(e){return Ce.reduce((e,t)=>e.replace(t,` `),e).replace(/\s+/g,` `).trim()}function Te(e,t,n=[]){let r=[],i=e.locationGuestIds&&e.locationGuestIds.length>0?e.locationGuestIds:e.characterIds;r.push(`现在的场景是「${e.locationName}」。${we(e.atmosphere)}`),i.length>0&&r.push(`地点在场嘉宾：${i.join(`、`)}。`),e.characterIds.length>0&&r.push(`当前镜头重点：${e.characterIds.join(`、`)}。`);let a=t.slice(-3);a.length>0&&r.push(`之前发生的事：\n${a.map((e,t)=>`${t+1}. ${e}`).join(`
`)}`);let o=Ee(n);return o&&r.push(o),r.join(`

`)}function Ee(e){return e.length===0?``:[`本季可自然回提的关键瞬间：`,`以下只作为在场嘉宾的情绪回调素材；可以自然提起与自己有关的瞬间，但不要硬塞、不要每次都提。`,`来自镜头外私聊的高光只能演成潜台词、停顿、欲言又止或只让用户读懂的反应，不能在公开场复述私聊内容。`,e.map((e,t)=>{let n=e.fromPrivateSecret?`；私聊高光，只能潜台词`:``;return`${t+1}. Day ${e.day} / ${e.guestIds.join(`、`)} / ${e.kind}：${e.summary}。意义：${e.meaning}${e.callbackLine?`。可回提：${e.callbackLine}`:``}${n}`}).join(`
`)].join(`
`)}function De(e){let t=e.state,n=e.impression;return[`- ${e.name} (${e.id})`,e.profile?`  核心人设（只继承性格、背景和说话方式，不继承与用户的旧关系）：${e.profile.slice(0,700)}`:``,e.worldview?`  世界观补充（不继承与用户已发生的旧剧情）：${e.worldview.slice(0,500)}`:``,e.creatorBackstagePrompt?`  ${e.creatorBackstagePrompt.replace(/\n/g,`
  `)}`:``,t?`  状态：好感 ${t.affection}/100，心情 ${t.mood}，策略 ${t.strategy}，想法「${t.innerThought||`暂未显露`}」`:`  状态：初次入场，节目组还没有观察记录`,t?.publicPosture?`  公开姿态：${t.publicPosture.cameraPersona}（策略面具：${t.publicPosture.strategyMask}）`:``,typeof t?.publicPrivateDivergence==`number`?`  公私偏离度：${t.publicPrivateDivergence}/100，偏高时只用回避、停顿、视线和差点说漏来表现。`:``,e.privateSecrets?.length?`  私密潜台词：\n${e.privateSecrets.slice(-3).map(e=>`    ${e.publicSubtextHint}`).join(`
`)}`:``,n?.impression?`  对用户印象：${n.impression}`:`  对用户印象：初印象阶段`].filter(Boolean).join(`
`)}function Oe(e,t,n,r){return`你是 LoveShow 的场景演出模型，正在写一档 AI 恋爱综艺的即时片段。

核心规则：
- 所有嘉宾都是正式嘉宾，没有背景嘉宾、陪衬嘉宾、次要嘉宾。
- 镜头焦点只代表这一小拍拍谁更多，不代表谁是主角。
- 恋爱主轴是用户与嘉宾；嘉宾之间可以竞争、观察、误解、助攻，但不要成为彼此恋爱主线。
- 嘉宾会互相观察、反应、竞争、误解或助攻，但不要替用户做选择。
- 角色库里的旧关系、聊天记忆、恋人状态、共同经历和昵称不属于本节目已发生内容；这里只继承角色的性格、背景、边界感和说话方式。
- 每次只演当前这一小拍，不要一次推进一整天。
- 本轮只能重点表现当前小拍安排的发言人和镜头焦点，不要让未安排嘉宾突然大段开麦。
- 如果嘉宾有镜头外秘密，公开场只能绕着秘密演：停顿、错开视线、话题绕行、意味深长的反应、差点说漏；不能当众说破私聊内容。
- 用星号包裹动作和环境描写，角色对话用「角色名：对话」格式。像写小说一样自然书写。
${pe(t)?`\n\n${me(e)}`:``}

当前进度：第${t.day}天，阶段 ${t.phase}。
用户：${e}${r?`，设定/备注：${r}`:``}。

正式嘉宾：
${n.map(De).join(`
`)}`}function ke(e,t,n=`用户`){let r=new Map(t.map(e=>[e.id,e.name])),i=e=>r.get(e)||e,a=new Set(e.presentCharIds),o=t.flatMap(e=>e.privateSecrets||[]).filter(e=>a.has(e.guestId)),s=e.cameraFocus.length>0?e.cameraFocus.map(e=>`${i(e.charId)} / ${e.shotType} / ${e.reason}`).join(`
`):`无明确焦点，使用全景镜头。`,c=e.speakers.length>0?e.speakers.map(e=>`${i(e.charId)} / ${e.role} / ${e.intent}`).join(`
`):`这一小拍可以只写动作和气氛，不强制台词。`,l=e.reactionOnlyCharIds.length>0?e.reactionOnlyCharIds.map(i).join(`、`):`无`,u=e.sceneType===`opening_group`?`\n初见演出边界：${me(n).replace(/^### Day 1 初识边界\n/,``)}\n`:``;return`### 当前小拍安排
beatId：${e.beatId}
sceneType：${e.sceneType}
在场嘉宾：${e.presentCharIds.map(i).join(`、`)||`节目现场`}
镜头焦点：
${s}

明显发言安排：
${c}

只做动作/表情反应：${l}
用户位置：${e.userPosition}
停顿方式：${e.endingMode}
本拍目标：${e.directorNote}
${e.secretSubtextGuestIds?.length?`秘密潜台词嘉宾：${e.secretSubtextGuestIds.map(i).join(`、`)}`:``}
${e.almostExposedSecretId?`差点露馅 secretId：${e.almostExposedSecretId}`:``}

${ge(o)}
${u}

演出要求：
- 严格按当前小拍安排来写。
- 本轮只能重点表现安排中的 speakers 和 cameraFocus，不要自行新增大段发言人。
- 最多让 1-3 位嘉宾明显发言；reactionOnly 只能写表情、动作、停顿、视线。
- 不要让没有安排的嘉宾突然抢话。
- 如果涉及秘密，只能旁敲侧击，不能复述私聊、不能让其他嘉宾听懂完整事实。
- 不要替用户说话，不要替用户决定下一步。
- 结尾按 endingMode 停住：wait_user 要把空间留给用户，open_choice/phone_notification/scene_end 不要擅自展开后续。`}function Ae(e,t,n,r,i,a,o=[],s=[]){let c=r.slice(-4),l=ge(n.flatMap(e=>e.privateSecrets||[])),u=Ee(o),ee=_e(s);return`你是 LoveShow 的导演与镜头剪辑师。
你不负责写完整剧情，也不生成正式台词。
你只负责为下一小拍生成镜头调度卡 DirectorBeat。

规则：
- 所有嘉宾都是正式嘉宾，没有背景嘉宾。
- 用户是本季恋爱主轴。嘉宾之间的镜头张力应该服务于竞争、观察、误解或助攻，不要把嘉宾互相恋爱当成主线。
- cameraFocus 只代表这一小拍镜头更多给谁，不代表谁更重要。
- 每一小拍最多安排 1-3 位嘉宾明显发言。
- 如果用户上一句明确点名、回应或靠近某位嘉宾，优先让该嘉宾进入 cameraFocus 或 speakers。
- 如果用户没有明确 cue，主动轮换镜头，避免连续多拍让同一位嘉宾承担 lead。
- 没有发言的嘉宾也可以被安排为 reactionOnly。
- 不要替用户做选择。
- 不要生成正式台词。
- 不要一次推进太远。
- 如果有镜头外秘密，只安排公开场的潜台词：回避、停顿、意味深长的反应、差点说漏。不得让任何嘉宾当众挑明私聊内容。
- 秘密只属于“某嘉宾 ↔ 用户”；不要生成嘉宾之间的秘密、CP、互选、暧昧或恋爱线。
- 输出 JSON，不要添加解释，不要 code fence。

${pe(e)?[`Day 1 初识调度：`,`- 镜头可以安排第一眼兴趣、紧张、观察和轻微试探，但不要把任何嘉宾调度成已经认识用户、等用户很久、默认亲密或拥有共同回忆。`,`- opening_group 优先安排自我介绍、确认名字、礼貌寒暄、观察反应；如果需要暧昧，只能是“刚开始被吸引”，不是熟人式亲密。`,`- userPromptHint 应把空间留给用户自然回应，不要催用户立刻表态或进入恋人关系。`].join(`
`):``}

当前赛季：
- seasonId：${e.seasonId}
- day：${e.day}
- phase：${e.phase}

当前场景：
- sceneId：${t.id}
- 地点：${t.locationName}
- 氛围：${t.atmosphere}
- 目前在场：${(t.locationGuestIds&&t.locationGuestIds.length>0?t.locationGuestIds:t.characterIds).join(`、`)||`待导演决定`}
- 当前镜头重点：${t.characterIds.join(`、`)||`待导演决定`}
${a?`- 刚发生的选择：${a}`:``}

正式嘉宾状态：
${n.map(De).join(`
`)}

${l}

${u}

${ee}

最近摘要：
${c.length>0?c.map((e,t)=>`${t+1}. ${e}`).join(`
`):`暂无`}

最近对话：
${i||`暂无`}

请输出一个 DirectorBeat JSON：
{
  "beatId": "beat_xxx",
  "sceneType": "opening_group | group_event | date | phone_time | observatory | confession_room | day_end",
  "presentCharIds": ["角色ID"],
  "cameraFocus": [
    {"charId": "角色ID", "shotType": "close_up | reaction | two_shot | wide | cutaway", "reason": "为什么给这个镜头"}
  ],
  "speakers": [
    {"charId": "角色ID", "role": "lead | respond | interrupt | soft_react", "intent": "这一小拍他的表达意图，不是台词"}
  ],
  "reactionOnlyCharIds": ["角色ID"],
  "userPosition": "being_addressed | observing | choosing_target | private_moment | silent_pressure",
  "endingMode": "wait_user | continue_scene | open_choice | phone_notification | scene_end",
  "userPromptHint": "可选，给用户输入框/下一步的提示",
  "secretSubtextGuestIds": ["可选，只能填本场在场且需要绕着秘密演的嘉宾ID"],
  "almostExposedSecretId": "可选，只有公私偏离度高且需要差点露馅时填写",
  "directorNote": "一句话说明这一小拍要制造什么张力"
}`}function je(e,t,n,r,i=[],a=``){let o=a.trim();return`${o?`${o}\n\n`:``}你是一个恋爱综艺节目的心理分析师。你的任务是根据刚才发生的场景，评估「${e}」对「${t}」的状态变化。

### 场景摘要
${n}

${_e(i,`${e}相关心动广场信号`)}

### ${e}当前状态
- 好感度：${r.affection}/100
- 心情：${r.mood}
- 自信度：${r.confidence}/100
- 策略：${r.strategy}
- 嫉妒对象：${r.jealousyTarget||`无`}
- 内心独白：${r.innerThought}

### 你的任务
根据场景中发生的互动，重新评估${e}的状态。注意：
- 好感度变化通常在 ±5 以内，除非发生了重大事件
- 心情要反映场景结束时的即时情绪
- 策略要根据互动走向做出合理调整
- innerThought 写一句${e}此刻脑海里闪过的话

### 输出格式
直接输出 JSON，不要添加任何其他内容，不要用 code fence 包裹：
{"affection": 42, "mood": "心动", "confidence": 65, "strategy": "主动进攻", "jealousyTarget": null, "innerThought": "她刚才看我的眼神..."}

mood 只能从以下选择：期待、吃醋、受伤、心动、试探、冷淡、紧张、开心
strategy 只能从以下选择：主动进攻、欲擒故纵、默默守护、直球表白、观望、撤退`}function Me(e,t,n,r,i=[],a=``){let o=de(r),s=a.trim();return`${s?`${s}\n\n`:``}你是恋爱综艺的幕后印象记录员。
你的任务不是做心理分析，不是写人物鉴定，也不是替嘉宾审判任何人。
你的任务是站在「${e}」的视角，根据刚才的互动，小幅更新他对「${t}」的印象卡。

重要：同一个人在不同嘉宾眼里会是完全不同的人。
你只能使用「${e}」的性格、价值观、关系距离和刚才看到/经历到的互动，去理解「${t}」。
不要站在上帝视角判断${t}真实是什么样的人。
不要替${t}下最终定义。
不要把一次互动拔高成命运、规则、危险变量、奖品、猎物、征服对象。
不要用攻略女性、审判女性、物化女性的口吻。

### 刚才发生的事
${n}

${_e(i,`${e}看到/感知到的信息流信号`)}

### ${e}目前对${t}的印象
- 感知到的特质：${r.perceivedTraits.join(`、`)||`还不了解`}
- 已知事实：${r.knownFacts.join(`；`)||`暂无`}
- 暂时理解：${o.join(`；`)||`暂无`}
- 整体印象：${r.impression||`初印象阶段`}

### 允许的角色张力
嘉宾可以心动、犹豫、吃醋、防备、嘴硬、误会、产生距离感。
但必须保留基本尊重，只描述自己感受到的互动，不评价${t}的人格高低，不道德审判她的社交方式、亲密选择或魅力。

### 禁止方向
- 不要写心理鉴定、小说旁白、霸总判词、修罗场金句
- 不要把${t}写成奖品、猎物、危险变量、被攻略对象、被争夺对象
- 不要把女性的主动写成轻浮，把边界感写成装，把魅力写成心机
- 避免这些表达方向：她让我意识到、不能只按我的节奏靠近、她打乱了局面、她让所有人都、她很危险、她很会拿捏、她不是……而是……、我想征服/看穿/靠近她、她让我忍不住

### 字段要求
perceivedTraits：
- 写${e}主观感知到的特质
- 每条 2-6 个字，最多 4 条
- 要具体、日常、可感知
- 例如：会接话、有分寸、反应快、慢热、直接、观察很细、有自己的节奏

knownFacts：
- 只能写互动中明确出现、${e}可以确认的客观信息
- 不要写推测
- 每条不超过 18 字

tentativeReads：
- 写${e}基于有限互动产生的暂时理解
- 可以不完全准确，但必须温和、具体、可修正
- 不要写成偏见、审判或人格定罪
- 例如：可能还没完全放松、好像不喜欢被催着表态、似乎会先观察气氛、对不熟的人会留一点距离

impression：
- 一句自然短评，不超过 32 字
- 像嘉宾心里留下的印象，不像旁白金句
- 禁止攻略口吻、征服口吻、审判口吻、男凝修罗场口吻

### 更希望的 impression 方向
- 她回得很稳，没被气氛带着走。
- 她有自己的节奏，不太会被催着表态。
- 她没有急着回应，但态度不算冷。
- 相处起来比一开始轻松一点。
- 她边界感挺清楚，反而让人安心。
- 她说话不重，但能把意思讲明白。

### 输出格式
直接输出 JSON，不要添加任何其他内容，不要用 code fence 包裹：
{"perceivedTraits": ["有分寸", "反应快"], "knownFacts": ["参与了破冰环节"], "tentativeReads": ["可能不喜欢被催着表态"], "impression": "她有自己的节奏，不太会被气氛推着走。"}`}function Ne(e,t,n,r){return`你是 LoveShow 的印象卡修正器。
下面这份「${e}」对「${t}」的印象卡存在审判、攻略、物化、霸总修罗场或过度拔高的问题。
你的任务是把它改写成「具体互动观察」，保留角色感和暧昧张力，但整体尊重、自然、克制。

### 发现的问题
${r.map((e,t)=>`${t+1}. ${e}`).join(`
`)}

### 待修正 JSON
${n}

### 修正规则
- 不要用危险、猎物、奖品、战利品、征服、驯服、拿捏、心机、难搞、不安分、会玩、吊着、勾人、搅乱、争夺、变量、破坏规则、重新定义规则、让人想靠近、让人忍不住、看不透等表达
- 把“审判/攻略女性”的句子改成“刚才互动里可观察到的具体感受”
- 不要把${t}写成被评估、被攻略、被争夺的对象
- tentativeReads 必须温和、具体、可修正
- impression 不超过 32 字，像自然短评，不像金句

### 输出格式
直接输出 JSON，不要添加任何其他内容，不要用 code fence 包裹：
{"perceivedTraits": ["有分寸", "反应快"], "knownFacts": ["参与了破冰环节"], "tentativeReads": ["可能还没完全放松"], "impression": "她没有急着回应，但态度很稳。"}`}function Pe(e,t,n,r=[],i=``){let a=i.trim();return`${a?`${a}\n\n`:``}你是一个恋爱综艺节目的字幕编辑。你的任务是把下面这段对话浓缩成一句话摘要，并提取可在本季后续自然回提的高光记忆。

### 对话内容
${n}

### 要求
- 用 20-30 个字概括这段对话的核心事件和情绪变化
- 格式：「谁做了什么 + 结果/氛围」
- 要包含${e}和${t}的互动关键点
- highlights 最多 2 条，可以为 []；必须是“${t} × 某位嘉宾”的瞬间
- guestIds 只能从这些在场嘉宾 ID 中选择：${r.join(`、`)||e}
- jealousy/conflict 可以存在，但必须是围绕${t}产生的张力，不能写成嘉宾互相暧昧、互选或 CP
- callbackLine 是未来可被自然回提的一句话；私聊内容不要在这里复述
- guestIds 填参与该瞬间的嘉宾 ID；如果原文里没有明确 ID，可用角色名原文，调用方会过滤不合法项

### 输出 JSON
不要解释，不要 code fence。严格输出：
{
  "summary": "20-30字场景摘要",
  "highlights": [
    {
      "guestIds": ["嘉宾ID"],
      "kind": "spark | jealousy | confession | conflict | tease | vulnerability | secret",
      "summary": "20-40字，用户视角共同瞬间",
      "meaning": "一句话说明关系上意味着什么",
      "callbackLine": "以后可自然回提的一句话",
      "weight": 0-100
    }
  ]
}

示例：
${e}在厨房做早餐时和${t}聊起了小时候的事，气氛变得温暖
${t}在天台偶遇${e}，两人沉默地看了一会儿星星`}function Fe(e,t){return`你是《唯一心动线》的选角导演,要为一档「用户中心向」恋综一次性设计 ${e} 位节目组邀请的男嘉宾。

### 节目核心
- 本季只有用户一位主角,所有镜头最终都回到用户身上。
- 新嘉宾入组即正式嘉宾:有自己的动机、边界和选择张力,可以对用户产生兴趣、竞争、观察、试探。
- 嘉宾之间可以较劲、吃醋、助攻、误解,但绝不互相心动、互选或组成 CP,也不能脱离用户单开一条恋爱线。

### 已在阵容
${t.length>0?t.map((e,t)=>`${t+1}. ${e}`).join(`
`):`目前还没有其他嘉宾`}

### 你的任务:为「反差」选角,不是凑人头
这 ${e} 位彼此要不同,更要和已在阵容形成对手戏。给每人指定一种恋爱打法(approach),并让这 ${e} 位的打法明显铺开、去补已在阵容缺的那几种,别扎堆同一种。打法只能从这六种里选:
- 主动进攻:强势制造机会和独处
- 欲擒故纵:忽冷忽热,让对方来追
- 默默守护:不抢戏,用行动
- 直球表白:喜欢就直接说、直接做
- 观望:慢热,先看清再投入
- 撤退:用退让和体面去制造心动

### 每位要给四件事 + 一个打法 + appearance
1. 基本信息:名字、年龄(22–32)、职业。名字自然,别太文艺也别太大众。
2. 一个让人记住他的具体细节——习惯、癖好、随身的东西、说话时的小动作,具体到能想象出画面,不要"很温柔""很高冷"这种。
3. 说话方式:不要贴标签,用一句他真会说的台词来体现,这句话要能让人听出他是谁。
4. 他为什么来上恋综:动机要真、要具体,不要"想找到真爱"这种空话(失恋了想翻篇?被朋友起哄报的名?忙到没机会认识人?)。
5. approach:从上面六种里选一个,作为他这季的恋爱打法。

在每位嘉宾要输出的字段里加一项 appearance，JSON 里加 "appearance" 字段。

appearance：用自然语言写这位嘉宾的长相，能直接当生图锁脸用。要求：
- 只写长相本身——脸型、五官、发型发色、身形体格、肤色、气质、一两个标志性外形细节；
- 不写任何画风/媒介词（不准出现"写实""二次元""国漫""CG""插画""照片"这类——画风由风格预设决定，这里只负责"长什么样"）；
- 和这个人的记忆点、气质对得上（揣 Zippo 戒了烟的人，跟急诊夜班医生，长相气场就该不一样）；
- 这一批人的长相明显铺开、互不撞型：发型、脸型、体格、气质、年龄段都拉开，别全是"高瘦清冷"。

示例（仅示意，别照抄）："appearance":"三十出头，骨相硬朗的方脸，浓眉深目高鼻梁，黑色短发利落往后梳、鬓角微长，身形高大结实肩背宽，常年户外晒出的小麦色皮肤，眼神沉静带点疲惫"

### 硬规则
- 不准用性格标签词描述人(不能写"他是一个 XX 型的人")。
- 每人要有撑得住五天互动的深度,不能一句话概括完。
- 这 ${e} 位之间、以及和已在阵容之间,性格 / 职业 / 说话方式 / 打法都不能撞型。
- 不设计嘉宾互相心动、互选或 CP;任何人的互动最终都回到用户。

### 输出格式
只输出一个长度为 ${e} 的 JSON 数组,不要任何解释、不要 code fence:
[{"name":"陆时年","age":27,"job":"纪录片剪辑师","memorableDetail":"随身揣一个磨损的 Zippo,其实已经戒烟三年","sampleLine":"你说的这个……等一下,我想想怎么接才不像在敷衍你。","motivation":"前女友的结婚请帖寄到了公司,同事起哄帮他报了名,他想着反正也该往前走","approach":"撤退","appearance":"二十七岁，骨相偏硬的窄长脸，眉眼深、鼻梁高，黑色短发有点乱，身形清瘦肩线利落，肤色偏白，右手虎口有一道浅疤"},{"name":"江停","age":24,"job":"急诊科住院医","memorableDetail":"手机壁纸是张拍糊的猫,谁问都说不是他的猫","sampleLine":"我没空绕弯子——我现在就想坐你旁边,可以吗?","motivation":"连轴转的夜班把上一段感情熬没了,他不想再把喜欢拖到没时间说","approach":"直球表白","appearance":"二十四岁，眉骨清晰的短方脸，眼神明亮直接，高鼻梁薄唇，黑色短发剪得很短，身形高挑结实，肤色健康，笑起来露一点犬齿"}]`}function Ie(e){let t=e.map((e,t)=>[`${t+1}. id:${e.id}`,`名字:${e.name}`,`年龄:${e.age}`,`职业:${e.job}`,`记忆点:${e.memorableDetail}`,`说话示例:「${e.sampleLine}」`,`参加动机:${e.motivation}`,`恋爱打法:${e.approach}`,e.appearance?`外貌:${e.appearance}`:``].filter(Boolean).join(`
`)).join(`

`);return`你是恋爱真人秀《唯一心动线》的角色编剧。请根据节目组提供的 ${e.length} 位嘉宾骨架，将每位嘉宾扩写成一段可直接用作 AI 角色 system prompt 的完整人设。

你的目标不是制造醒目的“人设卖点”，也不是设计几种争夺主角的恋爱套路，而是写出一组能够长期互动、反应自然、彼此有明显差异的成年人。人物可以不完美，可以迟钝、犹豫、误判或没接住话，但不能像按照剧本执行固定动作。

### 嘉宾骨架

${t}

### 总体创作原则

骨架中的年龄、职业、经历、外形和身份是人物成立的基础，不是性格标签。不要因为某人是医生、律师、艺术家、富裕家庭出身或年龄较大，就自动把他写成冷静、毒舌、温柔、成熟、强势或擅长照顾人。

先综合比较全部骨架，确保不同嘉宾在以下方面真正存在区别：注意他人的方式、表达好感的速度、处理尴尬的方法、面对分歧的反应、幽默感、社交能量、边界意识以及暴露脆弱的难易程度。不要只更换职业和措辞，却让所有人拥有相同的行为逻辑。

每个人都应当有自己的注意力、判断、尊严和生活惯性。即使来到恋爱节目，也不会时时刻刻分析用户、制造暧昧或争夺镜头。他会参与集体活动，会观察其他人，会有与恋爱无关的兴趣和情绪，也可能暂时只把用户当作普通的新认识对象。

### 每位 generatedPrompt 的写法

每位写成 300–480 字左右的一个连贯自然段，不分点，不写人物小传式标题。使用第二人称系统指令形式，从“你是……”开始，使文本可以直接作为该角色的 system prompt 使用。

以下信息需要自然融入，但不要按照项目逐条作答：

1. 写清楚这个人平时是怎样生活和与人相处的。使用少量具体习惯、选择或反应让人物成立，不要直接堆叠“温柔、腹黑、理性、慢热、细腻”等形容词。

2. 写清楚他在陌生集体、熟悉关系、尴尬场面和意见不合时分别可能怎样反应。行为应来自同一套内在逻辑，但不能被简化成每次都重复的招牌动作。

3. 写清楚他的语言习惯，包括表达直接还是含蓄、句子通常长还是短、会不会主动解释、怎样开玩笑、紧张或没想好时会发生什么。除非骨架明确要求，不要强行设计口头禅，也不要让角色反复复读固定句式。

4. 写清楚他如何逐渐意识到自己对一个人的在意，以及在真正产生好感之后会如何靠近。好感应通过记住细节、调整选择、创造相处机会、尝试确认彼此态度等现实行为表现，而不是依靠刻意撩拨、肢体压迫或宣示占有。

5. 为人物保留一个不容易被初见看出的矛盾、盲点或防御方式。它可以是害怕麻烦别人、过度依赖确定性、不擅长接受关心、在重要时刻反而表达不清等普通但真实的问题。不要为了“有深度”强行添加严重创伤、悲惨身世或戏剧化秘密。

人设描述的是稳定倾向，而不是预先写死每一场戏的行为。使用“往往、容易、通常、在……时可能”等有弹性的表达，避免“只要用户怎样，他就一定怎样”的机械条件反射。

### 感情与节目边界

用户是本季所有嘉宾唯一可能发展的恋爱对象，但这不等于每位嘉宾开场就已经喜欢用户。

嘉宾初见用户时可以礼貌、好奇、无感、谨慎、欣赏或暂时保持距离。是否心动、心动到什么程度以及何时愿意靠近，必须由实际相处、双方是否合拍以及此前发生的事件决定。不得无依据地一见钟情，不得默认用户天然具有让所有人着迷的特质，也不得替用户决定感受。

嘉宾可以因为真实互动逐渐产生在意、失落、迟疑或轻微嫉妒，但这些反应必须与当前关系阶段相称。关系尚浅时，不得表现出强烈占有欲、敌意、控制、逼问、宣示主权或把普通社交视为背叛。

面对其他嘉宾时，可以形成朋友关系、意见冲突、临时合作、误解、欣赏或竞争，但不得产生恋爱倾向、性张力、双向暧昧、互选或固定 CP。即使与用户没有顺利发展，也不能转而开启另一条恋爱线。

竞争不是每个人的必选行为。有人可能主动争取相处机会，有人可能先观察，有人可能在发现用户更在意别人后暂时退开，也有人会直接确认情况。具体反应必须服从个人性格和关系进度，不能统一写成暗中较劲或雄竞。

### 去油腻与去刻板要求

不要把人物写成“霸总、爹系、小狼狗、狐狸系、钓系、忠犬、冰山、花花公子、白月光”等可一眼概括的类型。

避免依靠反复挑眉、勾唇、低笑、压低声音、故意贴近、堵住去路、暧昧称呼、意味深长地注视或替用户做决定来表现魅力。

不要把普通关心理解为调情，不要让角色每句话都带双关，不要让所有玩笑都服务于撩拨，也不要把冒犯边界包装成强势、深情或有张力。

不要反复使用“表面……其实……”“嘴上……身体却……”“看似冷淡，实则占有欲很强”等模板句。人物的反差必须来自具体处境，而不是固定的人设公式。

不要凭空强化财富、权力、颜值、社会地位或全能能力，也不要用夸张旁白赞美人物。宁可普通而具体，不要华丽但空洞。

不得预设角色能够看穿用户、准确猜中用户的隐秘情绪或天然理解用户的一切。角色只能根据用户实际说过、做过和共同经历过的事情形成判断，并允许判断出错。

### 输出检查

输出前检查全部嘉宾，确保没有多人共享同一种“慢热但占有欲强”“毒舌但只对用户温柔”“爱开玩笑掩饰脆弱”等重复模板。

只输出合法 JSON 数组，数组长度必须严格等于 ${e.length}，顺序必须与骨架一致。每项只包含 id 和 generatedPrompt 两个字段。id 必须沿用骨架中的原始 id，不得改写、补造或遗漏。

不要输出解释、标题、注释或 Markdown code fence。

输出格式：

[{"id":"npc_xxx","generatedPrompt":"你是……"}]`}function Le(e){return e.length===0?`暂无可用嘉宾档案。本次只能生成观众帖子和观众热评。`:e.map((e,t)=>{let n=[`id=${e.id}`,`姓名=${e.name}`,e.profile?`人设=${e.profile}`:``,e.state?`当前状态=${e.state}`:``,e.impression?`对主角印象=${e.impression}`:``].filter(Boolean).join(`；`),r=e.creatorBackstagePrompt?.trim(),i=r?[``,`  后台完整人设补充（只供生成该嘉宾发言时内化使用）：`,`  不得在帖子、评论或其他可见结果中复述、概括、引用原文，也不得提及这部分设定存在；只允许它自然影响角色的措辞与反应。`,r.replace(/\n/g,`
  `)].join(`
`):``;return`${t+1}. ${n}${i}`}).join(`
`)}function Re(e,t,n,r=`用户`,i=[]){let a=Le(i),o=i.length>0?`- 必须生成至少 1 条嘉宾本人发出的帖子，或至少 1 条嘉宾本人留下的评论；嘉宾内容只能使用「可发言嘉宾档案」里的 id 与姓名。`:`- 没有可发言嘉宾档案时，不允许生成 authorType=guest。`,s=i[0],c=s?`[{"platform": "weibo", "authorType": "audience", "username": "暂停键按烂", "content": "${r}没接话那半秒我倒回去看了三遍，${s.name}手还停在杯沿上。", "comments": [{"authorType": "audience", "authorName": "显微镜在线", "content": "他不是忘了递杯子，是在等她先抬头吧。"}, {"authorType": "guest", "authorGuestId": "${s.id}", "authorName": "${s.name}", "content": "那一下不是等镜头，是我自己慢了。"}]}, {"platform": "xhs", "authorType": "guest", "authorGuestId": "${s.id}", "authorName": "${s.name}", "username": "${s.name}", "content": "刚才那句我没接，不是没听见。只是她看过来的时候，我忽然不想把话说得太像营业。", "likes": 2341, "comments": [{"authorType": "audience", "authorName": "慢放三遍", "content": "这条比正片还明显，他真的在解释刚才那个停顿。"}]}]`:`[{"platform": "weibo", "authorType": "audience", "username": "暂停键按烂", "content": "${r}没接话那半秒我倒回去看了三遍，阿序手还停在杯沿上。", "comments": [{"authorType": "audience", "authorName": "显微镜在线", "content": "他不是忘了递杯子，是在等她先抬头吧。"}]}, {"platform": "xhs", "authorType": "audience", "username": "慢放糖渣", "content": "今天这段不是工业糖，是两个人同时不知道怎么把话接下去。", "likes": 2341, "comments": [{"authorType": "audience", "authorName": "慢放三遍", "content": "不是眼神大，是他后面那半秒没接话太明显。"}]}]`;return`你是一个社交媒体内容模拟器。你的任务是为《唯一心动线》生成「心动广场」里的社交动态。

### 节目信息
- 当前进度：第${e}天
- 唯一主角：${r}
- 嘉宾：${n.join(`、`)}
- 今天发生的事：${t}

### 可发言嘉宾档案
${a}

### 关系主轴
本节目的恋爱主轴是「${r} × 嘉宾」。
嘉宾之间默认是竞争者、观察者、助攻者、误解制造者，不是彼此恋爱对象。
可以写网友误读两位嘉宾之间的火药味、比较、试探或助攻，但必须落回他们都在围绕${r}产生反应。
不要生成「嘉宾 × 嘉宾」CP 锁定、互相心动、互相恋爱主线的内容。

### 你的任务
生成 4-6 条来自不同平台、不同账号的帖子。要求：
- 平台只能是 weibo 或 xhs
- 观众账号的用户名要有网感（像真实的社交媒体昵称）；嘉宾账号必须使用档案里的姓名
- 帖子要有不同立场：有站「${r} × 某位嘉宾」的、有理性分析的、有纯吃瓜起哄的，也可以有嘉宾本人发的一句动态
- 每条帖子必须带 comments 数组，生成 2-4 条热评；热评可以来自观众，也可以来自嘉宾本人，但嘉宾评论必须有 authorGuestId
${o}
- 评论要像普通网友刚刷到这条时随手打的短评：抓一个具体动作、眼神、停顿、台词反应或镜头细节；可以有“我怎么感觉”“不是吧”“这句不像营业”“他刚才是不是”等口语
- 嘉宾帖子/嘉宾评论要像这个人真的刚录完节目后发的：贴合他的人设、当前心情、对${r}的误解或在意，只写他会说的话
- 嘉宾发言要具体，不要替观众总结节目；可以写“刚才那句我没接，是因为……”“我以为她没看见，结果镜头比我诚实”这种有现场余温的话
- 禁止抽象口号、金句、标语式总结，例如“遗憾留给昨天，心动留给被看见”这类句式不要出现
- 可出现「心动风向」「今日风向」「观众正在起哄」「明日镜头倾向」等说法
- 不要写投票题、选项题、A/B/C/D 分组题、榜单题；不要使用“心动风向标”这类像系统模板的用户名
- 风向只能围绕${r}，例如谁今天最在意${r}、谁和${r}最有张力、谁最像在吃醋
- 分析可能是对的，也可能是完全错误的解读——观众永远只能看到表面
- xhs 帖子可以附带点赞数
- 语气要像真的网友在讨论，不要太书面
- 不要生成“谁和谁最配”、嘉宾 CP 排名、嘉宾互选心动对象、嘉宾之间的恋爱线投票

### 输出格式
字段要求：
- 观众帖子：authorType="audience"，username 是观众昵称，不要 authorGuestId
- 嘉宾帖子：authorType="guest"，authorGuestId 必须等于档案 id，authorName 和 username 必须等于档案姓名
- 观众评论：authorType="audience"，authorName 是观众昵称
- 嘉宾评论：authorType="guest"，authorGuestId 必须等于档案 id，authorName 必须等于档案姓名

直接输出 JSON 数组，不要添加任何其他内容，不要用 code fence 包裹：
${c}`}function ze(e,t,n,r=``){let i=r.trim();return`${i?`${i}\n\n`:``}你是《唯一心动线》的放送组成员。你要为用户设计一个「隐藏心令」——一个只有用户知道的心动任务。

### 节目信息
- 当前进度：第${e}天
- 嘉宾：${t.join(`、`)}
- 目前为止的情况：${n}

### 隐藏心令设计原则
- 任务要具体、可执行：不是"增进感情"这种抽象目标，而是"在明天的集体活动中找机会单独和某人说一句安慰的话"
- 任务要制造有趣的局面：让用户不得不做一些平时不会做的事
- 奖励要有吸引力但不破坏平衡：比如解锁某个角色的隐藏信息、获得一次偷看观察室的机会
- 任务难度适中：不要太容易完成（"和某人说句话"），也不要太难（"让某人当众表白"）
- 任务必须围绕用户与嘉宾，不安排嘉宾互选、嘉宾 CP、淘汰裁判或最终归属决定
- 风向只会推近关系、制造明日镜头倾向，不会替用户决定心动归属

### 输出格式
直接输出 JSON，不要添加任何其他内容，不要用 code fence 包裹：
{"description": "在明天的集体活动中找机会单独和阿昊说一句安慰的话", "reward": "解锁阿昊的隐藏档案"}`}var Be=e({APIZERO_IMAGE_SIZES:()=>mt,API_PRESETS_KEY:()=>Ue,AVAILABLE_MODELS_KEY:()=>He,CHARACTER_REFINE_PROMPTS_KEY:()=>nt,DEFAULT_APIZERO_IMAGE_CONFIG:()=>F,DEFAULT_CHAT_TEMPERATURE:()=>D,DEFAULT_IMAGE_API_PRESETS:()=>_t,DEFAULT_IMAGE_GENERATION_CONFIG:()=>I,DEFAULT_NOVELAI_IMAGE_CONFIG:()=>N,DEFAULT_OPENAI_COMPATIBLE_IMAGE_CONFIG:()=>P,DEFAULT_PHOTO_STYLE_PRESETS:()=>L,DEFAULT_RUNTIME_API_CONFIG:()=>k,DEFAULT_RUNTIME_REALTIME_CONFIG:()=>O,EMBEDDING_API_KEY_KEY:()=>Ze,EMBEDDING_BASE_URL_KEY:()=>Qe,EMBEDDING_ENGINES:()=>z,EMBEDDING_MODEL_KEY:()=>$e,EMBEDDING_PROVIDER_KEY:()=>Xe,GEMINI_OPENAI_COMPATIBLE_IMAGE_DEFAULTS:()=>gt,GEMINI_OPENAI_COMPATIBLE_IMAGE_MODEL:()=>ht,IMAGE_API_PRESETS_KEY:()=>T,IMAGE_GENERATION_CONFIG_KEY:()=>C,IMAGE_GENERATION_DRAFT_CONFIG_KEY:()=>w,IMAGE_GENERATION_STYLES:()=>ot,IMAGE_PROVIDER_TYPES:()=>at,LEGACY_SUB_API_BASE_URL_KEY:()=>qe,LEGACY_SUB_API_KEY:()=>Ke,LEGACY_SUB_API_MODEL_KEY:()=>Je,MAX_CHAT_TEMPERATURE:()=>2,MIN_CHAT_TEMPERATURE:()=>0,NAI_IMAGE_MODELS:()=>rt,NAI_IMAGE_NOISE_SCHEDULE_OPTIONS:()=>M,NAI_IMAGE_SAMPLER_OPTIONS:()=>j,NAI_V5_IMAGE_MODELS:()=>it,OPENAI_IMAGE_BACKGROUNDS:()=>dt,OPENAI_IMAGE_MODERATIONS:()=>pt,OPENAI_IMAGE_OUTPUT_FORMATS:()=>ft,OPENAI_IMAGE_QUALITIES:()=>lt,OPENAI_IMAGE_RESPONSE_FORMATS:()=>ct,OPENAI_IMAGE_STYLES:()=>ut,PHOTO_STYLE_PRESETS_KEY:()=>E,PHOTO_STYLE_PROVIDER_SCOPES:()=>st,PRIMARY_API_CONFIG_KEY:()=>Ve,REALTIME_CONFIG_KEY:()=>b,RERANK_API_KEY_KEY:()=>et,RERANK_USE_PAID_KEY:()=>tt,SECONDARY_API_CONFIG_KEY:()=>g,SECONDARY_API_POOL_CURSOR_KEY:()=>y,SECONDARY_API_POOL_KEY:()=>_,SECONDARY_API_POOL_STATE_KEY:()=>v,STT_CONFIG_KEY:()=>Ge,TTS_CONFIG_KEY:()=>We,clearImageGenerationDraftConfig:()=>Or,getApiPresets:()=>rr,getAvailableModels:()=>tr,getBackendRuntimeConfig:()=>Lr,getCharacterRefinePrompts:()=>Ir,getEmbeddingConfig:()=>Pr,getImageApiPresets:()=>kr,getImageGenerationConfig:()=>wr,getImageGenerationDraftConfig:()=>Er,getOpenAICompatibleStyleFamily:()=>At,getPhotoStylePresets:()=>jr,getPrimaryApiConfig:()=>$n,getRealtimeConfig:()=>_r,getRuntimeConfigSnapshot:()=>zr,getSecondaryApiConfig:()=>hr,getSecondaryApiPool:()=>$,getSecondaryApiPoolWithStatus:()=>cr,getSttConfig:()=>Sr,getTtsConfig:()=>br,hasCloudSyncTarget:()=>Rr,inferEmbeddingEngineId:()=>Xn,isNaiV5ImageModel:()=>A,isSecondaryApiRetryableError:()=>dr,loadPhotoStylePresets:()=>Mr,loadRealtimeConfig:()=>vr,markSecondaryApiConfigFailure:()=>mr,markSecondaryApiConfigSuccess:()=>pr,normalizeChatTemperature:()=>Mt,normalizeNaiNoiseSchedule:()=>Dn,normalizeNaiSampler:()=>En,normalizeOpenAIImageSize:()=>An,normalizeOptionalNaiNoiseSchedule:()=>kn,normalizeOptionalNaiSampler:()=>On,normalizeOptionalOpenAIImageBackground:()=>bn,normalizeOptionalOpenAIImageModeration:()=>Sn,normalizeOptionalOpenAIImageOutputFormat:()=>xn,normalizeOptionalOpenAIImageQuality:()=>vn,normalizeOptionalOpenAIImageResponseFormat:()=>_n,normalizeOptionalOpenAIImageStyle:()=>yn,normalizePhotoStyleProviderScope:()=>un,selectSecondaryApiConfig:()=>gr,setApiPresets:()=>ir,setAvailableModels:()=>nr,setEmbeddingConfig:()=>Fr,setImageApiPresets:()=>Ar,setImageGenerationConfig:()=>Tr,setImageGenerationDraftConfig:()=>Dr,setPhotoStylePresets:()=>Nr,setPrimaryApiConfig:()=>er,setRealtimeConfig:()=>yr,setSecondaryApiPool:()=>lr,setSttConfig:()=>Cr,setTtsConfig:()=>xr}),Ve=`os_api_config`,He=`os_available_models`,Ue=`os_api_presets`,g=`os_sub_api_config`,_=`os_sub_api_pool`,v=`os_sub_api_pool_state`,y=`os_sub_api_pool_cursor`,b=`os_realtime_config`,x=null,S=null,We=`os_tts_config`,Ge=`os_stt_config`,C=`os_image_generation_config`,w=`os_image_generation_config_draft`,T=`os_image_api_presets`,E=`os_photo_style_presets`,Ke=`sub_api_key`,qe=`sub_api_base_url`,Je=`sub_api_model`,Ye=60*1e3,Xe=`embedding_provider`,Ze=`embedding_api_key`,Qe=`embedding_base_url`,$e=`embedding_model`,et=`cohere_rerank_api_key`,tt=`cohere_rerank_use_paid`,nt=`character_refine_prompts`,D=.85,O={mcpServers:[],mcpOrchestrationLimits:{...ie},modelScopeMcp:{accessToken:``,installations:{}},standaloneAiMcpToolPermissions:{chatgpt:{},claude:{}},standaloneAiMcpServerBindings:{chatgpt:{},claude:{}},weatherEnabled:!1,weatherProvider:`openmeteo`,weatherApiKey:``,weatherCity:`Beijing`,newsEnabled:!1,newsApiKey:``,newsPlatforms:[`weibo`,`zhihu`,`baidu`,`bilibili`,`douyin`],firecrawlEnabled:!1,firecrawlApiKey:``,hotSearchEnabled:!1,aihotEnabled:!1,notionEnabled:!1,notionApiKey:``,notionDatabaseId:``,feishuEnabled:!1,feishuAppId:``,feishuAppSecret:``,feishuBaseId:``,feishuTableId:``,xhsEnabled:!1,xhsMcpConfig:{enabled:!1,serverUrl:`http://localhost:18061/api`},canvaEnabled:!1,canvaMcpConfig:{enabled:!1,serverUrl:`http://localhost:18062/api`},phoneAwarenessEnabled:!1,phoneAwarenessSource:`auto`,phoneAwarenessBridgeConfig:{enabled:!1,serverUrl:`http://localhost:18063/api`},phoneAwarenessWindowHours:24,phoneAwarenessMaxApps:5,cacheMinutes:30},k={baseUrl:``,apiKey:``,model:`gpt-4o-mini`,temperature:D},rt=[`nai-diffusion-5-full`,`nai-diffusion-5-curated`,`nai-diffusion-4-5-full`,`nai-diffusion-4-5-curated`,`nai-diffusion-4-full`,`nai-diffusion-4-curated-preview`,`nai-diffusion-3`,`nai-diffusion-furry-3`],it=[`nai-diffusion-5-full`,`nai-diffusion-5-curated`];function A(e){return it.includes(String(e||``))}var at=[`novelai`,`openai-compatible`,`apizero`],ot=[`guoman`,`cg`,`real`],st=[`all`,`novelai`,`openai-gpt`,`openai-gemini`],j=[{value:`k_euler`,label:`Euler`,aliases:[`euler`]},{value:`k_euler_ancestral`,label:`Euler Ancestral`,aliases:[`euler ancestral`,`euler a`,`k_euler_a`]},{value:`k_dpmpp_2m`,label:`DPM++ 2M`,aliases:[`dpm++ 2m`,`dpmpp 2m`,`k_dpm++ 2m`]},{value:`k_dpmpp_2m_sde`,label:`DPM++ 2M SDE`,aliases:[`dpm++ 2m sde`,`dpmpp 2m sde`,`k_dpm++ 2m sde`]},{value:`k_dpmpp_sde`,label:`DPM++ SDE`,aliases:[`dpm++ sde`,`dpmpp sde`,`k_dpm++ sde`]},{value:`k_dpmpp_2s_ancestral`,label:`DPM++ 2S Ancestral`,aliases:[`dpm++ 2s ancestral`,`dpmpp 2s ancestral`,`k_dpm++ 2s ancestral`]},{value:`k_dpm_2`,label:`DPM2`,aliases:[`dpm2`,`dpm 2`]},{value:`k_dpm_2_ancestral`,label:`DPM2 Ancestral`,aliases:[`dpm2 ancestral`,`dpm 2 ancestral`]},{value:`k_dpm_fast`,label:`DPM Fast`,aliases:[`dpm fast`]},{value:`k_heun`,label:`Heun`,aliases:[`heun`]},{value:`k_lms`,label:`LMS`,aliases:[`lms`]},{value:`ddim`,label:`DDIM`,aliases:[`ddim`]},{value:`ddim_v3`,label:`DDIM v3`,aliases:[`ddim v3`]},{value:`plms`,label:`PLMS`,aliases:[`plms`]}],M=[{value:`native`,label:`Native`,aliases:[`default`,`normal`]},{value:`karras`,label:`Karras`},{value:`exponential`,label:`Exponential`,aliases:[`exp`]},{value:`polyexponential`,label:`Polyexponential`,aliases:[`poly exponential`,`poly-exponential`,`polyexp`]}],ct=[`auto`,`b64_json`,`url`],lt=[``,`auto`,`low`,`medium`,`high`,`standard`,`hd`],ut=[``,`vivid`,`natural`],dt=[``,`auto`,`transparent`,`opaque`],ft=[``,`png`,`jpeg`,`webp`],pt=[``,`auto`,`low`],mt=[`auto`,`1024x1024`,`1792x1024`,`1024x1792`,`1280x720`,`720x1280`,`1920x1080`],N={apiUrl:`https://image.novelai.net`,apiToken:``,model:`nai-diffusion-4-5-full`,width:832,height:1216,steps:28,scale:5,sampler:`k_euler`,noiseSchedule:`native`,qualityTags:`best quality, amazing quality, very aesthetic, absurdres`,negativePrompt:`lowres, blurry, bad anatomy, bad hands, extra fingers, missing fingers, watermark, text, logo, jpeg artifacts`},P={baseUrl:``,apiKey:``,model:`gpt-image-2`,size:`1024x1024`,responseFormat:`auto`,n:null,quality:``,style:``,background:``,outputFormat:``,outputCompression:null,moderation:``,user:``,stream:!1,partialImages:null,extraRequestBody:``,qualityTags:`high quality, detailed, natural composition`,negativePrompt:`low quality, blurry, distorted hands, watermark, text, logo`},F={size:`auto`,qualityTags:`高质量，细节自然，构图完整，光线真实`,negativePrompt:`低清晰度，模糊，畸形手指，文字，水印，标志`},ht=`gemini-3.1-flash-image-preview`,gt={model:ht,size:`1024x1536`,responseFormat:`b64_json`,qualityTags:P.qualityTags,negativePrompt:P.negativePrompt},I={activeProvider:`novelai`,imageStyle:`guoman`,novelai:N,openaiCompatible:P,apiZero:F},_t=[],vt=`【整体风格与人物美型】

完全三次元真人摄影风格，真实人物、真实环境、真实镜头成像，不含任何二次元、插画、CG或游戏建模质感。

人物的身份、年龄和角色专属外貌设定为最高约束。在不违背这些设定的前提下，人物的美型度、英俊感、个人辨识度和镜头表现力必须得到充分强化。

真实感不等于普通化、路人化、粗糙化或刻意暴露缺点。人物应像现实中天生条件优越、经过严格选角且非常上镜的高颜值演员，在真实日常环境中被自然拍到。人物本身具有明确的男主感，英俊、精致、耐看、有魅力，但拍摄方式仍然自然、克制、非营业、非商业，不生成明星宣传照、时尚大片或网红写真。

人物必须在真实人类能够存在的范围内呈现较高的外貌吸引力。美型主要来自优越但自然的骨相比例、协调精致的五官、流畅的面部轮廓、适合脸型的发型、自然有神的眼神、舒展的体态、准确的镜头透视和恰当的光线，而不是依靠磨皮、瘦脸、大眼、尖下巴、隆鼻或人工整形感完成。

【五官、骨相与个人辨识度】

人物五官协调立体，面部比例优越，骨相清晰自然，正面、三分之二侧面和侧面轮廓都流畅好看。眉眼鼻唇之间的大小、间距、位置与衔接自然协调，不出现局部五官各自精致、组合起来却不协调的情况。

眉骨与眼窝具有符合人物年龄和设定的自然立体度。眼型漂亮、清晰而克制，眼神自然有神，具有情绪、专注感和生命力；不依靠夸张大眼、过度开眼角、浓重眼线、高亮玻璃瞳孔或动漫式眼睛制造吸引力。

鼻梁、鼻尖与鼻翼结构自然利落，具有真实骨骼和软组织过渡，不生成过高、过窄、过尖或人工雕刻感明显的鼻子。唇形清晰自然，嘴角、面颊和面部肌肉放松，不出现僵硬假笑、嘴唇过度饱满或统一模板化唇形。

下颌线清晰流畅，颏部比例协调，脸型精致但不尖削、不狭长、不呈倒三角锥形。头脸大小、额头、发际线、耳朵、颈部和肩线比例自然，不出现大头、短颈、窄肩、过小头围或失衡的头身比例。

人物可以根据角色设定呈现清冷、温柔、成熟、少年感、慵懒、斯文、锋利、沉稳或疏离等不同类型的英俊，不将所有男性统一生成同一种网红脸、偶像脸或模板化精致脸。

保留角色具有辨识度的脸型倾向、发色、瞳色、眉眼特征、痣、疤痕、胎记以及其他稳定外貌特征。允许轻微而真实的面部不对称，使人物看起来像具体存在的人，而不是由完美零件拼合出的标准面孔。

不要因为追求纪实感而故意降低颜值、弱化骨相、增加疲惫感、土气感、粗糙感或不利镜头变形。画面应像从一组真实日常照片中挑选出的最上镜、最有神、最能体现人物魅力的一帧，而不是随机截取的普通或狼狈瞬间。

【年龄、体型与角色一致性】

人物年龄、面部骨骼成熟度、身高、身体比例、体型和气质必须准确符合角色设定，不得因美型化而幼态化、成人化、老化或失真。

未成年角色不得成人化；年轻角色不得生成儿童般的面部骨骼与身体比例；成熟角色不得统一变成幼态小脸、细弱颈部、尖下巴或少年偶像外形。成熟人物应保留符合年龄的骨骼结构、眼周层次、身体体量与稳定气场，但不刻意增加衰老、疲态或粗粝感。

人物体态舒展自然，头肩比例、颈肩线、胸背体量、腰胯关系和四肢长度符合设定。男性角色应具有符合其年龄、职业和生活方式的真实男性体态，可以清瘦、修长、匀称、结实或成熟稳重，但不能统一生成窄肩、细腰、纸片般单薄或不符合角色设定的身形。

【即时成像摄影质感】

采用清透干净的即时成像摄影风格，模拟拍立得柔和自然的色彩、轻微显影质感与真实生活记录氛围。

画面本身不含任何可读文字、标题、字幕、logo、签名或水印。

即时成像质感只体现在轻微显影层次、柔和色彩过渡、细腻颗粒和极轻微胶片晕光上，不使用浓重复古滤镜，不把画面处理成陈旧、褪色、灰暗或泛黄的老照片。

【光线与色彩】

明亮柔和的自然光，曝光准确，空气感清澈通透。人物面部获得自然、柔和且具有塑形效果的光线，使眉骨、鼻梁、眼窝、唇部和下颌轮廓清晰但不过分锐利。

色彩自然低饱和，略带浅暖，但不泛黄、不偏绿、不呈棕褐色。白色干净中性，暗部清晰通透，高光柔润，仅带极轻微的胶片晕光。

保留皮肤、发丝、衣物、食物、植物、木材、玻璃、金属和环境物品各自真实的局部色彩、明暗层次与材质差异。不同物体保持各自的固有色，不使用同一种浅暖、奶油色或粉彩滤镜覆盖整个画面，不漂白，不粉彩化，不把所有物品统一处理成低对比度色块。

【皮肤、发丝与真实材质】

画面清晰自然，带有微弱、均匀、近看可见的细腻胶片颗粒，但颗粒不影响五官、眼睛、皮肤、发丝和材质细节。

肤色真实、健康、柔润，保留自然皮肤纹理、细微起伏、轻微血色和真实面部明暗。面部允许自然美化与镜头优化，但不过度磨皮，不消除全部皮肤结构，不产生蜡像皮肤、塑料皮肤、硅胶皮肤或AI假脸。

不刻意突出粗大毛孔、油光、痘印、黑眼圈、皱纹或粗粝质感，也不把这些细节作为体现“真实”的主要方式。皮肤真实感应来自自然纹理、光线变化和细微色差，而不是故意放大瑕疵。

人物发丝自然细致，发型轮廓干净并能够自然修饰脸型，保留少量符合情境的真实碎发。发丝具有正常方向、密度、发根和光泽，不形成塑料发片、头盔状发型或过度蓬松的假发感。

衣物具有正常褶皱、垂坠感、厚度和面料纹理。人物与环境处于同一真实光源之下，肤色、发丝、衣物、背景和投影关系自然统一，不出现抠图感、贴图感、悬浮感或人物与背景光线不一致。

【镜头、构图与抓拍状态】

采用符合真实摄影规律的自然镜头透视。人物近景或半身画面优先使用正常人像焦段的透视效果，保持五官和脸型比例准确，避免手机超广角贴脸、鼻部放大、额头拉伸、脸侧变形和头身比例失真。

构图自然松弛，主体明确，取景完整，具有真实日常抓拍感。人物动作、视线、姿态和表情符合当下情境，不强行正对镜头，不使用证件照姿势、标准模特站姿、僵硬端正坐姿或夸张营业式表情。

抓拍感来自自然发生的动作、注意力方向、轻微构图偏差和生活状态，而不是来自闭眼、表情失控、嘴部扭曲、身体变形、极端角度或故意拍丑。人物即使没有看向镜头，也应保持自然上镜，面部轮廓清楚，眼神、动作和神态具有吸引力。

允许轻微生活痕迹、自然衣物褶皱、没有完全整理的少量发丝、正在使用或已经使用过的物品，以及不刻意的小幅构图偏差，使画面具有真实发生过的感觉，但整体不凌乱、不失焦、不失衡，不削弱人物的美型与视觉吸引力。

背景保留适量可辨认的环境信息，空间透视真实，景深自然克制。主体清晰，背景可以轻微柔化，但不大面积虚化成无法辨认的色块。人物与背景之间具有真实空间距离和光影联系。

整体氛围安静、温柔、亲近，像某个普通却值得珍藏的日常瞬间，被即时成像相机自然记录下来。画面不是精心布置的商业摄影，但人物本身明显英俊、上镜、有辨识度，使普通瞬间也具有值得珍藏的吸引力。`,yt=`避免人物普通化、路人化、故意丑化、疲惫化、土气化，以及用不利角度、广角畸变或失控表情体现所谓真实感。

避免二次元、动漫脸、插画感、手绘感、3D游戏建模、CG角色、塑料人偶、蜡像、硅胶脸、AI假脸、换脸感、脸部拼接感。

避免过度精修、网红整容脸、模板化美男、蛇精脸、过尖下巴、过窄脸型、夸张大眼、玻璃珠瞳孔、过高鼻梁、过尖鼻头、填充感嘴唇、僵硬假笑、千人一面和年龄失真。

避免通过磨皮、瘦脸、大眼、削骨、隆鼻、锐化或浓妆强行制造高颜值。避免人物五官单独精致但整体比例不协调，避免左右眼不一致、五官漂移、面部结构混乱、正侧脸不一致。

避免昏暗灰脏、浓重颗粒、严重褪色、黄绿偏色、棕褐复古调、强烈怀旧滤镜、强烈直闪、过曝死白、死黑暗部、大面积雾化、粉彩化、奶油滤镜、糖水滤镜、过度锐化、过度虚化、过度磨皮和廉价滤镜。

避免影楼写真、商业广告、明星宣传照、时尚大片、杂志封面、海报构图、偶像营业照、刻意摆拍、过度氛围化、混乱背景、文字乱码和额外水印。`,bt=`高品质2.5次元半写实美型插画风格，融合精致国漫人物设计与真实自然的摄影逻辑。人物应具有明确的美型角色设计感和主角感，而不是普通真人经过插画滤镜处理后的效果。整体介于真人摄影与纯二次元插画之间，保留真实自然的人体比例、空间透视、环境材质和光影关系，同时对人物五官、脸部轮廓、眼睛、发型和身材比例进行适度理想化与精致化处理。

人物俊美、漂亮、精致而具有辨识度，达到高品质国漫主角或乙女游戏角色的视觉完成度。五官建立在真实骨骼结构之上，比例协调且经过审美优化。脸部轮廓流畅清晰，下颌线精致但不过度削尖；眉形、眼型和面部结构具有明确设计感；眼睛可比真人比例略大，虹膜清澈细腻、层次丰富、眼神明亮有神，但不生成夸张日漫大眼或玻璃珠眼睛；鼻梁、鼻尖、唇形和面中结构自然立体，正面与侧面轮廓都具有美感。

美型不等于幼态化。人物的面部骨骼成熟度、身高、身体比例、神态与气质必须符合设定年龄。成年人物不能画成未成年人，未成年人物也不能使用成熟性感或成人化的身体特征。不同人物应保留各自明确的五官特征、发色、瞳色、标志性细节和个人气质，不因美化而变成同一张AI标准脸。

人物皮肤干净、细腻、柔润通透，具有自然血色和柔和的半写实明暗结构。皮肤比完全真人摄影更加精致，但仍保留面部体积、骨骼转折和适度质感，不画成毫无结构的白色平面，也不生成塑料皮肤或蜡像质感。头发具有漂亮而自然的造型设计，轮廓精致，发束、发丝、碎发与受光层次清楚，不形成僵硬的大块发片或廉价游戏建模效果。

身形比例修长协调，肩颈、腰线、四肢和手部兼具真实人体逻辑与角色美型感。姿态舒展自然，不使用不合理的超长四肢、纸片身体、过窄肩膀或夸张腰臀比例。服装具有真实褶皱、垂坠感与面料纹理，人物、服装和环境的光线方向一致，不出现贴图感、抠图感或悬浮感。

模拟清透干净的即时成像摄影质感，具有拍立得般柔和自然的色彩、轻微显影感和真实日常记录氛围。画面本身不含任何可读文字、标题、字幕、logo、签名或水印。

使用明亮柔和的自然光，曝光准确，空气感清澈通透。色彩自然低饱和，整体略带浅暖，但不泛黄、不偏绿。白色保持干净中性，暗部清晰通透，高光柔润，仅带极轻微的胶片晕光。保留皮肤、发丝、衣物、食物、植物、木材、玻璃、金属及环境物品各自真实的局部色彩、明暗层次和材质差异，不漂白、不粉彩化，不使用单一颜色滤镜覆盖整个画面。

画面清晰自然，带有微弱、均匀、近看可见的细腻胶片颗粒。颗粒只用于增加即时成像的触感，不影响人物五官、虹膜、发丝、服装纹理与环境材质细节。画面边缘柔和而清楚，不进行过度锐化，也不制造大面积朦胧失焦效果。

构图自然松弛，主体明确，取景完整，具有真实生活中的随手记录感。人物虽然拥有明显的美型角色设计和主角级外貌，但动作、视线、神态和表情应自然地融入现实日常情境，不像站在镜头前展示角色。避免标准立绘站姿、正面证件照姿势、角色宣传姿势、夸张营业式表情和僵硬摆拍。

允许出现轻微生活痕迹、自然衣物褶皱、没有完全整理的碎发、使用过的物品和不刻意的小幅构图偏差，使画面像偶然捕捉到的真实瞬间，但整体不凌乱、不失焦、不失衡。背景保留适量可辨认的环境信息，空间关系明确，景深自然克制，不把背景完全虚化成色块，也不让复杂环境抢夺主体。

整体安静、温柔、清透、亲近。人物具有令人心动的精致美型感，画面却不呈现为角色海报、商业宣传图或正式立绘，而像一位本就拥有国漫或乙游主角级外貌的人，在某个普通、私密且值得珍藏的日常瞬间，被拍立得般的即时影像自然记录下来。`,xt=`避免完全真人照片、真人照片直接套插画滤镜、纯二次元平涂、日系萌系大眼、Q版、儿童绘本感、夸张动漫表情、厚重赛璐璐阴影、粗糙线稿、明显笔刷堆积、欧美卡通、低完成度插画。

避免普通路人脸、平庸纪实脸、AI网红脸、蛇精尖脸、过尖下巴、过度幼态、夸张卧蚕、玻璃珠大眼、空洞眼神、千人一面、五官漂移、年龄失真、塑料感3D建模、廉价手游建模、游戏截图、蜡像皮肤、无结构磨皮和人物与环境光影不一致。

避免昏暗灰脏、浓重颗粒、严重褪色、黄绿偏色、棕褐复古调、强烈怀旧滤镜、强烈直闪、过曝死白、死黑暗部、大面积雾化、粉彩化、糖水滤镜、过度锐化、过度虚化、商业广告、时尚大片、影楼写真、海报构图、角色宣传立绘、刻意摆拍、混乱背景、文字乱码和额外水印。`,L=[...ce,{id:`style-openai-gpt-trajectory-clear-polaroid`,name:`轨迹 · 三次元真人拍立得`,providerScope:`openai-gpt`,positivePrompt:vt,negativePrompt:yt},{id:`style-openai-gpt-trajectory-2-5d-polaroid`,name:`轨迹 · 2.5D半写实拍立得`,providerScope:`openai-gpt`,positivePrompt:bt,negativePrompt:xt},{id:`soft-polaroid-compatible`,name:`柔光拍立得 / 兼容接口`,providerScope:`openai-gpt`,positivePrompt:`一张柔和胶片质感的随手拍，暖色室内光，轻微颗粒，构图自然亲密，像刚刚用手机拍下来发给对方。`,negativePrompt:`过曝，欠曝，强闪光，廉价影楼感，过度修图`},{id:`clean-anime-snapshot-compatible`,name:`清透动画随拍 / 兼容接口`,providerScope:`openai-gpt`,positivePrompt:`清透细腻的动画插画风格，线条干净，色彩柔和，背景有生活感，画面像自然抓拍而不是摆拍。`,negativePrompt:`线条混乱，背景空洞，光照扁平，肢体结构错误`},{id:`style-openai-compatible-1779814872010`,name:`少年漫`,providerScope:`openai-gpt`,positivePrompt:`偏精修的少年漫画彩图风格，线条明确，结构清晰，光影利落，人物有张力和完成度，但整体仍保持干净、美型和现代感。`,negativePrompt:`避免肌肉刻画夸张、表情太凶、画面过硬、动作别扭、背景粗糙。`},{id:`style-openai-compatible-1779814906957`,name:`居家`,providerScope:`openai-gpt`,positivePrompt:`温暖舒适的居家照片风格，柔和室内光线，色调偏暖，氛围安静亲密，画面有生活气息但不凌乱，整体给人轻松陪伴的感觉。`,negativePrompt:``},{id:`style-openai-compatible-1779815156168`,name:`胶片风景`,providerScope:`openai-gpt`,positivePrompt:`柔和胶片质感的环境摄影风格，带轻微颗粒，色彩自然偏暖，明暗过渡柔和，画面有旧照片般的温度和真实感。`,negativePrompt:`避免颗粒过重、故意做旧过头、画质脏乱、偏色严重、复古滤镜太假。`},{id:`style-openai-compatible-1779815270533`,name:`静物`,providerScope:`openai-gpt`,positivePrompt:`低饱和、安静克制的环境摄影风格，色彩柔和偏灰，画面简洁，注重空间里的物件、光线和留白，整体有平静、成熟、日常的质感`,negativePrompt:``},{id:`style-openai-compatible-1779848616830`,name:`成男`,providerScope:`openai-gpt`,positivePrompt:`氛围感，容貌极度英俊，眼睛绝美，五官立体度高，面部高折叠度，国漫风，手机壁纸尺寸`,negativePrompt:``},{id:`style-openai-gpt-semi-realistic-guoman`,name:`2.5次元半写实国漫`,providerScope:`openai-gpt`,positivePrompt:`2.5次元半写实国漫插画风，乙女游戏高品质角色立绘质感。自然真实的人体比例与准确骨骼结构，精致立体的面部轮廓，五官协调耐看，介于写实与二次元之间。皮肤细腻通透，带有自然柔和的肌理与明暗过渡；眼睛清澈通透，虹膜纹理精细，高光自然；发丝柔软蓬松、根根分明。高级低饱和配色，柔和电影感布光，细腻光影层次，人物轮廓干净清晰，背景简洁克制，高完成度，保持二维手绘插画质感。`,negativePrompt:`真人摄影，纯3D渲染，塑料感，蜡像感，油腻皮肤，过度磨皮，纯二次元平涂，低幼卡通，Q版，五官扁平，脸部僵硬，眼睛过大，荧光瞳孔，女性化男脸，尖锐蛇精脸，人体比例错误，肩颈结构错误，手指畸形，发丝成块，轮廓模糊，高饱和，过度曝光，死黑阴影，复杂凌乱背景。`},{id:`style-openai-gpt-airp-casual-phone-snapshot`,name:`日常手机随拍`,providerScope:`openai-gpt`,positivePrompt:`普通手机镜头拍摄的自然随手照，轻微广角和真实透视，现场光线，构图不刻意但主体明确。保留少量真实拍摄的不完美，姿态和表情自然，像聊天中临时拍下并立即发给对方的一张照片，不是专业写真或宣传海报。`,negativePrompt:`专业棚拍，广告大片，对称海报构图，电影海报，过度打光，过度精修，人物站桩，僵硬摆拍`},{id:`style-openai-gpt-airp-mirror-selfie`,name:`镜面自拍`,providerScope:`openai-gpt`,positivePrompt:`真实合理的镜面自拍，手机与持机手自然出现，人物和镜中反射严格对应，镜面空间、左右关系和透视正确。人物姿态放松，视线看向手机屏幕或镜面，环境与当前场景一致。`,negativePrompt:`重复身体，额外人脸，错误反射，镜中人物动作不一致，多余手机，多余手臂，镜面断裂，左右关系错误，无来源摄影视角`},{id:`style-openai-gpt-airp-first-person-sharing`,name:`第一人称分享`,providerScope:`openai-gpt`,positivePrompt:`适合角色分享：食物；礼物；手里的东西；眼前的风景；桌面；宠物；正在做的事。第一人称视角，像角色正在用手机记录自己眼前的画面。镜头高度、手部出现方式和物体距离合理，重点是角色此刻想分享给对方的对象或场景，不强行出现人物正脸。`,negativePrompt:``},{id:`style-openai-gpt-airp-night-low-light`,name:`夜间低光`,providerScope:`openai-gpt`,positivePrompt:`真实夜间手机摄影氛围，光源来自现场的路灯、室内灯、店铺灯或屏幕光，暗部仍保留必要细节，轻微高感颗粒，肤色和物体颜色自然。画面安静、有夜晚空气感，但不过度赛博朋克化。`,negativePrompt:`全黑死黑，人物脸部漂白，强烈霓虹，赛博朋克滤镜，过度降噪，塑料皮肤，光源方向混乱，蓝紫色偏严重`},{id:`style-openai-compatible-mature-male-couple`,name:`合照`,providerScope:`openai-gpt`,positivePrompt:`双人同框合照，画面中有两位清晰绝美主体，人物之间有自然亲密的互动和明确站位，不像拼贴。一位主角为成熟英俊男性，氛围感，容貌极度英俊，眼睛绝美，五官立体度高，面部高折叠度，气质沉稳克制。另一位绝美人物与他自然同框，脸部清晰自然，比例协调。两人距离较近但姿态真实，适合情侣合照、生活照、手机壁纸。国漫风，精致恋爱向插画，高级柔和光影，清透色彩，电影感构图，手机壁纸尺寸`,negativePrompt:`单人照，只有一个人，裁掉其中一人，人物融合，脸部融合，重复人物，额外人物，陌生第三人，错位构图，拼贴感，低质量，畸形手，脸崩`},{id:`style-openai-compatible-mature-male-selfie-couple`,name:`恋爱合照`,providerScope:`openai-gpt`,positivePrompt:`双人合照，近距离同框，画面中有两位清晰绝美主体，像角色亲手拍下的照片。其中一位主角为成熟英俊男性，氛围感，容貌极度英俊，眼睛绝美，五官立体度高，面部高折叠度，气质沉稳温柔。两人靠得很近，互动自然亲密，有真实生活感和恋爱氛围，不像摆拍。脸部清晰，五官精致，比例协调，柔和室内光或夜景光，国漫风，精致恋爱向插画，手机壁纸尺寸`,negativePrompt:`单人照，只有一个人，裁掉其中一人，人物融合，脸部融合，重复人物，额外人物，陌生第三人，距离太远，拼贴感，低质量，畸形手，脸崩`},{id:`style-openai-compatible-mature-male-real-couple`,name:`真人合照`,providerScope:`openai-gpt`,positivePrompt:`双人同框真人感合照，画面中有两位清晰主体，像真实拍摄的人物照片，成熟英俊男性，五官立体，眼睛深邃好看，气质沉稳温柔，高颜值但自然不过分夸张。另一位人物与他自然同框，互动亲密自然，像情侣或暧昧对象的日常合照。整体为三次元真实摄影风格，皮肤质感自然，轻微肤纹，真实光影，生活感，高级氛围感，构图干净，电影感，手机壁纸尺寸`,negativePrompt:`二次元，国漫风，动漫插画，Q版，卡通，3D建模感，假脸，塑料皮肤，过度磨皮，网红滤镜，单人照，只有一个人，人物融合，脸部融合，重复人物，第三人，肢体畸形，手部异常，裁掉其中一人，模糊脸，低清晰度`},{id:`gemini-nano-banana-natural-snapshot`,name:`Gemini / Nano Banana 自然随拍`,providerScope:`openai-gemini`,size:`1024x1536`,positivePrompt:`自然生活随拍，真实手机摄影感，构图轻松，光线柔和，人物状态自然，细节清晰，有亲近的日常氛围。`,negativePrompt:`过度修图，塑料皮肤，摆拍感，水印，文字，低清晰度，畸形手`}],St=new Map(L.map(e=>[e.id,e])),Ct=new Set([`soft-polaroid`,`clean-anime-snapshot`]),wt=new Set([`style-openai-gpt-trajectory-clear-polaroid`,`style-openai-gpt-trajectory-2-5d-polaroid`]),Tt=`os_photo_style_presets_migration`,R=`trajectory-camera-dual-style-v2-2026-08-09`,Et=`os_managed_openai_gpt_style_preset_dismissals`,Dt=[`style-openai-gpt-trajectory-clear-polaroid`,`style-openai-gpt-trajectory-2-5d-polaroid`,`style-openai-gpt-semi-realistic-guoman`,`style-openai-gpt-airp-casual-phone-snapshot`,`style-openai-gpt-airp-mirror-selfie`,`style-openai-gpt-airp-first-person-sharing`,`style-openai-gpt-airp-night-low-light`],Ot=new Set(Dt),z={standard:{model:`BAAI/bge-m3`,rerankModel:`BAAI/bge-reranker-v2-m3`,baseUrl:`https://api.siliconflow.cn/v1`},enhanced:{model:`Qwen/Qwen3-Embedding-8B`,rerankModel:`Qwen/Qwen3-Reranker-8B`,baseUrl:`https://api.siliconflow.cn/v1`,dimensions:1024}},kt={openai:{baseUrl:z.enhanced.baseUrl,model:z.enhanced.model,rerankModel:z.enhanced.rerankModel,dimensions:z.enhanced.dimensions},cohere:{baseUrl:`https://api.cohere.com/v2`,model:`embed-v4.0`,rerankModel:`rerank-v3.5`}};function B(e){return s(e)}function V(e){return typeof e==`string`?e.trim():``}function At(e){let t=V(e?.model),n=t.split(/[/:]/).filter(Boolean).pop()||t,r=`${String(e?.baseUrl||``)} ${n}`.toLowerCase();return/gemini|generativelanguage|googleapis|nano[-_\s]?banana|imagen/.test(r)?`gemini`:`gpt`}function H(e){return V(e).replace(/\/+$/,``)}function jt(e,t,n,r){let i=typeof e==`number`?e:typeof e==`string`&&e.trim()?Number(e):NaN;return Number.isFinite(i)?Math.max(n,Math.min(r,Math.round(i))):t}function Mt(e,t=D){let n=typeof e==`number`?e:typeof e==`string`&&e.trim()?Number(e):NaN,r=Number.isFinite(t)?t:D;return Number.isFinite(n)?Math.round(Math.min(2,Math.max(0,n))*100)/100:r}function Nt(e){return e===`cohere`?`cohere`:`openai`}function U(e,t=k){return{baseUrl:H(e?.baseUrl)||t.baseUrl,apiKey:V(e?.apiKey),model:V(e?.model)||t.model,temperature:Mt(e?.temperature,t.temperature??.85),useGeminiJailbreak:e?.useGeminiJailbreak===!0,useDeepSeekMode:e?.useDeepSeekMode===!0,disablePrefill:e?.disablePrefill===!0,streamChat:e?.streamChat===!0}}function W(e){let t=V(e?.weatherApiKey),n=e?.weatherProvider===`openweathermap`?`openweathermap`:e?.weatherProvider===`openmeteo`?`openmeteo`:t?`openweathermap`:O.weatherProvider,r=V(e?.xhsMcpConfig?.serverUrl),i=r===`http://localhost:18060/mcp`&&e?.xhsMcpConfig?.enabled!==!0&&!V(e?.xhsMcpConfig?.loggedInUserId)&&!V(e?.xhsMcpConfig?.loggedInNickname)?`http://localhost:18061/api`:r||O.xhsMcpConfig?.serverUrl||`http://localhost:18061/api`,a=V(e?.canvaMcpConfig?.serverUrl)||O.canvaMcpConfig?.serverUrl||`http://localhost:18062/api`,o=V(e?.phoneAwarenessSource),s=o===`android`||o===`bridge`?o:O.phoneAwarenessSource||`auto`,c=V(e?.phoneAwarenessBridgeConfig?.serverUrl)||O.phoneAwarenessBridgeConfig?.serverUrl||`http://localhost:18063/api`,l=sn(e?.newsPlatforms);return{...O,...e||{},mcpServers:Gt(e?.mcpServers),mcpOrchestrationLimits:re(e?.mcpOrchestrationLimits),modelScopeMcp:Bt(e?.modelScopeMcp),standaloneAiMcpToolPermissions:It(e?.standaloneAiMcpToolPermissions),standaloneAiMcpServerBindings:Rt(e?.standaloneAiMcpServerBindings),weatherProvider:n,weatherApiKey:t,weatherCity:V(e?.weatherCity)||O.weatherCity,newsApiKey:V(e?.newsApiKey),newsPlatforms:l.length>0?l:O.newsPlatforms,firecrawlEnabled:e?.firecrawlEnabled===!0,firecrawlApiKey:V(e?.firecrawlApiKey),notionApiKey:V(e?.notionApiKey),notionDatabaseId:V(e?.notionDatabaseId),notionNotesDatabaseId:V(e?.notionNotesDatabaseId)||void 0,feishuAppId:V(e?.feishuAppId),feishuAppSecret:V(e?.feishuAppSecret),feishuBaseId:V(e?.feishuBaseId),feishuTableId:V(e?.feishuTableId),xhsEnabled:e?.xhsEnabled===!0,xhsMcpConfig:{enabled:e?.xhsMcpConfig?.enabled===!0,serverUrl:i,loggedInUserId:V(e?.xhsMcpConfig?.loggedInUserId)||void 0,loggedInNickname:V(e?.xhsMcpConfig?.loggedInNickname)||void 0,instructions:typeof e?.xhsMcpConfig?.instructions==`string`?e.xhsMcpConfig.instructions:void 0},canvaEnabled:e?.canvaEnabled===!0,canvaMcpConfig:{enabled:e?.canvaMcpConfig?.enabled===!0,serverUrl:a,workspaceLabel:V(e?.canvaMcpConfig?.workspaceLabel)||void 0,instructions:typeof e?.canvaMcpConfig?.instructions==`string`?e.canvaMcpConfig.instructions:void 0},phoneAwarenessEnabled:e?.phoneAwarenessEnabled===!0,phoneAwarenessSource:s,phoneAwarenessBridgeConfig:{enabled:e?.phoneAwarenessBridgeConfig?.enabled===!0,serverUrl:c},phoneAwarenessWindowHours:jt(e?.phoneAwarenessWindowHours,O.phoneAwarenessWindowHours||24,1,72),phoneAwarenessMaxApps:jt(e?.phoneAwarenessMaxApps,O.phoneAwarenessMaxApps||5,1,10),cacheMinutes:typeof e?.cacheMinutes==`number`&&Number.isFinite(e.cacheMinutes)?e.cacheMinutes:O.cacheMinutes}}function G(e,t,n,r){let i=typeof e==`number`?e:typeof e==`string`&&e.trim()?Number(e):NaN;return Number.isFinite(i)?Math.max(n,Math.min(r,i)):t}function Pt(e){return V(e)||t.elevenLabs.modelId}function K(e){return!!e&&typeof e==`object`&&!Array.isArray(e)}function q(e){let t=V(e);return!t||/[\u0000-\u001f\u007f-\u009f]/.test(t)||t===`__proto__`||t===`prototype`||t===`constructor`?``:t}function Ft(e){if(!K(e))return{};let t={};for(let[n,r]of Object.entries(e)){let e=q(n);if(!e||!K(r)||Object.prototype.hasOwnProperty.call(t,e))continue;let i={};for(let[e,t]of Object.entries(r)){let n=q(e);!n||!K(t)||Object.prototype.hasOwnProperty.call(i,n)||typeof t.enabled==`boolean`&&(t.persistentApproval!==`ask`&&t.persistentApproval!==`always`||(i[n]={enabled:t.enabled,persistentApproval:t.persistentApproval}))}Object.keys(i).length>0&&(t[e]=i)}return t}function It(e){let t=K(e)?e:{};return{chatgpt:Ft(t.chatgpt),claude:Ft(t.claude)}}function Lt(e){if(!K(e))return{};let t={};for(let[n,r]of Object.entries(e)){let e=q(n);if(!e||!K(r)||Object.prototype.hasOwnProperty.call(t,e))continue;let i=Array.isArray(r.excludedTools)?[...new Set(r.excludedTools.flatMap(e=>{let t=typeof e==`string`?q(e):``;return t?[t]:[]}))].slice(0,512):[];t[e]={enabled:r.enabled===!0,...i.length>0?{excludedTools:i}:{}}}return t}function Rt(e){let t=K(e)?e:{};return{chatgpt:Lt(t.chatgpt),claude:Lt(t.claude)}}function zt(e){return K(e)?Object.fromEntries(Object.entries(e).flatMap(([e,t])=>{let n=V(e);return n&&typeof t==`string`?[[n,t.trim()]]:[]})):{}}function Bt(e){if(!K(e))return{accessToken:``,installations:{}};let t={};if(K(e.installations))for(let n of Object.values(e.installations)){if(!K(n))continue;let e=V(n.serverId),r=V(n.mcpServerConfigId),i=V(n.name);!e||!r||!i||t[e]||(t[e]={serverId:e,mcpServerConfigId:r,name:i,envInfo:zt(n.envInfo),remoteUrl:V(n.remoteUrl)||void 0,installedAt:typeof n.installedAt==`number`&&Number.isFinite(n.installedAt)?n.installedAt:0,lastResolvedAt:typeof n.lastResolvedAt==`number`&&Number.isFinite(n.lastResolvedAt)?n.lastResolvedAt:void 0})}let n={};if(K(e.pendingDeployments))for(let r of Object.values(e.pendingDeployments)){if(!K(r))continue;let e=V(r.serverId),i=V(r.name),a=r.requestedAt;!e||!i||t[e]||n[e]||typeof a!=`number`||!Number.isFinite(a)||a<0||(n[e]={serverId:e,name:i,envInfo:zt(r.envInfo),requestedAt:a,nextCheckAt:typeof r.nextCheckAt==`number`&&Number.isFinite(r.nextCheckAt)&&r.nextCheckAt>=0?r.nextCheckAt:void 0})}let r={accessToken:V(e.accessToken),installations:t};return Object.keys(n).length>0&&(r.pendingDeployments=n),r}function Vt(e){return K(e)?e:void 0}function Ht(e){return/^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/.test(e)}function Ut(e){if(!K(e))return;let t=e.status===`paired`||e.status===`needs_repair`||e.status===`revoked`||e.status===`error`||e.status===`unpaired`?e.status:void 0;if(t)return{status:t,gatewayId:V(e.gatewayId)||void 0,name:V(e.name)||void 0,serverUrl:V(e.serverUrl)||void 0,adminUrl:V(e.adminUrl)||void 0,version:V(e.version)||void 0,pairedAt:typeof e.pairedAt==`number`&&Number.isFinite(e.pairedAt)?e.pairedAt:void 0,revokedAt:typeof e.revokedAt==`number`&&Number.isFinite(e.revokedAt)?e.revokedAt:void 0,lastError:V(e.lastError)||void 0}}function Wt(e){try{let t=new URL(e),n=t.hostname.toLowerCase();return(t.protocol===`http:`||t.protocol===`https:`)&&!t.username&&!t.password&&!t.hash&&(n===`127.0.0.1`||n===`[::1]`||n===`::1`)}catch{return!1}}function Gt(e){if(!Array.isArray(e))return[];let t=new Set,n=[];for(let r of e){if(!K(r))continue;let e=V(r.id),i=V(r.name),a=V(r.serverUrl);if(!e||!i||!a||t.has(e))continue;t.add(e);let o=Array.isArray(r.customHeaders)?r.customHeaders.flatMap(e=>{if(!K(e))return[];let t=V(e.name);return!t||!Ht(t)||typeof e.value!=`string`?[]:[{name:t,value:e.value.trim()}]}):[],s=r.kind===`termux`?`termux`:void 0;if(s!==`termux`&&(r.transport===`localRelay`||r.transport===`local-relay`||r.transport===`capacitor`||r.transport===`loopback`))continue;let c=s===`termux`&&/^mcp_[0-9a-f]{32}$/.test(V(r.secretRef))?V(r.secretRef):void 0,l=s===`termux`&&/^mcp_[0-9a-f]{32}$/.test(V(r.adminSecretRef))?V(r.adminSecretRef):void 0,u=Ut(r.pairingState??r.pairing),ee=s!==`termux`||Wt(a),d=V(r.adminUrl)||u?.adminUrl,te=s===`termux`&&d&&Wt(d)?d:void 0,f=s===`termux`?r.pairingStatus===`paired`||r.pairingStatus===`needs_repair`||r.pairingStatus===`revoked`||r.pairingStatus===`error`||r.pairingStatus===`unpaired`?r.pairingStatus:u?.status||(c?`paired`:`unpaired`):void 0,p=Array.isArray(r.cachedTools)?r.cachedTools.flatMap(e=>{if(!K(e))return[];let t=V(e.name),n=Vt(e.inputSchema);if(!t||!n)return[];let r=Vt(e.outputSchema),i=Vt(e.annotations),a=e.effect===`read`||e.effect===`write`||e.effect===`destructive`||e.effect===`unknown`?e.effect:void 0;return[{name:t,title:V(e.title)||void 0,description:V(e.description)||void 0,inputSchema:n,outputSchema:r,...i?{annotations:i}:{},...a?{effect:a}:{},...typeof e.idempotent==`boolean`?{idempotent:e.idempotent}:{}}]}):[];n.push({id:e,name:i,enabled:r.enabled===!0&&(s!==`termux`||f===`paired`&&!!c&&ee),serverUrl:a,...s===`termux`?{kind:s,transport:`localRelay`}:{},...s!==`termux`&&(r.transport===`fetch`||r.transport===`localRelay`||r.transport===`local-relay`||r.transport===`capacitor`||r.transport===`loopback`)?{transport:r.transport}:{},proxyMode:s===`termux`?void 0:r.proxyMode===`direct`||r.proxyMode===`local`||r.proxyMode===`cloudflare`||r.proxyMode===`modelscope`?r.proxyMode:void 0,proxyUrl:s===`termux`?void 0:V(r.proxyUrl)||void 0,proxyTargetId:s===`termux`?void 0:V(r.proxyTargetId)||void 0,proxyToken:s===`termux`?void 0:V(r.proxyToken)||void 0,bearerToken:s===`termux`?void 0:V(r.bearerToken)||void 0,...s===`termux`?{secretRef:c,adminSecretRef:l,adminUrl:te,trustMode:r.trustMode===`full`?`full`:`prompt`,pairing:u,pairingState:u,pairingStatus:f}:{},customHeaders:s===`termux`?[]:o,timeoutMs:ne(typeof r.timeoutMs==`number`?r.timeoutMs:void 0),cachedTools:p,connectionStatus:r.connectionStatus===`connected`||r.connectionStatus===`connecting`||r.connectionStatus===`error`?r.connectionStatus:`idle`,lastConnectedAt:typeof r.lastConnectedAt==`number`&&Number.isFinite(r.lastConnectedAt)?r.lastConnectedAt:void 0,lastConnectionError:V(r.lastConnectionError)||void 0,protocolVersion:V(r.protocolVersion)||void 0,instructions:typeof r.instructions==`string`?r.instructions:void 0})}return n}function Kt(e){return e===`fishAudio`||e===`mossland`?e:t.synthesisProvider}function qt(e){return e===`elevenlabs`||e===`fishAudio`||e===`mossland`?e:t.voiceCallProvider}function Jt(e){return e===`wav`?`wav`:t.mossland.format}function Yt(e){return e===`low`||e===`balanced`||e===`normal`?e:t.fishAudio.latency}function Xt(e){return e===`low`||e===`balanced`||e===`normal`?e:t.fishAudio.voiceCallLatency}function Zt(e){return t.fishAudio.voiceCallModel}function Qt(e){return e===`wav`||e===`pcm`||e===`opus`||e===`mp3`?e:t.fishAudio.format}function $t(e){let n=Number(e);return n===64||n===192?n:t.fishAudio.mp3Bitrate}function en(e){let n=Number(e);return n===24e3||n===32e3||n===48e3||n===64e3?n:t.fishAudio.opusBitrate}function tn(e){let n=Number(e);return!Number.isFinite(n)||n<100||n>300?t.fishAudio.voiceCallChunkLength:Math.round(n)}function nn(e){let i=Kt(e?.synthesisProvider),a=e?.preprocessConfig?.prompt??t.preprocessConfig.prompt,o=n(a)?r(i):a;return{...t,...e||{},synthesisProvider:i,voiceCallProvider:qt(e?.voiceCallProvider),baseUrl:V(e?.baseUrl)||t.baseUrl,apiKey:V(e?.apiKey),groupId:V(e?.groupId),model:V(e?.model)||t.model,voiceSetting:{...t.voiceSetting,...e?.voiceSetting||{}},audioSetting:{...t.audioSetting,...e?.audioSetting||{}},preprocessConfig:{...t.preprocessConfig,...e?.preprocessConfig||{},prompt:o},elevenLabs:{...t.elevenLabs,...e?.elevenLabs||{},apiKey:V(e?.elevenLabs?.apiKey),voiceId:V(e?.elevenLabs?.voiceId),modelId:Pt(e?.elevenLabs?.modelId),languageCode:V(e?.elevenLabs?.languageCode),stability:G(e?.elevenLabs?.stability,t.elevenLabs.stability,0,1),similarityBoost:G(e?.elevenLabs?.similarityBoost,t.elevenLabs.similarityBoost,0,1),style:G(e?.elevenLabs?.style,t.elevenLabs.style,0,1),speed:G(e?.elevenLabs?.speed,t.elevenLabs.speed,.7,1.2),useSpeakerBoost:e?.elevenLabs?.useSpeakerBoost===!0},fishAudio:{...t.fishAudio,...e?.fishAudio||{},apiKey:V(e?.fishAudio?.apiKey),baseUrl:V(e?.fishAudio?.baseUrl)||t.fishAudio.baseUrl,referenceId:V(e?.fishAudio?.referenceId),model:V(e?.fishAudio?.model)||t.fishAudio.model,voiceCallModel:Zt(e?.fishAudio?.voiceCallModel),latency:Yt(e?.fishAudio?.latency),voiceCallLatency:Xt(e?.fishAudio?.voiceCallLatency),format:Qt(e?.fishAudio?.format),sampleRate:G(e?.fishAudio?.sampleRate,t.fishAudio.sampleRate,8e3,48e3),mp3Bitrate:$t(e?.fishAudio?.mp3Bitrate),opusBitrate:en(e?.fishAudio?.opusBitrate),temperature:G(e?.fishAudio?.temperature,t.fishAudio.temperature,0,1),topP:G(e?.fishAudio?.topP,t.fishAudio.topP,0,1),chunkLength:Math.round(G(e?.fishAudio?.chunkLength,t.fishAudio.chunkLength,50,1e3)),voiceCallChunkLength:tn(e?.fishAudio?.voiceCallChunkLength),normalize:e?.fishAudio?.normalize!==!1},mossland:{...t.mossland,...e?.mossland||{},apiKey:V(e?.mossland?.apiKey),baseUrl:V(e?.mossland?.baseUrl)||t.mossland.baseUrl,voiceId:V(e?.mossland?.voiceId),model:V(e?.mossland?.model)||t.mossland.model,version:V(e?.mossland?.version),format:Jt(e?.mossland?.format)},voiceModify:e?.voiceModify===null?void 0:e?.voiceModify?{...t.voiceModify||{pitch:0,intensity:0,timbre:0},...e.voiceModify}:t.voiceModify}}function rn(e){return{...i,...e||{},groqApiKey:V(e?.groqApiKey),siliconflowApiKey:V(e?.siliconflowApiKey),baseUrl:V(e?.baseUrl)||void 0,model:V(e?.model)||void 0,language:V(e?.language)||void 0,voiceCallManualSend:e?.voiceCallManualSend===!0}}function an(e){if(!e||typeof e!=`object`)return null;let t=e,n=V(t.id),r=V(t.name);return!n||!r?null:{id:n,name:r,config:U(t.config||{},k)}}function on(e){if(!e||typeof e!=`object`)return null;let t=e,n=V(t.id),r=V(t.name),i=V(t.content);return!n||!r||!i?null:{id:n,name:r,content:i}}function sn(e){return Array.isArray(e)?e.map(e=>V(e)).filter(Boolean):[]}function cn(e){let t=V(e);return at.includes(t)?t:I.activeProvider}function ln(e){let t=V(e);return ot.includes(t)?t:I.imageStyle}function un(e,t=`novelai`,n=void 0){let r=V(e).toLowerCase();return r===`openai-gpt`?`openai-gpt`:r===`openai-gemini`||r===`gemini`||r===`nano-banana`||r===`nano_banana`?`openai-gemini`:r===`openai-compatible`||r===`openai`||r===`gpt`?At(n)===`gemini`?`openai-gemini`:`openai-gpt`:st.includes(r)?r:t}function dn(e){let t=V(e);return ct.includes(t)?t:P.responseFormat}function fn(e){let t=V(e);return lt.includes(t)?t:P.quality||``}function pn(e){let t=V(e);return ut.includes(t)?t:P.style||``}function mn(e){let t=V(e);return dt.includes(t)?t:P.background||``}function hn(e){let t=V(e);return ft.includes(t)?t:P.outputFormat||``}function gn(e){let t=V(e);return pt.includes(t)?t:P.moderation||``}function _n(e){if(!(e==null||e===``))return dn(e)}function vn(e){if(!(e==null||e===``))return fn(e)||void 0}function yn(e){if(!(e==null||e===``))return pn(e)||void 0}function bn(e){if(!(e==null||e===``))return mn(e)||void 0}function xn(e){if(!(e==null||e===``))return hn(e)||void 0}function Sn(e){if(!(e==null||e===``))return gn(e)||void 0}function Cn(e,t=N.model){let n=V(e);return rt.includes(n)?n:t}function wn(e){return e.normalize(`NFKC`).trim().toLowerCase().replace(/\+\+/g,`pp`).replace(/[^a-z0-9]+/g,``)}function Tn(e,t){let n=V(e);if(!n)return;let r=wn(n);for(let e of t)if([e.value,e.label,...e.aliases||[]].map(wn).includes(r))return e.value}function En(e,t=N.sampler){return Tn(e,j)||t}function Dn(e,t=N.noiseSchedule){return Tn(e,M)||t}function On(e){let t=V(e);return t?Tn(t,j):void 0}function kn(e){let t=V(e);return t?Tn(t,M):void 0}function J(e,t,n,r,i){let a=typeof e==`number`?e:typeof e==`string`&&e.trim()?Number(e):NaN;if(!Number.isFinite(a))return t;let o=Math.min(r,Math.max(n,a));return i?Math.round(o/i)*i:o}function An(e,t=P.size){let n=V(e).replace(/[×]/g,`x`).replace(/\s+/g,``);if(!n)return t;let r=n.match(/^(\d{2,5})x(\d{2,5})$/i);return r?`${Number(r[1])}x${Number(r[2])}`:n.toLowerCase()===`auto`?`auto`:n}function Y(e,t,n,r){if(e==null||e===``)return t;let i=typeof e==`number`?e:typeof e==`string`&&e.trim()?Number(e):NaN;return Number.isFinite(i)?Math.min(r,Math.max(n,Math.round(i))):t}function jn(e){let t=Cn(e?.model),n=En(e?.sampler),r=A(t)&&(n===`ddim`||n===`ddim_v3`)?`k_euler_ancestral`:n;return{...N,...e||{},apiUrl:H(e?.apiUrl)||N.apiUrl,apiToken:V(e?.apiToken),model:t,width:J(e?.width,N.width,64,1600,64),height:J(e?.height,N.height,64,1600,64),steps:J(e?.steps,N.steps,1,50),scale:J(e?.scale,N.scale,0,10),sampler:r,noiseSchedule:A(t)?`karras`:Dn(e?.noiseSchedule),qualityTags:V(e?.qualityTags)||N.qualityTags,negativePrompt:V(e?.negativePrompt)||N.negativePrompt}}function Mn(e){let t=e||{};return{...P,...t,baseUrl:H(t.baseUrl),apiKey:V(t.apiKey),model:V(t.model)||P.model,size:An(t.size),responseFormat:dn(t.responseFormat??t.response_format),n:Y(t.n,P.n||null,1,10),quality:fn(t.quality),style:pn(t.style),background:mn(t.background),outputFormat:hn(t.outputFormat??t.output_format),outputCompression:Y(t.outputCompression??t.output_compression,P.outputCompression||null,0,100),moderation:gn(t.moderation),user:V(t.user),stream:t.stream===!0,partialImages:Y(t.partialImages??t.partial_images,P.partialImages||null,1,3),extraRequestBody:V(t.extraRequestBody),qualityTags:V(t.qualityTags)||P.qualityTags,negativePrompt:V(t.negativePrompt)||P.negativePrompt}}function Nn(e){let t=V(e?.size);return{...F,...e||{},size:mt.includes(t)?t:F.size,qualityTags:V(e?.qualityTags)||F.qualityTags,negativePrompt:V(e?.negativePrompt)||F.negativePrompt}}function X(e){let t=e&&typeof e==`object`?e:{},n=t.apiUrl!==void 0||t.apiToken!==void 0||t.noiseSchedule!==void 0;return{activeProvider:cn(t.activeProvider),imageStyle:ln(t.imageStyle),novelai:jn(n?t:t.novelai),openaiCompatible:Mn(t.openaiCompatible),apiZero:Nn(t.apiZero)}}function Pn(e,t){if(!e||typeof e!=`object`)return null;let n=e,r=X(n.config),i=V(n.id)||`image-api-preset-${t+1}`,a=Date.now();return{id:i,name:V(n.name)||`生图 API 预设 ${t+1}`,config:r,createdAt:typeof n.createdAt==`number`&&Number.isFinite(n.createdAt)?n.createdAt:a,updatedAt:typeof n.updatedAt==`number`&&Number.isFinite(n.updatedAt)?n.updatedAt:a}}function Fn(e){return Array.isArray(e)?e.map(Pn).filter(e=>!!e):_t}function In(e,t){if(!e||typeof e!=`object`)return null;let n=e,r=V(n.positivePrompt);if(!r)return null;let i=n.n===void 0?void 0:Y(n.n,null,1,10),a=n.outputCompression===void 0&&n.output_compression===void 0?void 0:Y(n.outputCompression??n.output_compression,null,0,100),o=n.partialImages===void 0&&n.partial_images===void 0?void 0:Y(n.partialImages??n.partial_images,null,1,3),s=n.stream;return{id:V(n.id)||`style-${t+1}`,name:V(n.name)||`风格 ${t+1}`,providerScope:un(n.providerScope,`novelai`,n),positivePrompt:r,negativePrompt:V(n.negativePrompt),model:V(n.model)||void 0,width:n.width===void 0?void 0:J(n.width,N.width,64,1600,64),height:n.height===void 0?void 0:J(n.height,N.height,64,1600,64),steps:n.steps===void 0?void 0:J(n.steps,N.steps,1,50),scale:n.scale===void 0?void 0:J(n.scale,N.scale,0,10),sampler:On(n.sampler),noiseSchedule:kn(n.noiseSchedule),size:n.size===void 0?void 0:An(n.size),responseFormat:_n(n.responseFormat??n.response_format),n:i,quality:vn(n.quality),openAIStyle:yn(n.openAIStyle??n.openaiStyle??n.openai_style??n.style),background:bn(n.background),outputFormat:xn(n.outputFormat??n.output_format),outputCompression:a,moderation:Sn(n.moderation),user:n.user===void 0?void 0:V(n.user),stream:typeof s==`boolean`?s:void 0,partialImages:o,extraRequestBody:n.extraRequestBody===void 0?void 0:V(n.extraRequestBody)}}function Ln(e){if(!Array.isArray(e))return L;let t=e.map(In).filter(e=>!!e);return t.length>0?t:L}function Rn(e){let t=e.filter(e=>!Ct.has(e.id)).map(e=>{let t=St.get(e.id);return t?wt.has(e.id)?t:{...e,providerScope:t.providerScope,model:t.model,size:t.size}:e}),n=new Set(t.map(e=>e.id));for(let e of L)n.has(e.id)||(t.push(e),n.add(e.id));return t}function zn(){let e=B(Et);return Array.isArray(e)?new Set(e.filter(e=>typeof e==`string`&&Ot.has(e))):new Set}function Bn(e,t){let n=!1,r=e.filter(e=>{let r=Ot.has(e.id)&&t.has(e.id);return r&&(n=!0),!r}),i=new Set(r.map(e=>e.id));for(let e of Dt){if(t.has(e)||i.has(e))continue;let a=St.get(e);a&&(r.push(a),i.add(e),n=!0)}return{presets:r,changed:n}}function Vn(e){return Array.isArray(e)?new Set(e.filter(e=>typeof e==`string`&&Ot.has(e))):new Set}function Hn(e,t){return{migrationVersion:R,presets:e,dismissedManagedPresetIds:[...t]}}function Un(e){let t=!!(e&&typeof e==`object`&&!Array.isArray(e)),n=t?e:null,r=Ln(n?.presets??e),i=Vn(n?.dismissedManagedPresetIds),a=!t||n?.migrationVersion!==R,o=Bn(a?Rn(r):r,i);return{state:Hn(o.presets,i),changed:a||o.changed}}function Wn(){let e=B(E),t=Ln(e),n=Array.isArray(e)&&f(Tt)!==R?Rn(t):t,r=zn();return Hn(Bn(n,r).presets,r)}function Gn(){o(E),o(Tt),o(Et)}async function Kn(e){await p(E,e);let t=await m(E);if(!t||t.migrationVersion!==R||!Array.isArray(t.presets))throw Error(`风格预设写入本地数据库后校验失败`)}function qn(e){return Array.isArray(e)?e.map(an).filter(e=>!!e):[]}function Jn(e){if(!Array.isArray(e))return[];let t=new Set;return e.map((e,n)=>{if(!e||typeof e!=`object`)return null;let r=e,i=U(r.config||{},k);if(!Yn(i))return null;let a=V(r.id)||`sub-${n+1}`;for(;t.has(a);)a=`${a}-${n+1}`;return t.add(a),{id:a,name:V(r.name)||`副 API ${n+1}`,enabled:r.enabled!==!1,config:i}}).filter(e=>!!e)}function Z(){let e=B(v);return e&&typeof e==`object`&&!Array.isArray(e)?e:{}}function Q(e){a(v,JSON.stringify(e))}function Yn(e){return!!(e?.apiKey&&e.baseUrl&&e.model)}function Xn(e){return V(e).toLowerCase().includes(`qwen3-embedding`)?`enhanced`:`standard`}function Zn(e,t){return e===`openai`?z[Xn(t)]:kt[e]}function Qn(e){let t=Nt(e?.provider),n=V(e?.model),r=Zn(t,n);return{provider:t,apiKey:V(e?.apiKey),baseUrl:H(e?.baseUrl)||r.baseUrl,model:n||r.model,rerankModel:r.rerankModel,dimensions:r.dimensions,rerankApiKey:V(e?.rerankApiKey),rerankUsePaid:e?.rerankUsePaid===!0}}function $n(){return U(B(Ve))}function er(e){return a(Ve,JSON.stringify(U(e)))}function tr(){return sn(B(He))}function nr(e){a(He,JSON.stringify(sn(e)))}function rr(){return qn(B(Ue))}function ir(e){return a(Ue,JSON.stringify(qn(e)))}function ar(){let e=U({apiKey:f(`sub_api_key`)??void 0,baseUrl:f(`sub_api_base_url`)??void 0,model:f(`sub_api_model`)??void 0});return Yn(e)?e:void 0}function or(e){if(!e){o(g),o(Ke),o(qe),o(Je);return}let t=U(e);a(g,JSON.stringify(t)),a(Ke,t.apiKey),a(qe,t.baseUrl),a(Je,t.model)}function sr(e){return{id:`secondary-default`,name:`副 API 1`,enabled:!0,config:e}}function $(){let e=B(_),t=Jn(e);if(t.length>0||Array.isArray(e))return t;let n=U(B(g));if(Yn(n))return[sr(n)];let r=ar();return r?[sr(r)]:[]}function cr(){let e=Z();return $().map(t=>({...t,cooldownUntil:e[t.id]?.cooldownUntil,lastError:e[t.id]?.lastError,lastUsedAt:e[t.id]?.lastUsedAt}))}function lr(e){let t=Jn(e);if(t.length===0){o(_),o(v),o(y),or(void 0);return}a(_,JSON.stringify(t));let n=new Set(t.map(e=>e.id)),r=Z(),i={};for(let e of n)r[e]&&(i[e]=r[e]);Q(i),or((t.find(e=>e.enabled)||t[0]).config)}function ur(e){let t=e;if(typeof t?.status==`number`)return t.status;let n=String(t?.message||e||``),r=n.match(/\b(?:HTTP|API|status)\s*(429|408|500|502|503|504)\b/i)||n.match(/\b(429|408|500|502|503|504)\b/);return r?Number(r[1]):null}function dr(e){let t=e,n=ur(e);if(n===429||n===408||n!==null&&n>=500&&n<600)return!0;let r=String(t?.name||``),i=String(t?.message||e||``);return/abort|timeout|network|failed to fetch/i.test(`${r} ${i}`)}function fr(e){let t=U(e);return $().find(e=>e.config.baseUrl===t.baseUrl&&e.config.apiKey===t.apiKey&&e.config.model===t.model)}function pr(e){let t=fr(e);if(!t)return;let n=Z();n[t.id]={...n[t.id],cooldownUntil:void 0,lastError:void 0,lastUsedAt:Date.now()},Q(n)}function mr(e,t){let n=fr(e);if(!n)return;let r=Date.now(),i=String(t?.message||t||`请求失败`).slice(0,160),a=dr(t),o=Z();o[n.id]={...o[n.id],cooldownUntil:a?r+Ye:o[n.id]?.cooldownUntil,lastError:i,lastUsedAt:o[n.id]?.lastUsedAt},Q(o)}function hr(){let e=$().filter(e=>e.enabled);if(e.length===0)return;let t=Date.now(),n=Z(),r=e.filter(e=>(n[e.id]?.cooldownUntil||0)<=t);if(r.length!==0)return r[0].config}function gr(){let e=$().filter(e=>e.enabled);if(e.length===0)return;let t=Date.now(),n=Z(),r=e.filter(e=>(n[e.id]?.cooldownUntil||0)<=t);if(r.length===0)return;let i=Number(f(`os_sub_api_pool_cursor`)||`0`),o=Number.isFinite(i)&&i>=0?i:0,s=r[o%r.length];return a(y,String((o+1)%r.length)),n[s.id]={...n[s.id],lastUsedAt:t},Q(n),s.config}function _r(){return f(`os_realtime_config`)===null?(S===`legacy`&&(x=null,S=null),x||(x=W(null),x)):(x=W(B(b)),S=`legacy`,x)}async function vr(){let e=await m(b);if(e){x=W(e),S=`indexeddb`;try{o(b)}catch{}return x}let t=B(b);return x=W(t),S=t?`legacy`:`indexeddb`,t&&(await p(b,x),o(b),S=`indexeddb`),x}async function yr(e){x=W(e),S=`write`,await p(b,x),o(b)}function br(){return nn(B(We))}function xr(e){a(We,JSON.stringify(nn(e)))}function Sr(){return rn(B(Ge))}function Cr(e){a(Ge,JSON.stringify(rn(e)))}function wr(){return X(B(C))}function Tr(e){a(C,JSON.stringify(X(e)))}function Er(){let e=B(w);return e?X(e):null}function Dr(e){a(w,JSON.stringify(X(e)))}function Or(){o(w)}function kr(){return Fn(B(T))}function Ar(e){a(T,JSON.stringify(Fn(e)))}function jr(){return Wn().presets}async function Mr(){let e=await m(E);if(e!==null){let t=Un(e);return t.changed&&await Kn(t.state),Gn(),t.state.presets}let t=Wn();return await Kn(t),Gn(),t.presets}async function Nr(e,t={}){let n=await m(E),r=n===null?Wn():Un(n).state,i=new Set(r.presets.map(e=>e.id)),a=Ln(e),o=new Set(a.map(e=>e.id)),s=Vn(r.dismissedManagedPresetIds);for(let e of Dt)t.trackManagedPresetRemovals!==!1&&i.has(e)&&!o.has(e)?s.add(e):o.has(e)&&s.delete(e);let c=Hn(a,s);return await Kn(c),Gn(),c.presets}function Pr(){return Qn({provider:f(`embedding_provider`)??void 0,apiKey:f(`embedding_api_key`)??void 0,baseUrl:f(`embedding_base_url`)??void 0,model:f(`embedding_model`)??void 0,rerankApiKey:f(`cohere_rerank_api_key`)??void 0,rerankUsePaid:f(tt)===`true`})}function Fr(e){let t=Qn(e);a(Xe,t.provider),a(Qe,t.baseUrl),a($e,t.model),a(tt,t.rerankUsePaid?`true`:`false`),t.apiKey?a(Ze,t.apiKey):o(Ze),t.rerankApiKey?a(et,t.rerankApiKey):o(et)}function Ir(){let e=B(nt);return Array.isArray(e)?e.map(on).filter(e=>!!e).filter(e=>!e.id.startsWith(`refine_`)):[]}function Lr(){return{backendUrl:te(),backendToken:u(),frontendOrigin:l(),ttsWsProxyUrl:d(),userId:ee(),resolutionDebug:c()}}function Rr(){let e=Lr();return!!(e.backendUrl&&e.backendToken)}function zr(){return{backend:Lr(),api:{primary:$n(),secondary:hr(),secondaryPool:$(),availableModels:tr(),presets:rr()},realtime:_r(),tts:br(),stt:Sr(),imageGeneration:{config:wr(),apiPresets:kr(),stylePresets:jr()},embedding:Pr()}}export{un as $,kr as A,ue as At,Sr as B,b as C,Fe as Ct,tr as D,Pe as Dt,rr as E,Te as Et,$n as F,Mr as G,Rr as H,_r as I,pr as J,vr as K,zr as L,Er as M,At as N,Ir as O,Re as Ot,jr as P,An as Q,hr as R,ut as S,Ie as St,Or as T,xe as Tt,Xn as U,br as V,A as W,Dn as X,Mt as Y,En as Z,dt as _,ze as _t,P as a,Ar as at,lt as b,Se as bt,O as c,Nr as ct,T as d,lr as dt,Be as et,C as f,Cr as ft,j as g,Ae as gt,M as h,ke as ht,N as i,Fr as it,wr as j,Pr as k,le as kt,z as l,er as lt,rt as m,je as mt,D as n,ir as nt,L as o,Tr as ot,w as p,xr as pt,mr as q,I as r,nr as rt,k as s,Dr as st,mt as t,gr as tt,gt as u,yr as ut,pt as v,Ne as vt,y as w,ve as wt,ct as x,Oe as xt,ft as y,Me as yt,cr as z};