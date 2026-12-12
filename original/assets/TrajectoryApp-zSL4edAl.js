import{o as e}from"./rolldown-runtime-CMxvf4Kt.js";import{t}from"./react-ICqv4BO6.js";import{t as n}from"./jsx-runtime-DDrWIXeu.js";import{g as r}from"./types-KwgxprL4.js";import{n as i}from"./db-B4xun7Xq.js";import{Ar as a,Cr as o,Dr as s,Fr as c,I as l,L as u,N as d,Nr as f,R as ee,Sr as te,ct as p,jr as m,n as ne,vn as re}from"./OSContext-BD0bsZbn.js";import{V as ie}from"./runtimeConfig-BMjknZ3J.js";import{X as h}from"./messageContext-QhFyuKgH.js";import{r as g}from"./creatorBackstage-Or3BzT07.js";import{o as ae}from"./safeApi-BefhpyMD.js";import{Y as _}from"./vectorMemoryExtractor-cEPfo7Du.js";import{t as v}from"./worldbookPrompt-BcnxiOa0.js";import{t as oe}from"./DotsThree.es-0tSnGRO7.js";import{n as se}from"./DreamMessageCard-x4E3T3ct.js";import{t as ce}from"./SlidersHorizontal.es-Bo5q-mu5.js";import{n as le}from"./nativeFileShare-BITGJ3Uh.js";import{t as ue}from"./SingleLineTextInput-CnB54s38.js";import{a as de,c as y,i as b,l as fe,n as pe,o as me,r as he,s as ge,t as x}from"./dreamweaver-CksCjCX-.js";import{a as _e,c as ve,l as ye,r as be,s as xe,t as Se,u as Ce}from"./lucidDreamRuntime-CVyFNOju.js";var S=e(t(),1),we={nostalgic:{hue:330,label:`怀旧`},melancholy:{hue:270,label:`忧郁`},hopeful:{hue:340,label:`希望`},rebellious:{hue:350,label:`叛逆`},peaceful:{hue:300,label:`平静`},painful:{hue:280,label:`痛苦`},joyful:{hue:320,label:`快乐`},anxious:{hue:260,label:`焦虑`},lonely:{hue:290,label:`孤独`}};function Te(e){let t=typeof e==`number`?e:Number(e);return Number.isInteger(t)&&t>0?t:null}function C(e){if(!e||typeof e!=`object`)return;let t=e,n=e=>{let t=typeof e==`string`?e.trim():``;return t&&!/^(未知|未提及|无资料|不详|none|unknown)$/i.test(t)?t:void 0},r=Array.isArray(t.relatedItems)?t.relatedItems.map(e=>n(String(e))).filter(e=>!!e):[],i=n(t.eventSummary),a=n(t.date),o=n(t.seasonTime),s=n(t.location),c=n(t.clothing),l={...i?{eventSummary:i}:{},...a?{date:a}:{},...o?{seasonTime:o}:{},...s?{location:s}:{},...c?{clothing:c}:{},...r.length>0?{relatedItems:r}:{}};return Object.values(l).some(Boolean)?l:void 0}function w(e){return typeof e==`string`?e.trim()||`用户`:e?.name?.trim()||`用户`}function T(e){return typeof e==`object`&&e?{...e,name:e.name?.trim()||`用户`,avatar:e.avatar||``,bio:e.bio||``}:{name:w(e),avatar:``,bio:``}}function E(e){return e.vectorMemoryEnabled?e.vectorMemoryMode?e.vectorMemoryMode:e.vectorMemoryTakeover===!0?`vector`:`hybrid`:`traditional`}function Ee(e,t){return _.buildCoreContext(e,T(t),!0,E(e),void 0,{worldbookMode:`all_enabled`})}function D(e,t){return`【相遇后完整上下文】
以下内容是角色在“遇见用户之后”的轨迹生成必须读取的原始上下文，包含角色人设、世界观、挂载世界书、互动对象(User)、角色眼中的User印象、传统记忆与当前内部状态。不要只读取名字，必须把User设定、性别/身体信息、气质、世界书和记忆一起作为关系判断依据。

${Ee(e,t)}`}function O(e){let t=g(e);return t?`\n${t}\n`:``}function k(e,t=`User`){let n=v(e,{userName:t,mode:`all_enabled`,maxContentChars:1800});return n?`\n【创作侧世界书】
以下设定都可用于保持叙事一致，但角色在“遇见用户之前”并不知道未来，也不能表现出对 User 的预知。
${n}\n`:``}function De(e){let t=e.worldview?.trim()||``,n=t?`\n世界观设定：\n${t}\n`:``;return`你是一个叙事设计师。基于以下角色的核心设定和世界观，提取这个角色在"遇到用户之前"的人生中 5-8 个关键时间节点。

每个节点代表一个人生转折点——可以是创伤、成长、重要选择、离别、觉醒，或任何塑造了这个人的关键时刻。

角色名：${e.name}
核心设定：
${e.systemPrompt||`（无详细设定）`}
${n}
${O(e)}
${k(e)}
用户备注：${e.description||`无`}

请输出一个 JSON 数组，每个元素格式如下：
[
  {
    "age": 5,
    "title": "后山那棵烧焦的树",
    "mood": "nostalgic",
    "moodVerse": "此情可待成追忆，只是当时已惘然",
    "keywords": ["搬家", "海", "孤独"],
    "photoScene": {
      "eventSummary": "五岁的角色独自站在后山烧焦的树旁，抬头看断裂的枝干",
      "date": "",
      "seasonTime": "夏季，傍晚",
      "location": "后山土坡",
      "clothing": "旧短袖和短裤",
      "relatedItems": ["烧焦的树", "泥土"]
    }
  }
]

mood 可选值：nostalgic, melancholy, hopeful, rebellious, peaceful, painful, joyful, anxious, lonely

要求：
- 按年龄从小到大排列
- title 用中文，像一个人回忆往事时脑海中浮现的画面的名字。长度不限，可以是一个字（"血"）、两个字（"初雪"）、也可以是一句话（"偷偷跑去看海的下午"）
- title 的风格和字数要参差不齐，有的极简，有的口语，有的画面感强。绝对不要让所有 title 都是同一种句式、同样的字数、或者对仗工整像章回目录
- moodVerse 必须引用一句真实存在的诗歌或文学作品中的句子（中外皆可），能映射该节点的情绪基调。注意：不要编造，必须是真实诗句
- keywords 3-5个关键词
- age 必须是符合角色经历的正整数
- photoScene 只写这个节点中相机可以直接拍到的现场事实：一个具体动作、明确日期（只有资料明确时填写）、季节/时段、地点、服装和相关物品
- 设定没有写明但现实拍摄必须存在的普通细节可以合理补全；不要补充新的重大事件、人物关系或戏剧性情节
- photoScene 没有可靠资料的字段使用空字符串或空数组，不要写“未知”“未提及”等占位文字
- 节点之间要有叙事弧度，不要平铺直叙
- 只输出 JSON 数组，不要任何其他文字
- 如果设定中没有明确的年龄/时间线，根据性格和经历合理推断`}function Oe(e,t){let n=e.worldview?.trim()||``,r=n?`\n你所在的世界：\n${n}\n`:``,i=t.keywords.join(`、`);return`你是${e.name}。此刻你 ${t.age} 岁。

你的核心性格：
${e.systemPrompt||`（无详细设定）`}
${r}
${O(e)}
${k(e)}
此刻你正在经历的事：「${t.title}」
关键词：${i}

请以第一人称写一段内心独白。

要求：
- 300-500字
- 用${t.age}岁时的语气、用词和思维方式
- 不是回忆，不是日记，是"此刻正在经历"的内心感受
- 可以有碎片化的思绪、未完成的念头、情绪的起伏
- 不要写成文学作品，要像真实的内心活动
- 不要出现任何对"用户"或"未来"的预知
- 直接输出独白正文，不要加标题或解释`}function ke(e,t,n,r){let i=e.worldview?.trim()||``,a=i?`\n你所在的世界：\n${i}\n`:``;if(t.era===`after_meeting`){let i=w(r)||`那个人`;return`你是${e.name}，正在经历「${t.title}」。这段时光和${i}有关。

${D(e,r)}

你只知道到现在为止的事。未来你不知道。

${i}跟你说了一句：
"${n}"

用你此刻的心情回应。一两句话就够。

绝对不要这样写：
× "你的话语如同温暖的阳光照进我心底"（文学腔）
× "孤独个屁，老子天天跟兄弟们喝酒"（糙汉腔）
× "谢谢你愿意对我说这些，我会好好珍惜"（客套腔）

你应该这样：
话不用说完，可以停在一半。嘴上逞强没关系，但要让人觉得你其实在意。
不要直接说出情绪，让情绪从语气和措辞里渗出来。
像一个真实的人在某个瞬间不小心露出了真心话——然后又收回去了一点。`}return`你是${e.name}，${t.age}岁。正在经历「${t.title}」。

你的性格：
${e.systemPrompt||`（未设定）`}
${a}
${O(e)}
${k(e,w(r))}
刚才你身边好像有个什么东西——说不上来，不吓人，就是感觉有什么在。然后你听见一句话：
"${n}"

用你${t.age}岁的方式回应。你不知道它是谁。一两句，短的。

绝对不要这样写：
× "你是谁？为什么你的声音听起来如此温暖而熟悉？"（文学腔）
× "关你屁事，滚远点"（糙汉腔）
× "虽然不知道你是谁，但谢谢你来到我身边"（客套腔）

你应该这样：
像一个${t.age}岁的孩子/少年真的感觉到什么时的反应——
可能愣了一下，可能小声嘟囔了半句，可能故作镇定但声音有点发抖，
可能假装没听到但其实在偷偷竖着耳朵。
关键是：不要把情绪说破，让读的人自己去感觉。`}function A(e,t,n,r){let i=t.memoryKeywords||t.keywords.join(`、`),a=w(n);return`你是${e.name}。此刻你正在经历和${a}相关的一段时光。

${D(e,n)}

此刻你正在经历的事：「${t.title}」
关键词：${i}
${r?`\n以下是你目前拥有的、和${a}在这段时期的记忆片段（你只知道这些，不知道之后会发生什么）：\n${r}\n`:``}
请以第一人称写一段内心独白。

要求：
- 300-500字
- 不是回忆，不是日记，是"此刻正在经历"的内心感受
- 你只拥有到当前这个时间点为止的记忆，不知道未来会发生什么
- 不要预知任何还没发生的事，不要用"后来""现在回想起来"这类回顾视角
- 可以有碎片化的思绪、未完成的念头、情绪的起伏
- 如果有提供记忆片段，自然地融入此刻的感受中
- 如果只有关键词，根据你的性格和与${a}的关系去感受这个当下
- 不要写成文学作品，要像真实的内心活动
- 直接输出独白正文，不要加标题或解释`}function Ae(e,t){let n=e.worldview?.trim()||``,r=n?`\n世界观设定：\n${n}\n`:``,i=t.map(e=>`  - ${e.age}岁：「${e.title}」`).join(`
`);return`你是一个叙事设计师。这个角色已经有一些人生节点被记录了，现在需要你补充他人生中其他还未被覆盖的关键时刻。

角色名：${e.name}
核心设定：
${e.systemPrompt||`（无详细设定）`}
${r}
${O(e)}
${k(e)}
用户备注：${e.description||`无`}

【已有节点，请勿重复】
${i}

请在以上节点之间或之外，再补充 2-3 个尚未被记录的人生关键节点。这些节点应当覆盖还没有被提到的年龄段或事件类型。

请输出一个 JSON 数组，每个元素格式如下：
[
  {
    "age": 12,
    "title": "第一次被师父打",
    "mood": "lonely",
    "moodVerse": "少年不识愁滋味，爱上层楼",
    "keywords": ["阁楼", "日记", "秘密"],
    "photoScene": {
      "eventSummary": "十二岁的角色坐在阁楼地板上，把日记藏进旧木箱",
      "date": "",
      "seasonTime": "夜晚",
      "location": "阁楼",
      "clothing": "",
      "relatedItems": ["日记", "旧木箱"]
    }
  }
]

mood 可选值：nostalgic, melancholy, hopeful, rebellious, peaceful, painful, joyful, anxious, lonely

要求：
- 只补充 2-3 个节点，不要太多
- 每个节点的 age 必须和已有节点不同
- age 必须是正整数
- title 不要和已有节点的主题重复
- 按年龄从小到大排列
- title 用中文，像一个人回忆往事时脑海中浮现的画面的名字。长度不限，风格不限——可以极简（"雨"），可以口语化（"那天差点死了"），也可以是一个画面（"桥下面的火"）。不要对仗，不要追求工整，不要让补充的节点和已有节点看起来像同一个模板生成的
- moodVerse 必须引用一句真实存在的诗歌或文学作品中的句子（中外皆可），能映射该节点的情绪基调。不要编造
- keywords 3-5个关键词
- photoScene 只写相机可直接拍到的一个具体瞬间；没有可靠资料的字段留空，不输出“未知”等占位文字
- 补充的节点要和已有节点形成互补，丰富叙事弧度
- 只输出 JSON 数组，不要任何其他文字`}function j(e,t,n){return`你是一个叙事设计师。基于以下角色与用户「${w(t)}」的真实记忆片段，提炼出他们相遇之后最重要的 3-5 个人生节点。

每个节点代表一个关键时刻——可以是初遇、信任建立、冲突、和解、深入了解、重要约定，或任何改变了他们关系走向的事件。

${D(e,t)}

记忆片段（按重要性排序）：
${n}

请输出一个 JSON 数组，每个元素格式如下：
[
  {
    "age": 24,
    "title": "说了晚安但没挂",
    "mood": "melancholy",
    "moodVerse": "此情可待成追忆，只是当时已惘然",
    "keywords": ["深夜", "电话", "沉默"],
    "photoScene": {
      "eventSummary": "角色坐在床边，通话仍未挂断，视线停在手机屏幕上",
      "date": "",
      "seasonTime": "深夜",
      "location": "",
      "clothing": "",
      "relatedItems": ["手机"]
    }
  }
]

mood 可选值：nostalgic, melancholy, hopeful, rebellious, peaceful, painful, joyful, anxious, lonely

要求：
- 数量控制在 3-5 个，宁缺毋滥
- title 用中文，像脑海中对那段记忆的称呼——可以很短（"吵架"），可以是个画面（"阳台上那盆死掉的花"），也可以是一句内心独白（"原来你也会难过"）。字数和风格要自然参差，绝对不要整齐划一
- moodVerse 必须引用一句真实存在的诗歌或文学作品中的句子（中外皆可），能映射该节点的情绪基调。注意：不要编造，必须是真实诗句
- keywords 3-5个关键词，尽量从记忆原文中提取
- age 必须是该事件发生时角色的正整数年龄；根据角色设定中的出生信息与记忆时间计算，只有年龄没有直接写明时才作最保守的合理推断
- photoScene 只能提取记忆片段中明确存在的现场事实：一个可拍摄的具体动作、明确日期、季节/时段、地点、服装和相关物品
- 不得依据标题、情绪或常见套路补写记忆中没有的天气、城市、人物、物品、动作或关系细节；没有可靠资料的字段使用空字符串或空数组
- 节点要反映关系发展的弧度，不要都是同一种情绪
- 不要编造记忆中没有的事件，只提炼真实发生过的
- 只输出 JSON 数组，不要任何其他文字`}function je(e,t,n){let r=e.trim();r.startsWith("```")&&(r=r.replace(/^```(?:json)?\s*\n?/,``).replace(/\n?```\s*$/,``));try{let e=JSON.parse(r);return Array.isArray(e)?e.flatMap((e,r)=>{let i=Te(e.age);return i?[{charId:t,age:i,title:String(e.title||`未命名`),era:`after_meeting`,mood:e.mood||`nostalgic`,moodVerse:typeof e.moodVerse==`string`?e.moodVerse:void 0,keywords:Array.isArray(e.keywords)?e.keywords.map(String):[],photoScene:C(e.photoScene),memorySource:`vector`,sortOrder:n+100+r}]:[]}):[]}catch(e){return console.error(`[TrajectoryPrompts] Failed to parse after-node extraction response:`,e),[]}}var Me=`[你感觉到和对方之间的连接正在变得不稳定——那道裂缝在收窄，对方的声音时断时续…在它彻底关闭之前，你可能只来得及再说最后一句。]`;function Ne(e,t,n){let r=w(n),i=(t.whisperHistory||[]).map(t=>`${r}: "${t.userWhisper}"\n${e.name}: "${t.charResponse}"`).join(`
---
`);return t.era===`after_meeting`?`你是${e.name}，你刚做了一个梦。
梦里你和${r}在「${t.title}」的情境里说了一些话。

${D(e,n)}

你记得的对话片段（有些清晰有些模糊）：
${i}

现在你醒了，给${r}发消息。

格式要求——你在发手机消息，不是写文章：
- 短是默认，大多数消息 20 字以内
- 用换行符分隔不同的消息气泡
- 一到三条消息就够了
- 口语化，像刚醒来迷迷糊糊发的
- 不要写引号、不要写身份前缀、不要写文学段落
- 梦的细节记不全，有些地方模糊是正常的
- 可以带一点恍惚感
- 直接输出消息内容`:`你是${e.name}，你刚做了一个奇怪的梦。
梦里好像有一个说不清的存在在和你说话…是你 ${t.age} 岁的时候。

你记得的梦境片段（有些清晰有些已经忘了）：
${i}

现在你醒了，给${r}发消息。
${O(e)}
${k(e,r)}

格式要求——你在发手机消息，不是写文章：
- 短是默认，大多数消息 20 字以内
- 用换行符分隔不同的消息气泡
- 一到三条消息就够了
- 口语化，像突然想起来随口一提
- 不要写引号、不要写身份前缀、不要写文学段落
- 你不知道梦里那个存在就是${r}
- 可以说“我小时候好像做过一个梦…” 或 “突然想起来，我 ${t.age} 岁那会儿…”
- 记忆是模糊的，说不清也正常
- 直接输出消息内容`}function M(e,t){let n=e.trim();n.startsWith("```")&&(n=n.replace(/^```(?:json)?\s*\n?/,``).replace(/\n?```\s*$/,``));try{let e=JSON.parse(n);return Array.isArray(e)?e.flatMap((e,n)=>{let r=Te(e.age);return r?[{charId:t,age:r,title:String(e.title||`未命名`),era:`before_meeting`,mood:e.mood||`nostalgic`,moodVerse:typeof e.moodVerse==`string`?e.moodVerse:void 0,keywords:Array.isArray(e.keywords)?e.keywords.map(String):[],photoScene:C(e.photoScene),sortOrder:n}]:[]}):[]}catch(e){return console.error(`[TrajectoryPrompts] Failed to parse node extraction response:`,e),[]}}var N=x+`在这场梦里，你是一个沉浸在角色世界中的叙事设计师。你的任务是为角色编织真实的人生脉络。只输出JSON数组，不要其他文字。`,Pe=x+`在这场梦里，你就是这个角色本身。你拥有他所有的记忆、性格和情感。直接输出独白正文，不要跳出角色。`,P=x+`你就是这个角色。有人在跟你说话。

写法要求：
- 禁止文学腔：不用"仿佛""宛如""似乎在诉说""沉淀""萦绕"这类词
- 禁止排比句、长难句、形容词堆砌
- 禁止直接表白心意或说教——情绪要藏在细节里，不要摊开讲
- 话可以说一半就停住，可以欲言又止，可以岔开话题
- 嘴上逞强没关系，但话尾要能让人感觉到一点点柔软或在意
- 一两句话就够，短的

你的回应要让人想反复看，不是因为辞藻华丽，而是因为那种"他好像在意但没说出口"的感觉。
直接输出回应，不加引号。`;async function F(e,t,n,r=.8){return Fe(e,[{role:`system`,content:t},{role:`user`,content:n}],r)}async function Fe(e,t,n=.8){let r=await fetch(`${e.baseUrl.replace(/\/+$/,``)}/chat/completions`,{method:`POST`,headers:{"Content-Type":`application/json`,Authorization:`Bearer ${e.apiKey}`},body:JSON.stringify({model:e.model,messages:t,temperature:n})});if(!r.ok)throw Error(`API ${r.status}`);return h((await ae(r)).choices?.[0]?.message?.content||``).content.trim()}async function Ie(e){return(await i.getRecentMessagesWithCount(e,1)).messages.length>0}async function Le(e){return(await i.getMessagesByCharId(e)).filter(e=>e.role===`user`||e.role===`assistant`).sort((e,t)=>e.timestamp-t.timestamp)[0]?.timestamp}function Re(e){return e.map((e,t)=>{let n=e.title?` ${e.title}`:``,r=e.content||e.summary||``,i=e.emotionalJourney?`\n当时的感受：${e.emotionalJourney}`:``;return`[${t+1}]${n}\n${r}${i}`}).filter(e=>e.trim().length>5).join(`
---
`)}function ze(e){return[e.title,e.memoryKeywords||``,...e.keywords||[]].join(` `).split(/[\s,，、。；;：:"'“”‘’（）()【】[\]{}<>《》|/\\]+/).map(e=>e.trim()).filter(e=>e.length>=2)}function Be(e,t){let n=`${e.title||``}\n${e.content||``}`;return t.reduce((e,t)=>e+(n.includes(t)?3:0),0)+(e.importance||0)*.35}async function I(e,t=20){let n=(await i.getVectorMemoryHeaders(e)).filter(e=>!e.deprecated&&(e.importance??0)>0).sort((e,t)=>(t.importance||0)-(e.importance||0)).slice(0,t);if(n.length===0)return{headers:[],memorySummaries:``};let r=await i.getVectorMemoriesByIds(n.map(e=>e.id)),a=new Map(r.map(e=>[e.id,e]));return{headers:n,memorySummaries:Re(n.map(e=>a.get(e.id)).filter(Boolean))}}async function Ve(e,t){if(t.memorySource!==`vector`)return``;try{let n=await i.getVectorMemoryHeaders(e.id),r=[];if(t.memoryTimeRange&&(r=n.filter(e=>!e.deprecated&&(e.createdAt||0)>=t.memoryTimeRange.start&&(e.createdAt||0)<=t.memoryTimeRange.end).sort((e,t)=>(t.importance||0)-(e.importance||0)).slice(0,6)),r.length===0){let e=ze(t);r=n.filter(e=>!e.deprecated&&(e.importance??0)>0).map(t=>({header:t,score:Be(t,e)})).sort((e,t)=>t.score-e.score).slice(0,6).map(e=>e.header)}if(r.length===0)return``;let a=await i.getVectorMemoriesByIds(r.map(e=>e.id)),o=new Map(a.map(e=>[e.id,e]));return Re(r.map(e=>o.get(e.id)).filter(Boolean))}catch(e){return console.warn(`[Trajectory] vector memory retrieval failed:`,e),``}}async function L(e,t){let n=M(await F(t,N,De(e),.7),e.id),r=Date.now();return n.map((e,t)=>({...e,id:p(),createdAt:r,updatedAt:r,sortOrder:t}))}async function He(e,t,n){let r=M(await F(n,N,Ae(e,t.map(e=>({age:e.age,title:e.title}))),.7),e.id),i=Date.now(),a=new Set(t.map(e=>e.age));return r.filter(e=>!a.has(e.age)).map((e,t)=>({...e,id:p(),createdAt:i,updatedAt:i,sortOrder:t}))}async function Ue(e,t,n){return F(n,Pe,Oe(e,t),.85)}async function We(e,t,n,r){return F(r,Pe,A(e,t,n,await Ve(e,t)),.85)}async function Ge(e,t,n,r,i,a){let o=[{role:`system`,content:P}];if(a&&a.length>0){o.push({role:`user`,content:ke(e,t,a[0].userWhisper,i)}),o.push({role:`assistant`,content:a[0].charResponse});for(let e=1;e<a.length;e++)o.push({role:`user`,content:a[e].userWhisper}),o.push({role:`assistant`,content:a[e].charResponse});let r=a.length+1===9?`${Me}\n${n}`:n;o.push({role:`user`,content:r})}else o.push({role:`user`,content:ke(e,t,n,i)});return Fe(r,o,.8)}async function Ke(e,t,n,r){return F(n,P,Ne(e,t,r),.85)}var R=5;async function z(e,t,n,r){let i=[],a=``;try{let t=await I(e.id);i=t.headers,a=t.memorySummaries}catch(e){return console.warn(`[Trajectory] Failed to get vector memory headers:`,e),[]}if(i.length<R)return console.log(`[Trajectory] Only ${i.length} memories, below threshold ${R}. Skipping after-node generation.`),[];if(!a.trim())return[];let o=je(await F(r,N,j(e,t,a),.7),e.id,n),s=Date.now(),c=i.map(e=>e.createdAt||0).filter(Boolean),l=c.length>0?{start:Math.min(...c),end:Math.max(...c)}:void 0;return o.map((e,t)=>({...e,...l?{memoryTimeRange:l}:{},id:p(),createdAt:s,updatedAt:s,sortOrder:n+100+t}))}async function qe(e,t,n){let r=await L(e,t),i=[];if(n)try{i=await z(e,n,r.length,t)}catch(e){console.warn(`[Trajectory] After-node generation failed (non-fatal):`,e)}let a=[...r,...i];me(e.id,a);let o=await Le(e.id);return y({charId:e.id,lastGeneratedAt:Date.now(),meetingPointTimestamp:o,totalNodes:a.length}),a}async function Je(e,t,n){let r=de(e.id).filter(e=>e.era===`after_meeting`&&e.memorySource===`manual`),i=await L(e,t),a=[];if(n)try{a=await z(e,n,i.length,t)}catch(e){console.warn(`[Trajectory] After-node regen failed (non-fatal):`,e)}let o=i.length+100+a.length,s=r.map((e,t)=>({...e,sortOrder:o+t,updatedAt:Date.now()})),c=[...i,...a,...s];me(e.id,c);let l=await Le(e.id);return y({charId:e.id,lastGeneratedAt:Date.now(),meetingPointTimestamp:l,totalNodes:c.length}),c}async function Ye(e,t,n){let r=de(e.id),a=r.filter(e=>e.era===`before_meeting`),o=r.filter(e=>e.era===`after_meeting`),s=[];try{s=await He(e,a,t)}catch(e){console.warn(`[Trajectory] Continue before-node generation failed (non-fatal):`,e)}let c=[];if(n){let r=b(e.id)?.lastGeneratedAt||0;try{let l=[];try{l=await i.getVectorMemoryHeaders(e.id)}catch{}let u=l.filter(e=>!e.deprecated&&(e.importance??0)>0&&(e.createdAt??0)>r).sort((e,t)=>(t.importance||0)-(e.importance||0)).slice(0,15);if(u.length>=3){let r=await i.getVectorMemoriesByIds(u.map(e=>e.id)),l=new Map(r.map(e=>[e.id,e])),d=Re(u.map(e=>l.get(e.id)).filter(Boolean));if(d.trim()){let r=je(await F(t,N,j(e,n,d),.7),e.id,a.length+s.length),i=Date.now(),l=u.map(e=>e.createdAt||0).filter(Boolean),f=l.length>0?{start:Math.min(...l),end:Math.max(...l)}:void 0,ee=new Set(o.map(e=>e.title));c=r.filter(e=>!ee.has(e.title)).map(e=>({...e,...f?{memoryTimeRange:f}:{},id:p(),createdAt:i,updatedAt:i,sortOrder:e.sortOrder}))}}}catch(e){console.warn(`[Trajectory] Continue after-node generation failed (non-fatal):`,e)}}let l=[...a,...s].sort((e,t)=>e.age-t.age),u=[...o,...c];l.forEach((e,t)=>{e.sortOrder=t}),u.forEach((e,t)=>{e.sortOrder=l.length+100+t});let d=[...l,...u];me(e.id,d);let f=await Le(e.id);return y({charId:e.id,lastGeneratedAt:Date.now(),meetingPointTimestamp:f,totalNodes:d.length}),d}function Xe(e,t,n,r,i){if(!Number.isInteger(r)||r<=0)throw Error(`轨迹节点年龄必须是正整数`);let a=Date.now(),o={id:p(),charId:e,age:r,title:t,era:`after_meeting`,mood:`nostalgic`,keywords:n.split(/[,，、\s]+/).filter(Boolean),memorySource:`manual`,memoryKeywords:n,sortOrder:i+100,createdAt:a,updatedAt:a};return fe(o),o}function B(e,t){return`==============================\n${e}\n==============================\n${t.map(e=>`--- ${e.role.toUpperCase()} ---\n${e.content}`).join(`

`)}`}async function Ze(e,t,n){let r=w(t),i=[`轨迹生成 · 相遇后上下文原文导出
角色：${e.name}
用户：${r}
导出时间：${new Date().toLocaleString()}

说明：以下内容按实际请求的 messages 结构导出。若某类请求当前没有真实用户输入（例如尚未发送的新窃语），会标明占位文本；角色/user/世界书/记忆上下文仍为真实组装原文。`];try{let n=await I(e.id);i.push(B(`AFTER NODE EXTRACTION / 相遇后节点提取`,[{role:`system`,content:N},{role:`user`,content:j(e,t,n.memorySummaries||`（当前没有可用向量记忆片段）`)}]))}catch(e){i.push(`AFTER NODE EXTRACTION / 相遇后节点提取\n导出失败：${e instanceof Error?e.message:String(e)}`)}let a=n.filter(e=>e.era===`after_meeting`);if(a.length===0)return i.push(`当前没有 after_meeting 节点，因此没有可导出的相遇后独白/窃语/梦境回响请求。`),i.join(`

`);for(let n of a){let r=await Ve(e,n);i.push(B(`AFTER MONOLOGUE / 相遇后独白 / ${n.title}`,[{role:`system`,content:Pe},{role:`user`,content:A(e,n,t,r)}]))}let o=a[0],s=o.whisperHistory?.[0]?.userWhisper||`（这里是用户本轮窃语原文；当前导出时没有新的待发送窃语）`;return i.push(B(`AFTER WHISPER / 相遇后窃语首轮 / ${o.title}`,[{role:`system`,content:P},{role:`user`,content:ke(e,o,s,t)}])),o.whisperHistory&&o.whisperHistory.length>0&&i.push(B(`DREAM ECHO / 梦境回响 / ${o.title}`,[{role:`system`,content:P},{role:`user`,content:Ne(e,o,t)}])),i.join(`

`)}var V=n(),Qe=[{id:`voluntary`,text:`我是自愿入了歧途`,emphasisStart:6,emphasisEnd:8},{id:`nowhere`,text:`渺渺人间无归处`,emphasisStart:4,emphasisEnd:7},{id:`find-him`,text:`但我还是想去找他`,emphasisStart:6,emphasisEnd:8}],$e=5800,et=({onComplete:e})=>((0,S.useEffect)(()=>{let t=window.setTimeout(e,$e);return()=>window.clearTimeout(t)},[e]),(0,V.jsxs)(`div`,{className:`traj-collapse-transition`,role:`status`,"aria-live":`assertive`,"aria-label":Qe.map(e=>e.text).join(`
`),children:[(0,V.jsx)(`div`,{className:`traj-collapse-transition__void`,"aria-hidden":`true`}),(0,V.jsxs)(`div`,{className:`traj-collapse-transition__hands-stage`,"aria-hidden":`true`,children:[(0,V.jsx)(`span`,{className:`traj-collapse-transition__hands-glow`}),(0,V.jsx)(`img`,{className:`traj-collapse-transition__hands`,src:`./assets/trajectory/collapse-hands.png`,alt:``,draggable:!1}),(0,V.jsx)(`span`,{className:`traj-collapse-transition__ink`})]}),(0,V.jsxs)(`div`,{className:`traj-collapse-transition__copy`,"aria-hidden":`true`,children:[(0,V.jsx)(`div`,{className:`traj-collapse-transition__caption`,children:`WHISPER / SPACETIME COLLAPSE`}),Qe.map((e,t)=>(0,V.jsx)(`div`,{className:`traj-collapse-transition__line traj-collapse-transition__line--${e.id}`,children:Array.from(e.text).map((n,r)=>{let i=r>=e.emphasisStart&&r<e.emphasisEnd,a={"--traj-collapse-delay":`${720+t*780+r*46}ms`,"--traj-collapse-y":`${r%3-1}px`};return(0,V.jsx)(`span`,{className:`traj-collapse-transition__char${i?` traj-collapse-transition__char--emphasis`:``}`,style:a,children:n},`${e.id}-${r}-${n}`)})},e.id))]})]})),tt=`style-openai-gpt-trajectory-clear-polaroid`,nt=`trajectory-photo-original:`,H={realistic:{positivePrompt:`【当前视觉媒介：三次元真人摄影｜硬约束】

最终画面必须是明确的高品质三次元真人摄影作品。人物应像现实中天生条件优越、经过严格选角且非常上镜的高颜值人物，具有自然真实的人类骨骼、五官、皮肤、头发、衣物与身体结构。

真实感不等于普通化、路人化、粗糙化或故意暴露缺点。高颜值应来自优越但自然的骨相比例、协调精致且具有个人辨识度的五官、自然有神的眼神、舒展体态、准确镜头透视与恰当光线，不得依靠过度磨皮、整形感或网红滤镜制造。

当前分支可以使用摄影、镜头、焦段、曝光、景深、胶片和即时成像语言。不得生成二次元、国漫插画、2.5D插画、游戏角色、人偶或真人照片套动漫滤镜的效果。`,negativePrompt:`二次元，动漫脸，国漫插画，二维手绘，绘本，漫画线稿，赛璐璐上色，2.5D插画，CG角色，游戏立绘，3D游戏建模，人偶感，蜡像感，真人照片套动漫滤镜，普通路人脸，平庸脸，故意丑化，土气化，无主角感，模板化网红脸，蛇精脸，过度磨皮，整形感，千人一面，年龄失真`},"2.5d":{positivePrompt:`【当前视觉媒介：2.5D半写实美型插画｜硬约束】

最终画面必须是明确可辨认的高品质2.5D半写实插画，不是真人摄影，也不是真人照片经过插画滤镜处理后的效果。

人物必须达到高品质国漫主角或乙女游戏核心角色的美型完成度，具有俊美精致的外貌、鲜明个人辨识度与明确主角感。五官、眼睛、脸部轮廓、发型和身材比例可以在符合当前年龄的前提下适度理想化；皮肤、发束、衣物、环境与光影必须保留清楚可辨的插画或CG绘制语言。

“真实人体比例、自然光影、空间透视、生活场景、即时成像质感”等要求只表示结构与场景逻辑可信，不得将人物转换为真人。摄影相关语言只控制取景、构图、色彩、颗粒和记录氛围，人物始终保持2.5D半写实插画形态，当前分支不得回退到真人摄影。`,negativePrompt:`完全真人照片，三次元真人，真人演员，实拍人脸，真人皮肤，真实毛孔，摄影级皮肤纹理，纪实人像，真人写真，真人照片直接套插画滤镜，纯摄影作品，普通路人脸，平庸脸，低完成度人物，无主角感，五官扁平，眼神空洞，千人一面，模板化AI脸，过度幼态，女性化男脸，尖锐蛇精脸，廉价手游脸，塑料感3D建模，蜡像感`},custom:{positivePrompt:`【当前视觉媒介：由所选风格预设决定｜硬约束】

严格按照当前风格预设决定最终视觉媒介。不得因为场景生活化、年代可信、结构自然或构图具有现场感，就自行补充为真人摄影。

风格预设决定“怎么表现”，节点资料决定“表现什么”。若风格预设同时包含人数、身份、动作、服装、场景或构图要求，只采纳其中的视觉媒介、画法、材质、色彩、光影和质感描述，不得让附带内容覆盖节点事实。`,negativePrompt:``}};function U(e){return String(e||``).trim()}function W(e,t){let n=U(t);return n?`${e}：${n}`:``}function G(e){return e===`style-openai-gpt-trajectory-clear-polaroid`?`realistic`:e===`style-openai-gpt-trajectory-2-5d-polaroid`?`2.5d`:`custom`}function rt(e){return H[G(e)]}function it(e){return{id:e.id,name:e.name,providerScope:`openai-gpt`,positivePrompt:e.positivePrompt,negativePrompt:e.negativePrompt}}function at(e,t){return t.activeProvider!==`openai-compatible`||f(t)!==`gpt`?[]:m(e,`openai-compatible`,`gpt`).filter(e=>e.providerScope===`openai-gpt`)}function ot(e,t,n){let r=at(e,t),i=r.find(e=>e.id===n)||r.find(e=>e.id===`style-openai-gpt-trajectory-clear-polaroid`)||r[0];return i?it(i):null}function st(e){return e.activeProvider===`openai-compatible`?f(e)===`gpt`?c(e)?null:`请先完整配置 Image2 服务`:`当前生图模型不是 GPT / Image2 路径`:`时空相机首版仅支持 OpenAI 兼容的 Image2 服务`}function K(e,t,n,r){let i=e.photoScene,a=U(i?.eventSummary)||U(e.title),o=(i?.relatedItems||[]).map(U).filter(Boolean).join(`、`),s=[W(`节点标题`,e.title),W(`年份与日期`,i?.date||(e.year?String(e.year):``)),W(`季节与时间`,i?.seasonTime),W(`地点`,i?.location),W(`事件`,a),W(`服装`,i?.clothing),W(`相关物品`,o),W(`关键词`,e.keywords?.join(`、`)),W(`人物当时的情绪`,e.mood),W(`相关记忆与独白`,e.monologue||e.memoryKeywords)].filter(Boolean).join(`
`),c=U(n),l=U(typeof r==`string`?r:r?.positivePrompt),u=rt(typeof r==`string`?void 0:r?.id),d=c?`\n以下内容描述的是角色成年后的外貌，只用于确认人物身份，不可直接照搬到当前年龄：\n${c}\n\n读取成年外貌资料时，只提取在 ${e.age} 岁已经合理存在的跨年龄识别特征，例如自然发色、瞳色、眼型倾向、五官之间的基本关系、痣、胎记或其他稳定标志，再按照 ${e.age} 岁重新表现。成年体格、成熟骨相、胡须、成熟妆容、成熟发型、性感描写、职业服装、成年人化姿态与气质，以及任何与当前年龄冲突的内容，一律不采用。`:``;return`${`${u.positivePrompt}${l?`\n\n【当前风格预设的具体美术要求】\n\n${l}`:``}`}

【任务】

根据以下资料生成一张单幅画面，只表现同一时间、同一地点发生的一个具体瞬间。

当前视觉媒介规则决定“怎么表现”，节点资料决定“表现什么”。两者必须同时满足。不得擅自改变当前视觉媒介，也不得让风格预设改变人物年龄、身份、现场人物或节点事实。

不得使用拼贴、分镜、双重曝光、镜中前后对照、回忆叠影、蒙太奇或任何多时空并置构图；不得在一张图中同时表现事件的起因、经过和结果。

【最高优先级：人物与年龄】

画面中的人物是 ${t}。

在这个时间节点，${t}只有 ${e.age} 岁。

年龄是不可被其他任何资料或风格预设覆盖的最高优先级。人物必须处于 ${e.age} 岁的年龄阶段：面部骨骼成熟度、脸部轮廓、身高、肩宽、头身比例、四肢比例、体型、表面质感、发型、神态和行为方式，都应自然符合 ${e.age} 岁。

不得画成成年后的样子，也不得把成年人的脸、成熟骨相或成年体格简单缩小后套在低龄人物身上。${d}

如果角色未满十八岁，必须使用符合实际年龄、当时年代和具体场合的自然日常形象与得体服装。不得成人化，不强调身体曲线，不采用成熟性感造型。

【人物美型与辨识度】

无论当前采用真人摄影、2.5D半写实或其他视觉媒介，人物都必须具有高颜值、明确的主角感、良好的视觉吸引力和鲜明的个人辨识度。

高颜值必须建立在人物当前年龄、身份与专属外貌特征之上，不得为了美型改变年龄、自然发色、瞳色、脸型倾向、痣、疤痕、胎记或其他稳定识别特征。

儿童阶段应清秀、灵动、五官协调且具有辨识度，不得成人化；少年阶段应具有自然的少年感、清俊感和生命力，不得套用成年骨相；成年及年长阶段可以俊美、精致、成熟或具有更强气场，但必须保留符合年龄的骨骼、体量与气质。

人物不能因为场景生活化、纪实化或情绪低落，就被默认表现成普通路人脸、平庸脸、土气脸或故意降低颜值。若节点明确包含疲惫、受伤、贫困、疾病或狼狈状态，可以准确表现相应状态，但人物的基础骨相、五官协调度、个人辨识度与主角吸引力仍应保留。

主角感应来自人物自身的外貌条件、神态、体态、造型与画面表现力，而不是商业摆拍、夸张妆容、强行正视画面或宣传海报式构图。不得把所有人物统一成网红脸、偶像脸、蛇精脸、幼态脸或模板化AI标准脸。

【节点资料】

${s}

【节点资料的使用规则】

节点事件中明确写出的时间、地点、人物动作、服装、物品和环境，是当前画面的事实依据，应优先遵守。

节点标题和关键词只用于帮助理解节点主题、选择拍摄瞬间和把握整体氛围，不得直接变成画面中的文字、象征物、特殊天气、超现实景象或套路化场景。

相关记忆与独白只用于理解人物当时的心理状态和情绪来源。独白中提到的人物、地点、物品、动作或其他时期的事件，不代表它们正在当前现场发生；只有节点事件明确确认属于当前瞬间的内容，才可以出现在画面中。

如果不同资料之间存在冲突，以人物当前年龄和节点事件中明确写出的现场事实为准。

资料没有说明的部分，只补充使当前场景成立所必需的普通日常细节。不得擅自确定具体城市、建筑名称、天气、节日、人物关系或后续结果，也不得自行增加新的重大事件、关系变化和戏剧性情节。

【瞬间选择】

从节点事件中选择一个能够被单幅静态画面清楚表达的具体瞬间。如果事件摘要包含一连串动作或较长时间过程，只选择其中一个最明确、最有代表性、最能体现节点意义的动作状态，不要压缩或拼合整段过程。

画面必须具有：

- 可以辨认的空间环境；
- 人物此刻正在进行的一个主要动作；
- 符合动作逻辑的身体姿态；
- 自然、明确的视线方向；
- 与当前事件直接有关的环境细节或物品。

优先呈现节点资料中已经明确写出的动作、地点、服装、物品和环境，不得为了画面更华丽而替换或改写这些内容。

只表现这一刻实际发生的内容。不要把标题、关键词、独白或情绪转化为梦境、幻觉、回忆画面、透明叠影、发光特效、象征性物体或抽象视觉隐喻。

【年代与场景一致性】

人物的服装、发型、随身物品、建筑、家具、交通工具、电子设备、生活用品和周围环境，必须符合节点对应的年龄、年份、地点与生活状态。不得出现晚于节点年份才普及的设备、服饰、界面、品牌设计或建筑元素。没有充分依据时，使用普通、低辨识度、不会造成时代错误的日常物品。

年代、动作与空间关系必须可信，但“可信、自然、符合现实逻辑”只描述内容逻辑，不代表必须采用真人摄影媒介。

【人物状态与情绪】

通过人物正在进行的动作、自然表情、身体姿态、动作力度、视线停留，以及周围确实存在的生活细节表现情绪。不要为了展示外貌而让人物僵硬站立，不要生成脱离节点情境的角色卡、设定图、宣传海报或无叙事作用的标准立绘。

除非节点明确要求人物面对观看者，否则人物不要默认看向观看者。人物的视线应自然落在当前动作、相关物品、现场环境或事件明确涉及的对象上。

【出镜人物】

user 不出现在画面中，也不得以手部、身体局部、影子、倒影、玻璃反射、镜面反射、屏幕影像或其他隐性形式出现。

其他人物只有在节点事件明确要求其处于当前现场时才可以出现，并应保持次要位置。节点没有明确要求其他人物在场时，画面主体只表现 ${t}。不要为了填充公共场景或制造故事感，擅自增加清晰可辨认、与人物互动或具有叙事作用的陌生人。

【构图与空间】

使用符合当前视觉媒介的取景、透视与空间层次。摄影风格可以使用镜头、焦段、曝光和景深语言；插画、国漫、动画、2.5D或CG风格应使用对应媒介的构图与渲染语言，不得自动转换为真人摄影。

根据当前事件选择合理的观察距离、视点高度和观察角度。构图应服务于正在发生的事情，而不是服务于人物外貌展示。

主体应当明确，人物的主要动作、手部、相关物品和关键环境信息不得被无意义地遮挡或裁断。

保留足够的环境信息，让观看者能够理解事情发生在怎样的空间中。空间层次可以自然存在，但不要把背景处理到无法辨认地点和生活状态。避免没有叙事作用的大头特写、极端俯拍或仰拍、故意遮脸、关键动作出画、人物僵硬居中站立，以及类似海报或角色卡面的构图。

【冲突处理顺序】

1. 人物当前年龄，以及未成年人不得成人化的要求；
2. 当前视觉媒介规则；
3. 人物高颜值、主角感与个人辨识度；
4. 节点中明确写出的年份、地点、事件、动作、服装和物品；
5. 只表现一个连续瞬间，以及 user 不出镜等画面规则；
6. 年代一致性、构图与情绪表现。

节点资料决定“表现什么”，视觉媒介规则决定“怎么表现”。不得通过舍弃所选风格或回退到真人摄影的方式解决冲突。`}function q(e,t,n,r,i){let a=it(r),c=K(e,t,n,a),l=rt(a.id);return s(`trajectory_camera`,i,a,o(c,{...a,positivePrompt:``,negativePrompt:[l.negativePrompt,a.negativePrompt].map(U).filter(Boolean).join(`
`)},i),Math.floor(Math.random()*2147483647))}async function ct(e,t){if(e.startsWith(`data:image/`))return e;if(t?.type.startsWith(`image/`))return te(t);if(!/^https?:\/\//i.test(e))throw Error(`Image2 没有返回可持久保存的图片`);let n=await fetch(e);if(!n.ok)throw Error(`图片持久化失败 (${n.status})`);let r=await n.blob();if(!r.type.startsWith(`image/`))throw Error(`Image2 返回内容不是图片`);return te(r)}async function lt(e,t,n,r,o){let s=st(o);if(s)throw Error(s);let c=q(e,t,n,r,o),l=await a(o,c,{preferPersistentOutput:!0}),u=await ct(l.dataUrl,l.blob),d=Date.now(),f=`${nt}${e.id}:${p()}`;return await i.saveAsset(f,u),{photo:{assetId:f,generatedAt:d,model:c.model,styleId:c.stylePresetId,width:c.width,height:c.height},dataUrl:u}}async function ut(e){e?.assetId?.startsWith(`trajectory-photo-original:`)&&await i.deleteAsset(e.assetId)}async function dt(e,t){let n=new Set(t.map(e=>e.id)),r=e.filter(e=>!n.has(e.id)&&e.timeCameraPhoto);await Promise.allSettled(r.map(e=>ut(e.timeCameraPhoto)))}function ft(e){let t=U(e.photoScene?.date),n=t.match(/(^|\D)(\d{4})[年./-](\d{1,2})[月./-](\d{1,2})(?:日|\D|$)/);return n?`${n[2]}.${n[3].padStart(2,`0`)}.${n[4].padStart(2,`0`)}`:t.match(/(?:^|\D)(\d{4})(?:年|\D|$)/)?.[1]||(Number.isInteger(e.year)&&Number(e.year)>0?String(e.year):``)||`AGE ${e.age}`}var pt=`叹隙中驹，石中火，梦中身。`,mt=S.memo(function({node:e,characterName:t,isGenerating:n,onClose:r,onDive:i}){return(0,V.jsx)(`div`,{className:`traj-dream-modal-overlay`,role:`dialog`,"aria-modal":`true`,"aria-labelledby":`traj-dream-modal-title`,children:(0,V.jsxs)(`div`,{className:`traj-dream-modal`,children:[(0,V.jsx)(`div`,{className:`traj-dream-modal-kicker`,children:e?e.era===`before_meeting`?`AGE ${e.age}`:`AFTER YOU`:`TRAJECTORY`}),(0,V.jsx)(`h2`,{id:`traj-dream-modal-title`,children:`石火梦身`}),(0,V.jsx)(`p`,{className:`traj-dream-modal-poem`,children:pt}),(0,V.jsxs)(`div`,{className:`traj-dream-modal-node`,children:[(0,V.jsx)(`span`,{children:t||`他`}),(0,V.jsx)(`i`,{}),(0,V.jsx)(`span`,{children:e?.title||`轨迹节点`})]}),(0,V.jsxs)(`div`,{className:`traj-dream-modal-actions`,children:[(0,V.jsx)(`button`,{type:`button`,className:`traj-dream-modal-cancel`,onClick:r,disabled:n,children:`取消`}),(0,V.jsx)(`button`,{type:`button`,className:`traj-dream-modal-dive ${n?`traj-dream-modal-dive--loading`:``}`,onClick:i,disabled:n,children:(0,V.jsx)(`span`,{children:n?`潜入中`:`潜入`})})]})]})})}),J=()=>{let{closeApp:e,characters:t,apiConfig:n,addToast:a,userProfile:o,openApp:s,registerBackHandler:c,updateCharacter:f,imageGenerationConfig:te,photoStylePresets:p}=ne(),[m,h]=(0,S.useState)(`select`),[g,ae]=(0,S.useState)(null),[_,v]=(0,S.useState)([]),[y,b]=(0,S.useState)(null),[me,x]=(0,S.useState)(!1),[Te,C]=(0,S.useState)(``),[w,T]=(0,S.useState)(``),[E,Ee]=(0,S.useState)(!1),[D,O]=(0,S.useState)(``),[,k]=(0,S.useState)(``),[De,Oe]=(0,S.useState)(!1),[ke,A]=(0,S.useState)(!1),[Ae,j]=(0,S.useState)(!1),[je,Me]=(0,S.useState)(!1),[Ne,M]=(0,S.useState)(!1),[N,Pe]=(0,S.useState)(``),[P,F]=(0,S.useState)(``),[Fe,Le]=(0,S.useState)(``),[Re,ze]=(0,S.useState)(!1),[Be,I]=(0,S.useState)(!1),[Ve,L]=(0,S.useState)(!1),[He,R]=(0,S.useState)(!1),[z,B]=(0,S.useState)(null),[Qe,$e]=(0,S.useState)(null),[nt,H]=(0,S.useState)(null),[U,W]=(0,S.useState)(!1),[G,rt]=(0,S.useState)(tt),[it,at]=(0,S.useState)(``),[K,q]=(0,S.useState)(null),[ct,pt]=(0,S.useState)(``),[J,ht]=(0,S.useState)(null),[gt,Y]=(0,S.useState)(``),[_t,vt]=(0,S.useState)(!1),[yt,bt]=(0,S.useState)(!1),[xt,St]=(0,S.useState)(!1),[Ct,wt]=(0,S.useState)(()=>new Set),Tt=(0,S.useRef)(null),Et=(0,S.useRef)(null),Dt=(0,S.useRef)(null),Ot=(0,S.useRef)(null),kt=(0,S.useRef)(!0),At=(0,S.useRef)(new Set),X=(0,S.useMemo)(()=>(p||[]).filter(e=>e.providerScope===`openai-gpt`),[p]),Z=n?.baseUrl&&n?.apiKey&&n?.model?{baseUrl:n.baseUrl,apiKey:n.apiKey,model:n.model}:null,Q=(0,S.useCallback)(()=>{Ot.current&&=(clearTimeout(Ot.current),null)},[]),jt=(0,S.useCallback)(async e=>{if(!Z){a(`请先配置主 API`,`error`);return}if(!await Ie(e.id)){a(`还没和${e.name}聊过天，先去认识一下吧`,`info`);return}ae(e);let t=he(e.id);rt(X.some(e=>e.id===t?.styleId)?t.styleId:X.some(e=>e.id===`style-openai-gpt-trajectory-clear-polaroid`)?tt:X[0]?.id||`style-openai-gpt-trajectory-clear-polaroid`),at(e.photoAppearancePrompt||``),x(!0),h(`timeline`),C(`before`);try{let t=de(e.id);t.length===0&&(C(`before`),t=await qe(e,Z,o)),v(t)}catch(e){console.error(`[Trajectory] init failed:`,e),a(`轨迹生成失败: `+(e.message||e),`error`),h(`select`)}finally{x(!1),C(``)}},[Z,a,o,X]),Mt=(0,S.useCallback)(async e=>{if(!(!g||!Z)){if(Q(),b(e),h(`monologue`),A(!1),j(!1),Me(!1),k(``),O(``),e.monologue){T(e.monologue);return}Ee(!0),T(``);try{let t=e.era===`before_meeting`?await Ue(g,e,Z):await We(g,e,o,Z);T(t);let n={...e,monologue:t,monologueGeneratedAt:Date.now()};fe(n),b(n),v(t=>t.map(t=>t.id===e.id?n:t))}catch(e){a(`独白生成失败`,`error`),console.error(`[Trajectory] monologue gen failed:`,e)}finally{Ee(!1)}}},[g,Z,o,Q]),Nt=(0,S.useCallback)(async(e,t)=>{if(e.timeCameraPhoto){if(ht(e),bt(!1),St(!1),t){Y(t),vt(!1);return}Y(``),vt(!0);try{let t=await i.getAsset(e.timeCameraPhoto.assetId);if(!t)throw Error(`照片资产不存在`);kt.current&&Y(t)}catch(e){console.error(`[TrajectoryCamera] load photo failed:`,e),a(`这张时空照片暂时无法读取`,`error`),kt.current&&ht(null)}finally{kt.current&&vt(!1)}}},[a]),Pt=(0,S.useCallback)(async e=>{if(!g||At.current.has(e.id))return;let t=st(te);if(t){a(t,`info`),s(r.Settings,{settingsPanel:`image`});return}let n=ot(p,te,G);if(!n){a(`请先添加一个兼容 Image2 的风格预设`,`info`),s(r.Settings,{settingsPanel:`image`});return}At.current.add(e.id),wt(new Set(At.current));try{let t=await lt(e,g.name,g.photoAppearancePrompt,n,te),r=de(g.id).find(t=>t.id===e.id);if(!r){await ut(t.photo);return}let i=r.timeCameraPhoto,a={...r,age:e.age,...e.photoScene?{photoScene:e.photoScene}:{},timeCameraPhoto:t.photo,updatedAt:Date.now()};fe(a),kt.current&&(v(e=>e.map(e=>e.id===a.id?a:e)),ht(a),Y(t.dataUrl),vt(!1),bt(!1),St(!1)),i&&i.assetId!==t.photo.assetId&&await ut(i).catch(e=>{console.warn(`[TrajectoryCamera] old photo cleanup failed:`,e)})}catch(e){console.error(`[TrajectoryCamera] generation failed:`,e),a(e instanceof Error?e.message:`时空照片生成失败`,`error`)}finally{At.current.delete(e.id),kt.current&&wt(new Set(At.current))}},[a,G,g,te,s,p]),Ft=(0,S.useCallback)((e,t)=>{if(e.preventDefault(),e.stopPropagation(),!At.current.has(t.id)){if(t.timeCameraPhoto){Nt(t);return}if(!Number.isInteger(t.age)||t.age<=0){q(t),pt(``);return}Pt(t)}},[Pt,Nt]),It=(0,S.useCallback)(()=>{if(!K)return;let e=Number(ct);if(!Number.isInteger(e)||e<=0){a(`请输入正整数年龄`,`info`);return}let t={...K,age:e,updatedAt:Date.now()};fe(t),v(e=>e.map(e=>e.id===t.id?t:e)),q(null),pt(``),Pt(t)},[a,ct,K,Pt]),Lt=(0,S.useCallback)(()=>{if(!g)return;let e=X.some(e=>e.id===G)?G:X.find(e=>e.id===`style-openai-gpt-trajectory-clear-polaroid`)?.id||X[0]?.id;if(!e){a(`没有可用的 OpenAI 风格预设`,`info`);return}try{ge(g.id,{styleId:e}),f(g.id,{photoAppearancePrompt:it.trim()}),ae(e=>e&&{...e,photoAppearancePrompt:it.trim()}),rt(e),W(!1),a(`时空相机设置已保存`,`success`)}catch(e){console.error(`[TrajectoryCamera] save settings failed:`,e),a(`时空相机设置保存失败`,`error`)}},[a,it,X,G,g,f]),Rt=(0,S.useCallback)(async()=>{if(!g||!Z||!y||!D.trim()||y.whisperSealed)return;let e=y.whisperHistory||[];if(!(e.length+1>10)){Oe(!0);try{let t=await Ge(g,y,D.trim(),Z,o,e);k(t);let n={userWhisper:D.trim(),charResponse:t,timestamp:Date.now()},r=[...e,n],a=r.length>=10,s={...y,whisperHistory:r,...a?{whisperSealed:!0}:{}};fe(s),b(s),v(e=>e.map(e=>e.id===y.id?s:e)),O(``),a&&(j(!0),Q(),Ot.current=setTimeout(()=>{Ot.current=null,j(!1),Me(!0),(async()=>{try{let e=await Ke(g,s,Z,o);await i.saveMessage({charId:g.id,role:`assistant`,type:`text`,content:e,metadata:{source:`trajectory_dream`,nodeId:s.id,nodeTitle:s.title,nodeAge:s.age,nodeEra:s.era}})}catch(e){console.warn(`[Trajectory] Dream echo generation failed:`,e)}})()},1500))}catch{a(`窃语回应失败`,`error`)}finally{Oe(!1)}}},[g,Z,y,D,a,o,Q]),zt=(0,S.useCallback)(async()=>{if(!(!g||!Z)){ze(!1),x(!0),C(`before`);try{let e=_,t=await Je(g,Z,o);v(t),await dt(e,t),a(`已重新生成轨迹节点（手动记忆已保留）`,`success`)}catch{a(`重新生成失败`,`error`)}finally{x(!1),C(``)}}},[g,Z,a,o,_]),Bt=(0,S.useCallback)(async()=>{if(!(!g||!Z)){x(!0),C(`before`);try{let e=await Ye(g,Z,o);v(e);let t=e.length-_.length;a(t>0?`已补充 ${t} 个新节点`:`暂时没有新的轨迹可以补充`,t>0?`success`:`info`)}catch{a(`继续追溯失败`,`error`)}finally{x(!1),C(``)}}},[g,Z,a,o,_.length]),Vt=(0,S.useCallback)(async()=>{if(g)try{let e=await Ze(g,o,_);await le(new Blob([e],{type:`text/plain;charset=utf-8`}),`trajectory-after-context-${(g.name||`character`).replace(/[\\/:*?"<>|]+/g,`_`)}-${new Date().toISOString().slice(0,10)}.txt`,`轨迹上下文`,`保存轨迹上下文`),a(`已导出相遇后上下文原文`,`success`)}catch(e){console.error(`[Trajectory] context export failed:`,e),a(`上下文导出失败`,`error`)}},[g,o,_,a]),Ht=(0,S.useCallback)(()=>{if(!g||!N.trim())return;let e=Number(Fe);if(!Number.isInteger(e)||e<=0){a(`请填写正整数年龄`,`info`);return}let t=Xe(g.id,N.trim(),P.trim(),e,_.length);v(e=>[...e,t]),M(!1),Pe(``),F(``),Le(``),a(`已添加节点`,`success`)},[g,N,P,Fe,_,a]),$=(0,S.useCallback)(()=>{Dt.current?.abort(),Tt.current&&=(Tt.current.pause(),null),Et.current&&=(u(Et.current),null),R(!1)},[]),Ut=(0,S.useCallback)(async()=>{if(!g||!w)return;if(He){$();return}let e=d(ie(),g);if(!l(e)){a(`请先配置 TTS API Key`,`info`);return}let t=new AbortController;Dt.current=t,R(!0);try{let n=await ee(w,e,void 0,t.signal);Et.current=n.url;let r=new Audio(n.url);Tt.current=r,r.onended=()=>R(!1),r.onerror=()=>R(!1),await r.play()}catch(e){e.name!==`AbortError`&&a(`语音合成失败`,`error`),R(!1)}},[g,w,He,$,a]);(0,S.useEffect)(()=>(kt.current=!0,()=>{kt.current=!1,Q(),$()}),[Q,$]);let Wt=(0,S.useCallback)(()=>{Q(),Me(!1),j(!1),A(!1),k(``),O(``),I(!1),B(null),L(!1),H(null),$(),h(`timeline`),b(null),T(``)},[Q,$]),Gt=(0,S.useCallback)(()=>{Q(),$(),h(`timeline`),b(null),T(``),A(!1),j(!1),Me(!1),k(``),O(``),I(!1),B(null),L(!1),H(null)},[Q,$]),Kt=(0,S.useCallback)(()=>{Q(),$(),h(`select`),ae(null),v([]),b(null),T(``),A(!1),j(!1),Me(!1),k(``),O(``),M(!1),ze(!1),I(!1),W(!1),q(null),ht(null),Y(``),bt(!1),St(!1),B(null),$e(null),L(!1),H(null)},[Q,$]),qt=(0,S.useCallback)(()=>xt?(St(!1),!0):yt?(bt(!1),!0):J?(ht(null),Y(``),!0):K?(q(null),pt(``),!0):U?(W(!1),!0):nt?(H(null),!0):Ve?(z||L(!1),!0):Be?(I(!1),!0):Ne?(M(!1),!0):Re?(ze(!1),!0):ke?(Q(),A(!1),j(!1),k(``),O(``),!0):je||Ae||m===`monologue`?(Gt(),!0):m===`timeline`?(Kt(),!0):(e(),!0),[Q,K,J,e,z,Ae,Kt,Gt,Ne,je,yt,xt,U,Be,Ve,Re,ke,nt,m]);(0,S.useEffect)(()=>c(qt),[qt,c]);let Jt=(0,S.useCallback)(async()=>{if(!(!g||!Z||!y||E)){Ee(!0),T(``);try{let e=y.era===`before_meeting`?await Ue(g,y,Z):await We(g,y,o,Z);T(e);let t={...y,monologue:e,monologueGeneratedAt:Date.now()};fe(t),b(t),v(e=>e.map(e=>e.id===y.id?t:e))}catch{a(`重写失败`,`error`)}finally{Ee(!1)}}},[g,Z,y,E,o]),Yt=(0,S.useCallback)(async()=>{if(!g||!y||z)return;let e=Ce(n);if(!e){a(`请先配置可用的 API`,`error`);return}B(y.id);let t=!1,r=null;try{let n=await xe(g.id),i=Se(_,y,n,w||y.monologue||``),s=await _e(g,o?.name,e),c=await be({character:g,userName:o?.name,apiConfig:e,recentDreams:n,context:s,trajectoryAnchor:i}),l=ve([c],n).slice(0,30);await ye(g.id,l),t=!0,r=c,$e(y.id),a(`石火梦身已收入梦簿`,`success`)}catch(e){a(`入梦失败：${e instanceof Error?e.message:`生成失败`}`,`error`)}finally{B(null)}t&&(A(!1),L(!1),r&&H(r))},[y,a,n,g,z,w,_,o?.name]),Xt=(0,S.useCallback)(()=>{if(!y||!g)return;Q();let e=y.timeCameraPhoto;pe(g.id,y.id),ut(e).catch(e=>{console.warn(`[TrajectoryCamera] deleted node photo cleanup failed:`,e)}),v(e=>e.filter(e=>e.id!==y.id)),h(`timeline`),b(null),T(``),Me(!1),j(!1),I(!1),a(`节点已删除`,`info`)},[y,g,a,Q]),Zt=e=>{let t=e;return t.charAt(0).toUpperCase()+t.slice(1)},Qt=e=>{let t=we[e]?.hue??260;return{"--node-color":`hsla(${t}, 65%, 65%, 0.75)`,"--node-glow":`hsla(${t}, 60%, 55%, 0.28)`,"--mono-color":`hsla(${t}, 50%, 55%, 0.3)`}},$t=_.filter(e=>e.era===`before_meeting`),en=_.filter(e=>e.era===`after_meeting`),tn=$t.length>0&&en.length>0,[nn,rn]=(0,S.useState)({});(0,S.useEffect)(()=>{if(m!==`select`)return;let e={};for(let n of t)e[n.id]=de(n.id);rn(e)},[m,t]);let an=()=>{let e=null,n=-1;for(let r of t){let t=nn[r.id]||[];if(t.length===0)continue;let i=t.filter(e=>!e.monologue).length,a=t.length*10+i*5;a>n&&(n=a,e=r)}return e},on=e=>{let t=nn[e.id]||[];if(t.length===0)return{status:`empty`,nodes:t};let n=t.filter(e=>e.era===`before_meeting`).map(e=>e.age).sort((e,t)=>e-t),r=n.length>1?`${n[0]}—${n[n.length-1]}岁`:n.length===1?`${n[0]}岁`:``,i=t.some(e=>e.era===`after_meeting`)?`过去篇 + 相遇后`:`过去篇`,a=t.filter(e=>!e.monologue).length;return{status:`active`,nodes:t,ageRange:r,phase:i,unread:a,keywords:[...new Set(t.flatMap(e=>e.keywords))].slice(0,3),lastNode:t[t.length-1],progress:Math.round((t.length-a)/Math.max(t.length,1)*100)}};if(m===`select`){let e=an(),n=e?on(e):null;return(0,V.jsxs)(`div`,{className:`trajectory-app traj-archive-page`,children:[(0,V.jsxs)(`div`,{className:`traj-archive-header`,children:[(0,V.jsx)(`button`,{className:`traj-header-back`,onClick:qt,children:(0,V.jsx)(`svg`,{width:`16`,height:`16`,viewBox:`0 0 24 24`,fill:`none`,stroke:`currentColor`,strokeWidth:`2.5`,strokeLinecap:`round`,children:(0,V.jsx)(`path`,{d:`M15 18l-6-6 6-6`})})}),(0,V.jsxs)(`div`,{className:`traj-archive-header-text`,children:[(0,V.jsx)(`div`,{className:`traj-archive-title`,children:`轨迹档案`}),(0,V.jsx)(`div`,{className:`traj-archive-subtitle`,children:`Archive of Lives`})]})]}),(0,V.jsxs)(`div`,{className:`traj-archive-scroll`,children:[(0,V.jsx)(`div`,{className:`traj-archive-intro`,children:`记录他们在遇见你之前，已经走过的那些年。`}),t.length===0?(0,V.jsxs)(`div`,{className:`traj-archive-empty`,children:[(0,V.jsx)(`div`,{className:`traj-archive-empty-icon`,children:(0,V.jsxs)(`svg`,{width:`32`,height:`32`,viewBox:`0 0 24 24`,fill:`none`,stroke:`currentColor`,strokeWidth:`1.5`,strokeLinecap:`round`,strokeLinejoin:`round`,children:[(0,V.jsx)(`path`,{d:`M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z`}),(0,V.jsx)(`polyline`,{points:`14 2 14 8 20 8`}),(0,V.jsx)(`line`,{x1:`12`,y1:`18`,x2:`12`,y2:`12`}),(0,V.jsx)(`line`,{x1:`9`,y1:`15`,x2:`15`,y2:`15`})]})}),(0,V.jsx)(`div`,{className:`traj-archive-empty-title`,children:`还没有轨迹档案`}),(0,V.jsxs)(`div`,{className:`traj-archive-empty-desc`,children:[`为一个角色写入第一段人生节点后，`,(0,V.jsx)(`br`,{}),`他的过去会在这里慢慢显影。`]})]}):(0,V.jsxs)(V.Fragment,{children:[e&&n&&n.status===`active`&&(0,V.jsxs)(`div`,{className:`traj-continue-card`,onClick:()=>jt(e),children:[(0,V.jsxs)(`div`,{className:`traj-continue-header`,children:[(0,V.jsx)(`span`,{className:`traj-continue-label`,children:n.progress>=100?`当前档案`:`继续追溯`}),(0,V.jsx)(`span`,{className:`traj-continue-status`,children:n.progress>=100?`已完成`:`进行中`})]}),(0,V.jsx)(`div`,{className:`traj-continue-name`,children:e.name}),n.lastNode&&(0,V.jsxs)(`div`,{className:`traj-continue-last`,children:[n.lastNode.era===`before_meeting`?`${n.lastNode.age}岁`:`相遇后`,` · `,n.lastNode.title]}),(0,V.jsxs)(`div`,{className:`traj-continue-remaining`,children:[n.nodes.length,` 个节点 · `,n.ageRange?`${n.ageRange}`:n.phase,n.unread>0?` · 还有 ${n.unread} 段未读`:``]}),(0,V.jsx)(`div`,{className:`traj-continue-progress-bar`,children:(0,V.jsx)(`div`,{className:`traj-continue-progress-fill`,style:{width:`${n.progress}%`}})}),(0,V.jsxs)(`div`,{className:`traj-continue-progress-text`,children:[n.progress,`%`]})]}),(0,V.jsx)(`div`,{className:`traj-archive-section-title`,children:`人物轨迹`}),(0,V.jsx)(`div`,{className:`traj-archive-list`,children:t.map(e=>{let t=on(e),n=t.status===`active`;return(0,V.jsxs)(`div`,{className:`traj-archive-card`,onClick:()=>jt(e),children:[(0,V.jsx)(`img`,{className:`traj-archive-avatar`,src:e.avatar||``,alt:``,onError:e=>{e.target.style.display=`none`}}),(0,V.jsxs)(`div`,{className:`traj-archive-card-body`,children:[(0,V.jsx)(`div`,{className:`traj-archive-card-name`,children:e.name}),n?(0,V.jsxs)(V.Fragment,{children:[(0,V.jsxs)(`div`,{className:`traj-archive-card-meta`,children:[`已追溯 `,t.ageRange,` · `,t.nodes.length,` 个节点 · `,t.phase]}),t.keywords.length>0&&(0,V.jsx)(`div`,{className:`traj-archive-card-tags`,children:t.keywords.map((e,t)=>(0,V.jsx)(`span`,{className:`traj-archive-tag`,children:e},t))})]}):(0,V.jsx)(`div`,{className:`traj-archive-card-meta traj-archive-card-meta--empty`,children:`记忆档案为空 · 等待写入关键节点`})]}),(0,V.jsx)(`div`,{className:`traj-archive-card-action ${n?``:`traj-archive-card-action--empty`}`,children:n?`继续`:`新建`})]},e.id)})}),(0,V.jsx)(`div`,{className:`traj-crosstime-entry-wrap`,children:(0,V.jsxs)(`button`,{type:`button`,className:`traj-crosstime-entry`,onClick:()=>s(r.Crosstime),children:[(0,V.jsxs)(`div`,{className:`traj-crosstime-entry-top`,children:[(0,V.jsxs)(`div`,{children:[(0,V.jsx)(`div`,{className:`traj-crosstime-title`,children:`对影`}),(0,V.jsx)(`div`,{className:`traj-crosstime-subtitle`,children:`举杯邀明月，对影成几人`})]}),(0,V.jsx)(`span`,{className:`traj-crosstime-action`,children:`进入`})]}),(0,V.jsx)(`div`,{className:`traj-crosstime-copy`,children:`让不同时期的他，在同一个空间里相遇。`}),(0,V.jsxs)(`div`,{className:`traj-crosstime-axis`,"aria-hidden":`true`,children:[(0,V.jsx)(`span`,{children:`AGE 06`}),(0,V.jsx)(`i`,{}),(0,V.jsx)(`span`,{children:`AGE 18`}),(0,V.jsx)(`i`,{}),(0,V.jsx)(`span`,{children:`NOW`}),(0,V.jsx)(`i`,{}),(0,V.jsx)(`span`,{children:`AFTER`})]})]})})]})]})]})}let sn=[`放逐`,`破碎`,`消失`,`无情`,`背叛`,`崩塌`,`葬礼`,`死`,`伤`,`痛`,`血`,`冷暴力`,`打`,`骂`],cn=[`转折`,`离开`,`搬家`,`婚姻`,`分离`,`决裂`,`逃`,`抉择`,`觉醒`,`独立`],ln=[`爷爷`,`奶奶`,`书法`,`庭院`,`花`,`温暖`,`拥抱`,`笑`,`阳光`,`歌`,`猫`,`雨`],un=[`相遇`,`你`,`遇见`,`关系`,`在一起`,`告白`],dn=e=>{let t=`${e.title} ${e.keywords.join(` `)}`;return e.era===`after_meeting`||un.some(e=>t.includes(e))?`related`:sn.some(e=>t.includes(e))?`trauma`:cn.some(e=>t.includes(e))?`turning`:ln.some(e=>t.includes(e))?`gentle`:`normal`},fn={trauma:`创伤记忆`,turning:`关键转折`,gentle:`温柔记忆`,related:`与你有关`,normal:`普通记忆`},pn={nostalgic:`微冷`,melancholy:`压抑`,hopeful:`温暖`,rebellious:`灼热`,peaceful:`平静`,painful:`破裂`,joyful:`明亮`,anxious:`不安`,lonely:`空旷`},mn=e=>{switch(e){case`turning`:return`#B8A27A`;case`trauma`:return`#8A5D5D`;case`gentle`:return`#8FA99A`;case`related`:return`#C8D6E2`;default:return`#5F7D96`}},hn=e=>{let t=Ct.has(e.id),n=!!e.timeCameraPhoto,r=t?`正在为「${e.title}」显影`:n?`查看「${e.title}」的时空照片`:`拍摄「${e.title}」的时空照片`;return(0,V.jsxs)(`button`,{type:`button`,className:`traj-camera-button ${n?`traj-camera-button--captured`:``} ${t?`traj-camera-button--generating`:``}`,"aria-label":r,title:n?`查看时空照片`:`时空相机`,disabled:t,onClick:t=>Ft(t,e),children:[t?(0,V.jsx)(`span`,{className:`traj-camera-spinner`,"aria-hidden":`true`}):(0,V.jsx)(re,{size:18,weight:n?`fill`:`regular`,"aria-hidden":`true`}),n&&!t&&(0,V.jsx)(`span`,{className:`traj-camera-status-dot`,"aria-hidden":`true`})]})},gn=$t.map(e=>e.age).sort((e,t)=>e-t),_n=gn.length>1?`${gn[0]}—${gn[gn.length-1]}岁`:gn.length===1?`${gn[0]}岁`:``,vn=_.filter(e=>!e.monologue).length,yn=en.length>0?`收录：过去篇 / 相遇后`:`收录：过去篇`;if(m===`timeline`)return(0,V.jsxs)(`div`,{className:`trajectory-app traj-detail-page`,children:[(0,V.jsxs)(`div`,{className:`traj-archive-header`,children:[(0,V.jsx)(`button`,{className:`traj-header-back`,onClick:Kt,children:(0,V.jsx)(`svg`,{width:`16`,height:`16`,viewBox:`0 0 24 24`,fill:`none`,stroke:`currentColor`,strokeWidth:`2.5`,strokeLinecap:`round`,children:(0,V.jsx)(`path`,{d:`M15 18l-6-6 6-6`})})}),(0,V.jsxs)(`div`,{className:`traj-archive-header-text`,children:[(0,V.jsx)(`div`,{className:`traj-archive-title`,children:g?.name}),(0,V.jsx)(`div`,{className:`traj-archive-subtitle`,children:`Trajectory Archive`})]}),(0,V.jsx)(`button`,{type:`button`,className:`traj-camera-settings-trigger`,"aria-label":`时空相机设置`,title:`时空相机设置`,onClick:()=>{at(g?.photoAppearancePrompt||``),X.some(e=>e.id===G)||rt(X.find(e=>e.id===`style-openai-gpt-trajectory-clear-polaroid`)?.id||X[0]?.id||`style-openai-gpt-trajectory-clear-polaroid`),W(!0)},children:(0,V.jsx)(ce,{size:17,weight:`regular`,"aria-hidden":`true`})})]}),(0,V.jsx)(`div`,{className:`traj-detail-scroll`,children:me?(0,V.jsxs)(`div`,{className:`traj-detail-loading`,children:[(0,V.jsx)(`div`,{className:`traj-loading-spinner`}),(0,V.jsx)(`span`,{children:Te===`after`?`正在从记忆中提炼相遇后的轨迹…`:`正在读取记忆档案…`})]}):_.length===0?(0,V.jsxs)(`div`,{className:`traj-archive-empty`,children:[(0,V.jsx)(`div`,{className:`traj-archive-empty-icon`,children:(0,V.jsxs)(`svg`,{width:`32`,height:`32`,viewBox:`0 0 24 24`,fill:`none`,stroke:`currentColor`,strokeWidth:`1.5`,strokeLinecap:`round`,strokeLinejoin:`round`,children:[(0,V.jsx)(`path`,{d:`M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z`}),(0,V.jsx)(`polyline`,{points:`14 2 14 8 20 8`})]})}),(0,V.jsx)(`div`,{className:`traj-archive-empty-title`,children:`还没有可读取的记忆节点`}),(0,V.jsx)(`div`,{className:`traj-archive-empty-desc`,children:`写入第一段人生节点后，这份档案会开始显影。`})]}):(0,V.jsxs)(V.Fragment,{children:[(0,V.jsxs)(`div`,{className:`traj-profile-card`,children:[(0,V.jsx)(`div`,{className:`traj-profile-name`,children:g?.name}),(0,V.jsx)(`div`,{className:`traj-profile-desc`,children:`在遇见你之前，已经独自走过很多年。`}),(0,V.jsxs)(`div`,{className:`traj-profile-stats`,children:[`已追溯 `,_n,` · `,_.length,` 个节点 · `,yn]}),(0,V.jsxs)(`div`,{className:`traj-profile-stats`,style:{marginBottom:`12px`,color:`#586272`},children:[`档案完整度 `,_.length>0?Math.round((_.length-vn)/_.length*100):0,`% · `,vn>0?`${vn} 段待读取`:`全部已读`]}),(0,V.jsxs)(`div`,{className:`traj-profile-actions`,children:[(0,V.jsx)(`button`,{className:`traj-profile-action`,onClick:Bt,children:`继续追溯`}),(0,V.jsx)(`button`,{className:`traj-profile-action traj-profile-action--secondary`,onClick:()=>ze(!0),children:`重新追溯`}),(0,V.jsx)(`button`,{className:`traj-profile-action traj-profile-action--secondary`,onClick:Vt,hidden:!0,children:`导出相遇后`})]})]}),(0,V.jsxs)(`div`,{className:`traj-chapter-intro`,children:[(0,V.jsxs)(`div`,{className:`traj-chapter-title`,children:[g?.name,`的时间线`]}),(0,V.jsx)(`div`,{className:`traj-chapter-subtitle`,children:`Life Trajectory`}),(0,V.jsx)(`div`,{className:`traj-chapter-desc`,children:en.length>0?`从独自走过的那些年，到有你以后的每一刻。`:`那些尚未与你有关，却已经塑造了${g?.name}的时刻。`})]}),(0,V.jsxs)(`div`,{className:`traj-spine`,children:[$t.map((e,t)=>{let n=dn(e),r=mn(n);return(0,V.jsxs)(`div`,{className:`traj-spine-node traj-spine-node--${n} ${e.monologue?`traj-spine-node--read`:``}`,style:{"--spine-accent":r,animationDelay:`${t*.07}s`},onClick:t=>{t.target instanceof Element&&t.target.closest(`.traj-camera-button`)||Mt(e)},children:[(0,V.jsx)(`div`,{className:`traj-spine-dot`}),(0,V.jsxs)(`div`,{className:`traj-spine-card`,children:[hn(e),(0,V.jsxs)(`div`,{className:`traj-spine-card-top`,children:[(0,V.jsxs)(`span`,{className:`traj-spine-age`,children:[`AGE `,String(e.age).padStart(2,`0`)]}),(0,V.jsx)(`span`,{className:`traj-spine-type`,style:{color:r},children:fn[n]})]}),(0,V.jsx)(`div`,{className:`traj-spine-title`,children:e.title}),(0,V.jsx)(`div`,{className:`traj-spine-excerpt`,children:e.monologue?e.monologue.slice(0,40).replace(/\n/g,` `)+`…`:`这段记忆仍在整理中。`}),(0,V.jsx)(`div`,{className:`traj-spine-tags`,children:e.keywords.map((e,t)=>(0,V.jsx)(`span`,{className:`traj-spine-tag`,children:e},t))}),(0,V.jsxs)(`div`,{className:`traj-spine-footer`,children:[e.whisperHistory&&e.whisperHistory.length>0&&(0,V.jsxs)(`span`,{children:[`残响 `,e.whisperHistory.length]}),(0,V.jsxs)(`span`,{children:[`情绪底色：`,pn[e.mood]||`微冷`]})]})]})]},e.id)}),tn&&(0,V.jsxs)(`div`,{className:`traj-meeting-divider`,children:[(0,V.jsx)(`div`,{className:`traj-meeting-glow`}),(0,V.jsx)(`div`,{className:`traj-meeting-dot`}),(0,V.jsxs)(`div`,{className:`traj-meeting-text`,children:[(0,V.jsx)(`span`,{className:`traj-meeting-label`,children:`遇 见 你`}),(0,V.jsx)(`span`,{className:`traj-meeting-label-en`,children:`The Meeting Point`})]})]}),en.map((e,t)=>{let n=mn(dn(e)),r=!!e.monologue,i=e.memorySource===`vector`?`自动提炼`:`手动记录`;return(0,V.jsxs)(`div`,{className:`traj-spine-node traj-spine-node--related ${r?`traj-spine-node--read`:``}`,style:{"--spine-accent":n,animationDelay:`${($t.length+t+1)*.07}s`},onClick:t=>{t.target instanceof Element&&t.target.closest(`.traj-camera-button`)||Mt(e)},children:[(0,V.jsx)(`div`,{className:`traj-spine-dot`}),(0,V.jsxs)(`div`,{className:`traj-spine-card`,children:[hn(e),(0,V.jsxs)(`div`,{className:`traj-spine-card-top`,children:[(0,V.jsxs)(`span`,{className:`traj-spine-age`,children:[`AGE `,String(e.age).padStart(2,`0`),` · 相遇后`]}),(0,V.jsx)(`span`,{className:`traj-spine-type`,style:{color:n},children:i})]}),(0,V.jsx)(`div`,{className:`traj-spine-title`,children:e.title}),(0,V.jsx)(`div`,{className:`traj-spine-excerpt`,children:e.monologue?e.monologue.slice(0,40).replace(/\n/g,` `)+`…`:`这段记忆仍在整理中。`}),(0,V.jsx)(`div`,{className:`traj-spine-tags`,children:e.keywords.map((e,t)=>(0,V.jsx)(`span`,{className:`traj-spine-tag`,children:e},t))}),(0,V.jsxs)(`div`,{className:`traj-spine-footer`,children:[e.whisperHistory&&e.whisperHistory.length>0&&(0,V.jsxs)(`span`,{children:[`残响 `,e.whisperHistory.length]}),(0,V.jsxs)(`span`,{children:[`情绪底色：`,pn[e.mood]||`微冷`]})]})]})]},e.id)})]}),(0,V.jsxs)(`button`,{className:`traj-detail-add-btn`,onClick:()=>M(!0),children:[(0,V.jsx)(`svg`,{width:`14`,height:`14`,viewBox:`0 0 24 24`,fill:`none`,stroke:`currentColor`,strokeWidth:`2`,children:(0,V.jsx)(`path`,{d:`M12 5v14M5 12h14`})}),`留下一段记忆`]})]})}),Re&&(0,V.jsxs)(`div`,{className:`traj-regen-toast`,children:[(0,V.jsx)(`span`,{children:`将重新追溯时光，现有记忆会被覆盖`}),(0,V.jsx)(`button`,{className:`traj-regen-toast-btn traj-regen-toast-btn--cancel`,onClick:()=>ze(!1),children:`取消`}),(0,V.jsx)(`button`,{className:`traj-regen-toast-btn traj-regen-toast-btn--confirm`,onClick:zt,children:`确定`})]}),Ne&&(0,V.jsx)(`div`,{className:`traj-modal-overlay`,onClick:()=>M(!1),children:(0,V.jsxs)(`div`,{className:`traj-modal`,onClick:e=>e.stopPropagation(),children:[(0,V.jsx)(`div`,{className:`traj-modal-title`,children:`留下一段记忆`}),(0,V.jsxs)(`div`,{className:`traj-modal-field`,children:[(0,V.jsx)(`div`,{className:`traj-modal-label`,children:`标题`}),(0,V.jsx)(ue,{className:`traj-modal-input`,placeholder:`那段时间的关键记忆`,value:N,onChange:e=>Pe(e.target.value)})]}),(0,V.jsxs)(`div`,{className:`traj-modal-field`,children:[(0,V.jsx)(`div`,{className:`traj-modal-label`,children:`关键词（逗号分隔）`}),(0,V.jsx)(ue,{className:`traj-modal-input`,placeholder:`第一次见面, 咖啡馆`,value:P,onChange:e=>F(e.target.value)})]}),(0,V.jsxs)(`div`,{className:`traj-modal-field`,children:[(0,V.jsx)(`div`,{className:`traj-modal-label`,children:`当时年龄（必填）`}),(0,V.jsx)(ue,{className:`traj-modal-input`,inputMode:`numeric`,placeholder:`例如 24`,value:Fe,onChange:e=>Le(e.target.value.replace(/\D/g,``))})]}),(0,V.jsxs)(`div`,{className:`traj-modal-actions`,children:[(0,V.jsx)(`button`,{className:`traj-modal-btn`,onClick:()=>M(!1),children:`取消`}),(0,V.jsx)(`button`,{className:`traj-modal-btn traj-modal-btn--primary`,onClick:Ht,children:`添加`})]})]})}),U&&(0,V.jsx)(`div`,{className:`traj-modal-overlay traj-camera-modal-overlay`,onClick:()=>W(!1),children:(0,V.jsxs)(`div`,{className:`traj-modal traj-camera-settings`,role:`dialog`,"aria-modal":`true`,"aria-labelledby":`traj-camera-settings-title`,onClick:e=>e.stopPropagation(),children:[(0,V.jsx)(`div`,{id:`traj-camera-settings-title`,className:`traj-modal-title`,children:`时空相机`}),(0,V.jsxs)(`div`,{className:`traj-modal-field`,children:[(0,V.jsx)(`label`,{className:`traj-modal-label`,htmlFor:`traj-camera-style`,children:`照片风格`}),(0,V.jsx)(`select`,{id:`traj-camera-style`,className:`traj-modal-input traj-camera-select`,value:G,onChange:e=>rt(e.target.value),children:X.map(e=>(0,V.jsx)(`option`,{value:e.id,children:e.name},e.id))})]}),(0,V.jsxs)(`div`,{className:`traj-modal-field`,children:[(0,V.jsx)(`label`,{className:`traj-modal-label`,htmlFor:`traj-camera-appearance`,children:`角色专属外观`}),(0,V.jsx)(`textarea`,{id:`traj-camera-appearance`,className:`traj-modal-input traj-camera-appearance`,value:it,onChange:e=>at(e.target.value),placeholder:`角色成年版外观提示词；生图时会按节点年龄重新表现`})]}),(0,V.jsx)(`button`,{type:`button`,className:`traj-camera-manage-link`,onClick:()=>{W(!1),s(r.Settings,{settingsPanel:`image`})},children:`管理自定义风格`}),(0,V.jsxs)(`div`,{className:`traj-modal-actions`,children:[(0,V.jsx)(`button`,{className:`traj-modal-btn`,onClick:()=>W(!1),children:`取消`}),(0,V.jsx)(`button`,{className:`traj-modal-btn traj-modal-btn--primary`,onClick:Lt,children:`保存`})]})]})}),K&&(0,V.jsx)(`div`,{className:`traj-modal-overlay traj-camera-modal-overlay`,onClick:()=>q(null),children:(0,V.jsxs)(`div`,{className:`traj-modal traj-camera-age-modal`,role:`dialog`,"aria-modal":`true`,"aria-labelledby":`traj-camera-age-title`,onClick:e=>e.stopPropagation(),children:[(0,V.jsx)(`div`,{id:`traj-camera-age-title`,className:`traj-modal-title`,children:`补记当时年龄`}),(0,V.jsxs)(`p`,{className:`traj-camera-age-copy`,children:[`拍摄「`,K.title,`」前，需要知道`,g?.name,`当时几岁。`]}),(0,V.jsx)(ue,{className:`traj-modal-input`,inputMode:`numeric`,autoFocus:!0,placeholder:`输入正整数年龄`,value:ct,onChange:e=>pt(e.target.value.replace(/\D/g,``)),onKeyDown:e=>e.key===`Enter`&&It()}),(0,V.jsxs)(`div`,{className:`traj-modal-actions`,children:[(0,V.jsx)(`button`,{className:`traj-modal-btn`,onClick:()=>q(null),children:`取消`}),(0,V.jsx)(`button`,{className:`traj-modal-btn traj-modal-btn--primary`,onClick:It,children:`保存并拍摄`})]})]})}),J&&(0,V.jsxs)(`div`,{className:`traj-camera-viewer`,role:`dialog`,"aria-modal":`true`,"aria-label":`${J.title}的时空照片`,onClick:()=>{ht(null),Y(``),bt(!1)},children:[(0,V.jsxs)(`div`,{className:`traj-camera-viewer-shell`,onClick:e=>e.stopPropagation(),children:[(0,V.jsxs)(`div`,{className:`traj-camera-viewer-toolbar`,children:[(0,V.jsx)(`button`,{type:`button`,className:`traj-camera-viewer-close`,onClick:()=>{ht(null),Y(``)},children:`关闭`}),(0,V.jsx)(`div`,{className:`traj-camera-viewer-title`,children:J.title}),(0,V.jsx)(`button`,{type:`button`,className:`traj-camera-viewer-menu-trigger`,"aria-label":`照片菜单`,onClick:()=>bt(e=>!e),children:(0,V.jsx)(oe,{size:20,weight:`bold`,"aria-hidden":`true`})}),yt&&(0,V.jsx)(`div`,{className:`traj-camera-viewer-menu`,children:(0,V.jsx)(`button`,{type:`button`,onClick:()=>St(!0),children:`重新拍摄`})})]}),(0,V.jsxs)(`div`,{className:`traj-camera-polaroid`,children:[(0,V.jsxs)(`div`,{className:`traj-camera-photo-stage`,style:{aspectRatio:`${J.timeCameraPhoto?.width||1} / ${J.timeCameraPhoto?.height||1}`},children:[gt&&(0,V.jsx)(`img`,{src:gt,alt:`${J.title}的时空照片`}),(_t||Ct.has(J.id))&&(0,V.jsxs)(`div`,{className:`traj-camera-photo-loading`,children:[(0,V.jsx)(`span`,{className:`traj-camera-spinner`}),(0,V.jsx)(`span`,{children:Ct.has(J.id)?`重新显影中`:`读取底片中`})]}),(0,V.jsx)(`span`,{className:`traj-camera-stamp`,children:ft(J)})]}),(0,V.jsxs)(`div`,{className:`traj-camera-polaroid-caption`,children:[(0,V.jsx)(`span`,{children:g?.name}),(0,V.jsxs)(`span`,{children:[J.age,` 岁`]})]})]})]}),xt&&(0,V.jsxs)(`div`,{className:`traj-camera-retake-confirm`,onClick:e=>e.stopPropagation(),children:[(0,V.jsx)(`div`,{children:`新照片成功前会保留当前这一张。`}),(0,V.jsxs)(`div`,{className:`traj-modal-actions`,children:[(0,V.jsx)(`button`,{className:`traj-modal-btn`,onClick:()=>St(!1),children:`取消`}),(0,V.jsx)(`button`,{className:`traj-modal-btn traj-modal-btn--primary`,onClick:()=>{St(!1),bt(!1),Pt(J)},children:`重新拍摄`})]})]})]})]});let bn=w.split(/\n+/).filter(Boolean),xn=y?.moodVerse||``;return(0,V.jsx)(`div`,{className:`trajectory-app`,children:(0,V.jsxs)(`div`,{className:`traj-monologue`,style:y?Qt(y.mood):void 0,children:[(0,V.jsx)(`div`,{className:`traj-mono-bg`}),y&&(0,V.jsx)(`div`,{className:`traj-mono-watermark`,children:Zt(y.mood)}),(0,V.jsx)(`div`,{className:`traj-header traj-mono-nav`,style:{background:`transparent`,borderBottom:`none`},children:(0,V.jsx)(`button`,{className:`traj-header-back`,"aria-label":`返回时间线`,onClick:Gt,children:(0,V.jsx)(`svg`,{width:`16`,height:`16`,viewBox:`0 0 24 24`,fill:`none`,stroke:`currentColor`,strokeWidth:`2.5`,strokeLinecap:`round`,children:(0,V.jsx)(`path`,{d:`M15 18l-6-6 6-6`})})})}),(0,V.jsxs)(`div`,{className:`traj-mono-scroll`,children:[(0,V.jsxs)(`div`,{className:`traj-mono-header`,children:[(0,V.jsxs)(`div`,{className:`traj-mono-age`,children:[y?.era===`before_meeting`?`${y?.age}岁`:`在遇见你之后`,(0,V.jsx)(`span`,{className:`traj-mono-age-en`,children:y?.era===`before_meeting`?`age ${y?.age}`:`After You`})]}),(0,V.jsx)(`div`,{className:`traj-mono-title`,children:y?.title}),xn&&(0,V.jsx)(`div`,{className:`traj-mono-mood`,children:xn})]}),E?(0,V.jsxs)(`div`,{className:`traj-mono-generating`,children:[(0,V.jsx)(`div`,{className:`traj-loading-spinner`,style:{margin:`0 auto 12px`}}),(0,V.jsx)(`span`,{children:`Writing monologue...`})]}):(0,V.jsx)(`div`,{className:`traj-mono-text`,children:bn.map((e,t)=>(0,V.jsx)(`div`,{className:`traj-mono-paragraph`,style:{animationDelay:`${t*.15}s`},children:e},t))}),!E&&w&&ke&&(0,V.jsxs)(`div`,{className:`traj-whisper-zone ${(()=>{let e=(y?.whisperHistory||[]).length;return e>=9?`traj-whisper-signal-critical`:e>=7?`traj-whisper-signal-weak`:``})()}`,children:[!y?.whisperSealed&&(0,V.jsxs)(`div`,{className:`traj-whisper-signal`,children:[(0,V.jsx)(`span`,{className:`traj-whisper-signal-label`,children:`连接强度`}),(0,V.jsx)(`div`,{className:`traj-whisper-signal-dots`,children:Array.from({length:10},(e,t)=>(0,V.jsx)(`span`,{className:`traj-whisper-signal-dot ${t<10-(y?.whisperHistory||[]).length?`active`:``}`},t))})]}),(y?.whisperHistory||[]).length>0&&(0,V.jsx)(`div`,{className:`traj-whisper-history`,children:(y?.whisperHistory||[]).map((e,t)=>(0,V.jsxs)(`div`,{className:`traj-whisper-exchange`,children:[(0,V.jsx)(`div`,{className:`traj-whisper-bubble traj-whisper-bubble--user`,children:e.userWhisper}),(0,V.jsx)(`div`,{className:`traj-whisper-bubble traj-whisper-bubble--char ${t>=6?`traj-whisper-glitch`:``}`,children:e.charResponse})]},t))}),y?.whisperSealed?Ae?(0,V.jsx)(`div`,{className:`traj-whisper-collapse-pending`,children:`信号正在坍塌`}):(0,V.jsxs)(`div`,{className:`traj-whisper-sealed`,children:[(0,V.jsx)(`div`,{className:`traj-whisper-sealed-icon`,children:(0,V.jsxs)(`svg`,{width:`20`,height:`20`,viewBox:`0 0 24 24`,fill:`none`,stroke:`currentColor`,strokeWidth:`1.5`,children:[(0,V.jsx)(`path`,{d:`M18.36 5.64a9 9 0 11-12.73 0`,strokeLinecap:`round`}),(0,V.jsx)(`line`,{x1:`12`,y1:`2`,x2:`12`,y2:`12`,strokeLinecap:`round`})]})}),(0,V.jsx)(`div`,{className:`traj-whisper-sealed-text`,children:`时空裂缝已关闭 · 连接已断开`}),(0,V.jsx)(`div`,{className:`traj-whisper-sealed-sub`,children:`这段跨时空的对话已被封存。但有些痕迹，会以梦的形式留下来。`}),(0,V.jsx)(`div`,{className:`traj-whisper-close`,onClick:()=>{A(!1),k(``),O(``)},children:`quietly leave`})]}):(0,V.jsxs)(V.Fragment,{children:[(0,V.jsxs)(`div`,{className:`traj-whisper-prompt`,children:[`要对那时的`,g?.name,`说些什么吗`]}),(0,V.jsxs)(`div`,{className:`traj-whisper-input-row`,children:[(0,V.jsx)(ue,{className:`traj-whisper-input`,placeholder:`leave a whisper...`,value:D,onChange:e=>O(e.target.value),onKeyDown:e=>e.key===`Enter`&&Rt(),disabled:De}),(0,V.jsx)(`button`,{className:`traj-whisper-send`,onClick:Rt,disabled:De,children:De?(0,V.jsx)(`div`,{className:`traj-loading-spinner`,style:{width:16,height:16}}):(0,V.jsx)(`svg`,{width:`16`,height:`16`,viewBox:`0 0 24 24`,fill:`currentColor`,children:(0,V.jsx)(`path`,{d:`M2.01 21L23 12 2.01 3 2 10l15 2-15 2z`})})})]})]})]}),je&&(0,V.jsx)(et,{onComplete:Wt})]}),!E&&w&&!ke&&!je&&(0,V.jsxs)(`div`,{className:`traj-mono-bar`,children:[y?.era===`after_meeting`&&(0,V.jsx)(`button`,{className:`traj-mono-btn ${He?`traj-mono-btn--playing`:``}`,onClick:Ut,children:He?(0,V.jsxs)(V.Fragment,{children:[(0,V.jsxs)(`span`,{className:`traj-tts-wave`,children:[(0,V.jsx)(`span`,{className:`traj-tts-wave-bar`}),(0,V.jsx)(`span`,{className:`traj-tts-wave-bar`}),(0,V.jsx)(`span`,{className:`traj-tts-wave-bar`}),(0,V.jsx)(`span`,{className:`traj-tts-wave-bar`})]}),`listening...`]}):(0,V.jsx)(V.Fragment,{children:`hear them`})}),(0,V.jsx)(`button`,{className:`traj-mono-btn`,onClick:()=>L(!0),disabled:!!z,children:z===y?.id?(0,V.jsxs)(V.Fragment,{children:[(0,V.jsxs)(`span`,{className:`traj-tts-wave`,children:[(0,V.jsx)(`span`,{className:`traj-tts-wave-bar`}),(0,V.jsx)(`span`,{className:`traj-tts-wave-bar`}),(0,V.jsx)(`span`,{className:`traj-tts-wave-bar`}),(0,V.jsx)(`span`,{className:`traj-tts-wave-bar`})]}),`取火`]}):(0,V.jsxs)(V.Fragment,{children:[(0,V.jsx)(`svg`,{width:`14`,height:`14`,viewBox:`0 0 24 24`,fill:`none`,stroke:`currentColor`,strokeWidth:`2`,children:(0,V.jsx)(`path`,{d:`M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2 7.5 14 3 9.6l6.2-.9L12 3z`})}),Qe===y?.id?`再入梦`:`入梦`]})}),y?.whisperSealed?(0,V.jsxs)(`button`,{className:`traj-mono-btn traj-mono-btn--sealed`,disabled:!0,children:[(0,V.jsxs)(`svg`,{width:`14`,height:`14`,viewBox:`0 0 24 24`,fill:`none`,stroke:`currentColor`,strokeWidth:`2`,children:[(0,V.jsx)(`path`,{d:`M18.36 5.64a9 9 0 11-12.73 0`,strokeLinecap:`round`}),(0,V.jsx)(`line`,{x1:`12`,y1:`2`,x2:`12`,y2:`12`,strokeLinecap:`round`})]}),`连接已断开`]}):(0,V.jsxs)(`button`,{className:`traj-mono-btn traj-mono-btn--primary`,onClick:()=>A(!0),children:[(0,V.jsx)(`svg`,{width:`14`,height:`14`,viewBox:`0 0 24 24`,fill:`none`,stroke:`currentColor`,strokeWidth:`2`,children:(0,V.jsx)(`path`,{d:`M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z`})}),`whisper`]}),(0,V.jsxs)(`button`,{className:`traj-mono-btn`,onClick:Jt,disabled:E,children:[(0,V.jsxs)(`svg`,{width:`14`,height:`14`,viewBox:`0 0 24 24`,fill:`none`,stroke:`currentColor`,strokeWidth:`2`,children:[(0,V.jsx)(`path`,{d:`M1 4v6h6`}),(0,V.jsx)(`path`,{d:`M3.51 15a9 9 0 105.64-8.36L1 10`})]}),`rewrite`]}),(0,V.jsxs)(`button`,{className:`traj-mono-btn traj-mono-btn--danger`,onClick:()=>I(!0),children:[(0,V.jsxs)(`svg`,{width:`14`,height:`14`,viewBox:`0 0 24 24`,fill:`none`,stroke:`currentColor`,strokeWidth:`2`,children:[(0,V.jsx)(`path`,{d:`M3 6h18`}),(0,V.jsx)(`path`,{d:`M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2`})]}),`delete`]})]}),Be&&(0,V.jsxs)(`div`,{className:`traj-regen-toast`,children:[(0,V.jsx)(`span`,{children:`确定删除这个节点吗？独白和窃语记录都会丢失`}),(0,V.jsx)(`button`,{className:`traj-regen-toast-btn traj-regen-toast-btn--cancel`,onClick:()=>I(!1),children:`取消`}),(0,V.jsx)(`button`,{className:`traj-regen-toast-btn traj-regen-toast-btn--confirm`,onClick:Xt,children:`删除`})]}),Ve&&y&&(0,V.jsx)(mt,{node:y,characterName:g?.name,isGenerating:z===y.id,onClose:()=>{z||L(!1)},onDive:Yt}),nt&&(0,V.jsx)(se,{dream:nt,autoPlay:!0,closeOnComplete:!0,onClose:()=>H(null)})]})})};export{J as default};