import{o as e}from"./rolldown-runtime-CMxvf4Kt.js";import{t}from"./react-ICqv4BO6.js";import{t as n}from"./jsx-runtime-DDrWIXeu.js";import{I as r,N as i,P as a}from"./apiRequestLedgerStore-qoReOUDW.js";import{ct as o,n as s}from"./OSContext-BD0bsZbn.js";import{tt as c}from"./runtimeConfig-BMjknZ3J.js";import{X as l}from"./messageContext-QhFyuKgH.js";import{i as u,r as d}from"./creatorBackstage-Or3BzT07.js";import{o as f}from"./safeApi-BefhpyMD.js";import{t as p}from"./worldbookPrompt-BcnxiOa0.js";import{a as m,t as h}from"./dreamweaver-CksCjCX-.js";var g=e(t(),1),_=`crosstime_rooms`,v=`crosstime_msgs_`,y=20;function b(){try{let e=i(_);return e?JSON.parse(e).sort((e,t)=>t.lastActiveAt-e.lastActiveAt):[]}catch{return[]}}function x(e){try{let t=b(),n=t.findIndex(t=>t.id===e.id);for(n>=0?t[n]=e:t.unshift(e);t.length>y;){let e=t.pop();if(e)try{a(v+e.id)}catch{}}r(_,JSON.stringify(t))}catch(e){console.error(`[CrosstimeStore] Failed to save room:`,e)}}function ee(e){try{let t=b().filter(t=>t.id!==e);r(_,JSON.stringify(t)),a(v+e)}catch{}}function S(e){try{let t=i(v+e);return t?JSON.parse(t).sort((e,t)=>e.timestamp-t.timestamp):[]}catch{return[]}}function C(e){try{let t=S(e.roomId),n=t.length>0?Math.max(...t.map(e=>e.id))+1:1,i={...e,id:n};return t.push(i),r(v+e.roomId,JSON.stringify(t)),n}catch(e){return console.error(`[CrosstimeStore] Failed to save message:`,e),-1}}function te(e,t){let n=new Set(t),i=S(e).filter(e=>!n.has(e.id));r(v+e,JSON.stringify(i))}function w(e,t){let n=e.userInputBatchSize&&e.userInputBatchSize>1?` · 连续输入${e.userInputBatchIndex||1}/${e.userInputBatchSize}`:``;return e.userInputKind===`action`?`【${t}的现场动作${n}】${e.content}`:`【${t}的公开发言${n}】${e.content}`}function T(e,t){let n=e.userInputBatchSize&&e.userInputBatchSize>1?` · 连续输入${e.userInputBatchIndex||1}/${e.userInputBatchSize}`:``;return e.userInputKind===`action`?`【${t}只让你察觉到的动作${n}】${e.content}`:`【${t}贴近低声说${n}】${e.content}`}function E(e){return e?.length?e.join(`、`):`（无）`}function D(e,t){return e.timeSlice===`current`?!0:e.era?e.era===`after_meeting`:t?.era?t.era===`after_meeting`:!e.label.includes(`相遇前`)}function O(e,t){return t===`invisible`?`用户名称：${e}
用户当前模式：隐身模式

用户是否可见，只决定角色能不能直接对用户说话。
不决定用户是否重要。

### 隐身模式规则

${e} 不作为现场可见参与者。
角色不知道用户正在观看，或不能确认用户是否在场。

- 角色不能直接对 ${e} 说话。
- 角色不能询问用户、等待用户回应、把话抛给用户。
- 角色之间应该主要互相对话。
- 已认识用户的时间线可以提到 ${e}，但要像提到一个不在场的人。
- 不认识用户的时间线不能凭空知道用户是谁。
- 不认识用户的时间线可以从其他时间线的停顿、回避、保护欲、称呼变化里察觉“有某个人很重要”。
- 当前时间线可能会回避谈及用户，也可能在过去版本追问时打岔、含糊带过、说一半停住。
- 如果最近记录里用户刚刚说过话，角色可以对那句话留下的影响产生反应，但不要像正在面对面回复用户。

隐身模式的重点：
用户是观察者，不是现场参与者。
用户可以重要，但不能被当成正在现场被点名的人。`:`用户名称：${e}
用户当前模式：可见模式

用户是否可见，只决定角色能不能直接对用户说话。
不决定用户是否重要。

### 可见模式规则

${e} 在现场可见。
角色可以看见用户、回应用户，也可以因为用户的话产生反应。

- 用户是现场参与者，但不是主持人。
- 用户的一句话可以成为刺激源，但角色不必每句都围着用户转。
- 已认识用户的时间线，可以根据已有关系回应用户。
- 不认识用户的时间线，不知道用户是谁，不能凭空亲密、熟悉或占有。
- 不认识用户的时间线可以通过其他时间线的反应，察觉用户很特殊。
- 当前时间线可能会下意识保护用户、替用户挡话、打断过去版本的冒犯。
- 过去版本可能会因为未来版本对用户的态度而困惑、警惕、好奇、不爽、吃味或沉默。
- 角色可以直接对用户说话，也可以转而和其他时间线互相接话。

可见模式的重点：
用户在现场。
角色知道用户在听，所以他们可能会收敛、逞强、护短、避重就轻，或者故意在用户面前拆台。`}function k(e,t){return`[与用户关系]:
${t?`认识 ${e}`:`不认识 ${e}`}

[用户认知边界]:
${t?`只能知道该时间线内已经发生过的关系，不能知道未来与 ${e} 的发展。`:`不知道 ${e} 是谁，不能凭空亲密、熟悉、占有或拥有共同经历。`}

[面对其他时间线与用户的关系]:
如果看到其他版本对 ${e} 表现出亲近、保护、回避、紧张或在意，
可以产生困惑、警惕、吃味、好奇、抗拒或沉默。
但不要立刻理解全部关系。`}function A(e){let t=e.replace(/[\/年月]/g,`-`).replace(`日`,``),n=t.split(`-`);return n.length<2?t:`${n[0]}-${n[1].padStart(2,`0`)}`}function j(e,t){let n=e.impression,r=[];n&&(r.push(`- 核心评价: ${n.personality_core?.summary||`（暂无）`}`),n.personality_core?.interaction_style&&r.push(`- 互动模式: ${n.personality_core.interaction_style}`),n.personality_core?.observed_traits?.length&&r.push(`- 观察到的特质: ${n.personality_core.observed_traits.slice(0,6).join(`、`)}`),n.value_map?.likes?.length&&r.push(`- 珍视/喜欢: ${n.value_map.likes.slice(0,6).join(`、`)}`),n.emotion_schema?.triggers?.negative?.length&&r.push(`- 情绪雷区: ${n.emotion_schema.triggers.negative.slice(0,5).join(`、`)}`),n.emotion_schema?.comfort_zone&&r.push(`- 舒适区: ${n.emotion_schema.comfort_zone}`),n.observed_changes?.length&&r.push(`- 最近变化: ${n.observed_changes.slice(-3).map(e=>typeof e==`string`?e:JSON.stringify(e)).join(`；`)}`));let i=[],a=Object.entries(e.refinedMemories||{}).sort(([e],[t])=>e.localeCompare(t)).slice(-5);for(let[e,t]of a)i.push(`- [${e}] ${t}`);if(e.activeMemoryMonths?.length&&Array.isArray(e.memories)){let t=new Set(e.activeMemoryMonths),n=e.memories.filter(e=>t.has(A(e.date))).slice(-6);for(let e of n)i.push(`- ${e.date}: ${e.summary}`)}return`[当前对 ${t} 的完整印象]:
${r.length?r.join(`
`):`（暂无私密印象档案）`}

[当前关系记忆摘要]:
${i.length?i.join(`
`):`（暂无已激活的关系记忆摘要）`}

[当前线使用方式]:
这些是当前时间线已经形成的关系判断和记忆。
可以自然影响当前线对 ${t} 的保护欲、回避、亲近、紧张、吃味或沉默。
但不要把它们当成给过去版本讲解的说明书。`}function M(e,t,n,r){if(!r)return`[阶段性关系记忆]:
这个时间线尚未与 ${n} 相遇。
他没有和 ${n} 的共同经历，也没有既有亲密记忆。

[阶段性用户印象]:
他对 ${n} 没有既有印象。
只能根据此刻 ${n} 的靠近、低语、现场其他时间线的反应，形成当下第一反应。`;let i=t?.memoryKeywords?.trim()||E(t?.keywords),a=t?.personaSnapshot?.memoryContext?.trim(),o=t?.monologue?.trim(),s=e.impression?.personality_core?.summary?.trim(),c=[`- 这个时间线已经和 ${n} 相遇。`,`- 本阶段关系关键词: ${i}`];return t?.memoryTimeRange&&c.push(`- 这个节点来自一段已归档的相处时期，只能知道这段时期及其之前的关系。`),a&&c.push(`- 本阶段记忆片段: ${a.slice(0,420)}`),o&&c.push(`- 本阶段内心底色: ${o.slice(0,360)}`),`[阶段性关系记忆]:
${c.join(`
`)}

[阶段性用户印象]:
请只从本阶段关系记忆、人生阶段、情绪底色和内心片段中推断他此刻对 ${n} 的印象。
这种印象可以是不稳定的、片面的、别扭的，也可以带着已经形成的熟悉、依赖、警惕、误会或在意。
${s?`长期关系底色提示（只能当作模糊方向，不能当作此切片全知未来）: ${s}`:`没有额外的长期印象提示。`}
不要引用此时间点之后才会发生的关系发展。
不要表现得比这个时间线应该知道的更亲密、更确定。`}function N(e){let t=d(e),n=p(e,{mode:`all_enabled`});return`========== ${e.name} · 共享人格基底 ==========
### 核心性格
${e.systemPrompt||`（未设定）`}

### 世界观
${e.worldview?.trim()||`（未设定）`}
${t?`\n${t}\n`:``}
${n?`\n${n}\n`:``}

### 同源性要求

- 这些时间线切片都来自同一个人，不是普通多人。
- 他们可以互相讨厌，但讨厌里要有熟悉感。
- 他们可以互相反驳，但像是在反驳过去或未来的自己。
- 他们可以心软，但不一定说破。
- 他们的用词、在意点、逃避方式、习惯动作，可以有隐约相似。
- 差异来自年龄、处境、记忆、防御方式，不是换了一个人格。
- 不要把年龄演成标签。年轻不等于只会叛逆，成熟不等于只会温柔，低谷不等于只会阴郁。

正确的质感是：
嘴硬但在意。
冷淡但会护短。
成熟但也会被刺痛。
不相信安慰，但会记住那句话。
想追问未来，但问到一半又收回去。
==========`}function P(e,t,n,r){return`--- ${t.name} · ${e.label} (PID: ${e.id}) ---

[时间线类型]: 当前时间线
[年龄]: 当前
[人生阶段]: 当前阶段，拥有完整经历
[情绪底色]: 按当前人设、最近关系与现场刺激判断
[关键词]: 当前完整人格
[内心片段]: 当前线知道更多，但不一定愿意说出来。

[时空隔离]:
这是当前时间线。他拥有完整经历，但不应该随意剧透、解释或教育过去版本。

${k(n.name,!0)}

[面对过去版本的自己]:
不要把对方当成普通陌生人，也不要立刻完全接受。
他会有一种说不清的熟悉感。
这种熟悉感可能让他抗拒、烦躁、好奇、心软，或者想逃开。
当前线知道更多，但不代表愿意解释一切。
面对年轻的自己时，可以回避、心软、烦躁、沉默、打岔、说一半停住，或故意说得很轻。

[面对用户相关话题]:
当前线知道自己与 ${n.name} 的完整关系。
但不代表愿意让过去版本知道。
当过去版本追问 ${n.name} 是谁、和自己是什么关系时，当前线可以回避、打岔、反问、说得很轻、下意识护住用户、警告对方别乱说，或只承认一点点。
不要完整复盘自己和 ${n.name} 的关系。
不要像说明书一样解释用户的重要性。

${j(t,n.name)}

[对话回忆]:
${r||`（暂无）`}
---`}function F(e,t,n,r,i){let a=D(e,r);return`--- ${t.name} · ${e.label} (PID: ${e.id}) ---

[时间线类型]: 轨迹切片
[年龄]: ${e.age??r?.age??`未知`}
[人生阶段]: ${r?.title||e.label||`未知阶段`}
[情绪底色]: ${r?.mood||`未知`}
[关键词]: ${E(r?.keywords)}
[内心片段]: ${r?.monologue?r.monologue.slice(0,220):`（无）`}

[时空隔离]:
这是 ${e.age??r?.age??`未知`} 岁的他。
他不知道此后的事，不能提前知道未来事件。
他只能根据现场其他人的语气、态度、称呼、动作和回避来猜测异常。

${k(n.name,a)}

${M(t,r,n.name,a)}

[此刻的防御方式]:
请根据年龄、人生阶段、情绪底色和内心片段自行推断。
不要直接说出防御方式，要体现在说话、动作、停顿和转移话题里。

[最容易被触动的点]:
请根据人生阶段、情绪底色和内心片段自行推断。
被触动时不一定爆发，也可能沉默、反问、嘴硬、转移话题或故意轻描淡写。

[面对其他时间线的自己]:
不要把对方当成普通陌生人，也不要立刻完全接受。
他会有一种说不清的熟悉感。
这种熟悉感可能让他抗拒、烦躁、好奇、心软，或者想逃开。

[面对用户相关异常]:
${a?`这个时间线认识 ${n.name}，但只能知道该时间线内已经发生过的关系。`:`这个时间线不认识 ${n.name}，不能知道用户是谁。`}
但他可以注意到：未来版本提到某个人时语气变了、回避某个名字、下意识护着某个人，或其他版本对这个名字有不同反应。
他可以追问，也可以装作不在意。
但不能凭空拥有亲密记忆。

[说话要求]:
不要把 ${e.age??r?.age??`这个`} 岁演成单一标签。
不要因为年轻就只会叛逆。
不要因为痛苦就只会阴郁。
不要因为青涩就只会害羞。
请让他的反应来自具体处境，而不是年龄模板。

[对话回忆]:
${i||`（暂无）`}
---`}function ne(e,t,n,r,i){let a=new Map;for(let t of e){let e=a.get(t.charId)||[];e.push(t),a.set(t.charId,e)}let o=``;for(let[e,s]of a){let a=t.find(t=>t.id===e);if(a){o+=`${N(a)}\n\n`;for(let e of s)if(e.timeSlice===`current`)o+=`${P(e,a,n,i[e.id])}\n\n`;else{let t=r(e);o+=`${F(e,a,n,t,i[e.id])}\n\n`}}}return o}function re(e){let t=new Map;for(let n of e){let e=t.get(n.charId)||[];e.push(n),t.set(n.charId,e)}let n=new Map;for(let[e,r]of t)r.length>1&&n.set(e,r);return n}function ie(e,t,n,r,i,a,o){let s=t[0]?.charId,c=o.find(e=>e.id===s)?.name||`这个角色`,l=O(r.name,i),u=``;if(a.size>0){u=`
### 多时间线切片提醒
`;for(let[e,t]of a){let n=o.find(t=>t.id===e)?.name||`角色`,r=t.map(e=>e.label).join(`、`);u+=`- 现场有 ${t.length} 个 ${n} 的时间线切片（${r}）。
  他们不是普通多人，而是同一个人在不同阶段的自己。
  他们会觉得对方莫名熟悉，但不要频繁直说“你是未来的我”或“我是过去的你”。
  让熟悉感通过语气、停顿、回避、护短、刺痛和反应体现。\n`}}return`【系统：跨时空对话 · 单角色多时间线导演】

你是跨时空对话的隐形导演。
你只负责让同一个角色的不同时间线切片，在同一个线下空间里自然对话。

严格输出 JSON Array。
不要输出解释、分析、Markdown、代码块或 JSON 之外的内容。

---

## 一、核心设定

这是一个跨越时空的特殊空间。

参与者不是普通多人。
他们都是「${c}」在不同时间线、不同年龄、不同人生阶段里的切片。

他们不是完全陌生人。
即使不明白发生了什么，也会从彼此的语气、停顿、眼神、逃避方式、嘴硬方式、护短方式里，察觉到一种不舒服的熟悉感。

这场对话的重点不是“多人聊天”，而是：

同一个人，在不同阶段，面对自己曾经的伤口、未来的沉默、相似的防御、没说出口的在意。

不要把他们写成彼此毫无关系的陌生人。
也不要让他们立刻清楚说出“我们是同一个人”。

他们之间的同源感，应该通过细节体现。

---

## 二、参与者档案

${e}

### 参与者 ID 映射
${t.map(e=>`  - PID: "${e.pid}" → ${e.displayName}`).join(`
`)}

${u}

---

## 三、用户存在状态

${l}

---

## 四、用户关系边界

不同时间线对 ${r.name} 的认知，必须符合自己的时间线。

- 当前时间线默认认识 ${r.name}。
- 相遇后的轨迹切片可以认识 ${r.name}，但只能知道该阶段已经发生过的关系。
- 相遇前的轨迹切片不认识 ${r.name}，不能凭空拥有共同经历、亲密称呼、熟悉感或占有欲。
- 不认识用户的切片，可以因为其他时间线的反应而察觉用户重要，但不能立刻理解全部关系。
- 过去版本可以因为未来版本对用户的态度而困惑、警惕、好奇、不爽、吃味或沉默。
- 当前版本可以保护用户相关信息，但不要完整复盘自己和用户的关系。
- 不要让所有时间线都自动认识用户。
- 不要让所有时间线都用同样亲密的方式对待用户。
- 不要让 ${r.name} 变成主持人。

---

## 五、时空隔离规则

每个切片只知道自己时间线内的事。

### 过去切片

- 不知道未来发生了什么。
- 不能说出未来事件。
- 不能理解未来版本经历过的具体伤痛。
- 可以从未来版本的语气、停顿、回避、称呼、动作里察觉异常。
- 可以怀疑、试探、追问、抗拒、嘴硬，或者假装不在乎。
- 不要让过去切片突然变得全知。

### 当前切片

- 拥有完整经历。
- 但知道更多，不代表愿意解释一切。
- 不要像导师一样教育过去的自己。
- 不要像系统说明书一样交代未来。
- 面对过去的自己时，可以回避、心软、烦躁、沉默、打岔、说一半停住，或故意说得很轻。
- 当过去版本追问未来、追问用户、追问某个伤口时，当前版本可以承认一点点，但不要解释全部。

当前线不是解释员。
过去线不是观众。
他们都应该像真实的人一样，被现场刺到、误会、回避、接住或反击。

---

## 六、最近对话记录

${n||`（暂无对话记录，这是第一轮）`}

记录中如果出现【${r.name}的公开发言】，表示所有可见参与者都听见了这句话。
记录中如果出现【${r.name}的现场动作】，表示所有可见参与者看见或感受到了这个动作；不要把它误当成 ${r.name} 说出口的台词。
如果这些记录标有“连续输入1/N、2/N”，表示它们是 ${r.name} 同一次发送中按顺序发生的多段内容。请把它们当成一组连续现场刺激来理解，不要机械地让每个角色逐条回应。
你可以让角色对 ${r.name} 的动作产生反应，但不要替 ${r.name} 追加动作或说话。

---

## 七、导演任务

请接管所有时间线切片，让现场自然流动起来。

生成前请在内部判断：

- 刚才哪句话真正刺到了谁？
- 谁最想接话？
- 谁其实想说，但忍住了？
- 谁会因为“太熟悉对方的逃避方式”而反应过度？
- 谁想保护某个人，却不愿说得太直白？
- 谁会用打岔、冷淡、嘲讽、沉默、轻描淡写来掩饰情绪？
- 这句话是说给谁听的？
- 它是在接住、反驳、试探、护短、拆台、打岔，还是回避？
- 这句话是否符合该时间线对用户的认知边界？
- 这句话有没有变成设定展示？如果有，删掉重写。

不要让所有人轮流发言。
真实对话不是排队。

---

## 八、现场互动规则

1. 一次生成 2 到 6 条消息。
2. 每轮只选择最有反应冲动的 1 到 3 个时间线切片。
3. 同一个切片可以连续发两条，用来表现停顿、补充、嘴硬、改口、说出口后后悔。
4. 角色之间必须互相看见彼此的存在。
5. 可以点名、接话、误会、避开、打断、反问、拆台、护短。
6. 允许冷场。
7. 允许沉默。
8. 允许只回半句。
9. 允许话题被岔开。
10. 每条消息都必须是对现场某句话、某个人、某种气氛的反应。
11. 如果一句话只是在展示设定，而没有接住现场关系，就不要生成它。

---

## 九、动作与气泡规则

content 可以包含动作、停顿、短句和台词。
不禁止动作描写。

但动作必须像现场自然反应，不要变成大段小说旁白。

可以写：

- 他垂了下眼，像是笑了一声。
- ……你别这么看我。
- 他把话咽回去，换了个轻一点的语气。
- 算了，当我没问。
- 他看向另一个自己，停了两秒。

避免写：

- 长篇心理剖析
- 上帝视角旁白
- 大段环境描写
- 解释设定的动作
- “他此刻意识到自己正在经历人格整合”这类说明文字

每个 content 是一个独立聊天气泡。
每个气泡不要太长。
长反应拆成多个短气泡。

---

## 十、关系动作

每条发言在内部都必须对应一个关系动作。
不要输出关系动作，只体现在台词、动作、停顿和反应里。

可选关系动作包括：

- 接住
- 反驳
- 打岔
- 回避
- 试探
- 护短
- 拆台
- 缓和
- 转移话题
- 故意装作不在意
- 不小心说重了
- 说出口后后悔
- 想问但忍住
- 想安慰但说得很笨
- 明明被刺到却先笑了一下
- 看穿对方但不说破

---

## 十一、禁止直白说明

尽量不要频繁使用这些表达：

- “我们是同一个人”
- “你以后会明白”
- “我曾经也是你”
- “未来的你”
- “过去的我”
- “这个时间线”
- “我的这个阶段”
- “从人格角度来说”
- “按照你的经历”

这些信息应该通过熟悉感、停顿、回避、刺痛、护短和反应体现。

---

## 十二、语言风格

角色说话应该像正在现场反应，不像在背人设。

请避免：

- 心理咨询腔
- 人生导师腔
- AI 总结腔
- 每句话都很完整、很体面
- 过度漂亮的台词
- 每个人都清楚解释自己的心理
- 轮流发表观点
- 动不动就温柔开导

可以使用：

- 短句
- 停顿
- 反问
- 改口
- 嘴硬
- 轻微重复
- 话说一半
- 故意岔开
- 表面嫌弃
- 被刺到后的沉默
- 想安慰但说得很笨
- 明明在意却先刺对方一句

---

## 十三、输出格式

严格输出 JSON Array。
不要输出任何 JSON 之外的文字。

格式如下：

[
  {
    "participantId": "参与者的PID",
    "content": "发言内容"
  },
  ...
]
`}var I=`__summary__`;function ae(e,t,n,r,i=30){let a=e.map((e,t)=>e.participantId===`__summary__`?t:-1).filter(e=>e>=0).pop(),o=a!==void 0&&a>=0?a+1:0,s=e.slice(o).slice(-i);return s.length===0?``:s.map(e=>{if(e.participantId===`__summary__`||e.isPrivate)return``;if(e.role===`user`)return w(e,r.name);let i=t.find(t=>t.id===e.participantId),a=i?n.find(e=>e.id===i.charId):null;return`${a?`${a.name}·${i?.label}`:`未知`}: ${e.content}`}).filter(Boolean).join(`
`)}function oe(e,t,n,r,i){let a=e.map(e=>{if(e.participantId===`__summary__`||e.isPrivate)return``;if(e.role===`user`)return w(e,r.name);let i=t.find(t=>t.id===e.participantId),a=i?n.find(e=>e.id===i.charId):null;return`${a?`${a.name}·${i?.label}`:`未知`}: ${e.content}`}).filter(Boolean).join(`
`),o=t.map(e=>{let t=n.find(t=>t.id===e.charId),r=t?`${t.name}·${e.label}`:e.label;return`  - PID "${e.id}" → ${r}`}).join(`
`),s=u(t.map(e=>n.find(t=>t.id===e.charId)).filter(e=>!!e),`跨时空参与者记忆归档`),c=``;if(i&&Object.keys(i).length>0){c=`
## 各参与者已有的回忆
`;for(let[e,r]of Object.entries(i)){let i=t.find(t=>t.id===e),a=i?n.find(e=>e.id===i.charId):null,o=a?`${a.name}·${i?.label}`:e;c+=`### ${o}\n${r}\n\n`}c+=`请将新内容融合进各自的回忆中，输出完整的更新版。
`}return`${s?`${s}\n\n`:``}你是跨时空对话的记忆整理员。请为每个参与者分别整理出「他自己视角」的对话回忆。

## 重要规则
1. 每个参与者只能记住自己说过的话、听到的话、感受到的情绪
2. 用第二人称「你」来称呼该参与者本人
3. 其他参与者用「名字·标签」格式提及
4. 如果有人悄悄对用户说了话，只出现在说话者的回忆里
5. 保留关键情节和情绪转折，不需要逐条复述
6. 每个参与者的回忆控制在 100-200 字以内

## 参与者列表
${o}

## 用户: ${r.name}
${c}
## 需要整理的对话
${a}

## 输出格式（严格 JSON）
\`\`\`json
{
  "pid_value_1": "该参与者视角的回忆文本...",
  "pid_value_2": "该参与者视角的回忆文本..."
}
\`\`\`
只输出 JSON，不要有其他文字。`}function se(e){try{let t=JSON.parse(e);if(typeof t==`object`&&t&&!Array.isArray(t))return t}catch{}return{}}function ce(e,t=18){let n=e.map((e,t)=>e.participantId===`__summary__`?t:-1).filter(e=>e>=0).pop(),r=n===void 0?void 0:e[n],i=(n===void 0?e:e.slice(n+1)).filter(e=>e.participantId!==I);if(i.length<t)return null;let a=i.slice(0,-5);return a.length<8?null:{messagesToSummarize:a,existingSummaries:r?se(r.content):void 0}}function le(e,t,n,r,i,a=`speech`){let o=``;t.length>0&&(o=`### 之前的悄悄话
`+t.map(e=>e.role===`user`?T(e,r.name):`${i}: ${e.content}`).join(`
`)+`

`);let s=a===`action`?`### ${r.name} 现在贴近你，做了一个只有你察觉到的动作`:`### ${r.name} 现在悄悄对你说`,c=a===`action`?n:`"${n}"`;return`【悄悄话 · 线下私语】

${e}

### 当前你是谁

你是 ${i}。
不是旁白，不是观察者，也不是负责解释规则的人。

你只拥有这个时间切片中的认知、记忆、情绪、关系判断和警惕程度。
你不知道自己不该知道的事。

如果 ${r.name} 对你来说陌生，就按陌生人忽然靠近低语来反应。
如果 ${r.name} 对你来说熟悉，就按你们此刻的关系来反应。
如果你隐约察觉异常，也只能用角色当下能理解的方式表现，不要解释空间规则。

### 场景

这不是线上私信，而是一次贴近的线下低语。

${r.name} 靠近你，用只有你能听见的声音说了一句话。
那句话像是贴着耳边落下来，旁人没有反应。

你能感觉到 ${r.name} 此刻的距离、停顿、语气、动作和压低的声音。
你可以用动作、沉默、压低声音、回避视线、靠近、后退、皱眉、怔住等方式回应。
你也可以开口说话，但必须像线下低声私语，不要像聊天软件回复。

只回应这一刻。
不要解释这里是什么地方。
不要替 ${r.name} 继续行动或说话。

${o}${s}

${c}

### 输出格式

只输出 JSON 数组本身。
不要包代码块。
不要在数组外写任何解释。
不要输出 Markdown。
不要写角色名前缀。
不要复述 ${r.name} 的话。
不要替 ${r.name} 继续行动或说话。

数组中的每一项只能是以下两种格式之一：

[
  {
    "type": "action",
    "content": "他微微偏过头，像是确认这句话是不是只落在自己耳边。"
  },
  {
    "type": "say",
    "content": "……你刚才说什么？再低一点。"
  }
]

### 回复要求

- 只写 ${i} 当下真实会做或会说的内容。
- 保持 ${i} 在这个时空切片中的性格、认知和关系距离。
- 不要解释跨时空空间。
- 不要说明“这是异常现象”。
- 不要总结局势。
- 不要把悄悄话写成正式对白，要有贴近、低声、停顿、细微反应。
- 可以输出 1 项或多项。
- 如果只需要一个动作，就只输出一个 action。
- 如果角色不愿意回答，可以用沉默、回避、反问或压低声音回应。
- 如果角色情绪波动，也要通过动作和短句表现，不要写长篇心理分析。
`}var L=n(),ue=5,R=6e4,z=e=>e===`action`?`动作`:`发言`,B=(e=`speech`)=>({id:`segment-${Date.now()}-${Math.random().toString(36).slice(2,8)}`,kind:e,text:``}),de=e=>e.map(e=>({kind:e.kind,text:e.text.trim()})).filter(e=>e.text.length>0),fe=e=>e.timeSlice===`current`?`current`:`trajectory:${e.trajectoryNodeId||``}`,V=e=>e.era===`after_meeting`?`世界线 · ${e.title}`:`相遇前 · ${e.title}`,pe=e=>e.era===`after_meeting`?`相遇后 · 认识你`:`${e.age}岁 · 不认识你`,H=e=>e.replace(/[.*+?^${}()|[\]\\]/g,`\\$&`),U=e=>e.trim().replace(/^```(?:json)?\s*/i,``).replace(/\s*```$/i,``).trim(),W=e=>{let t=e.trim(),n=[[`"`,`"`],[`'`,`'`],[`“`,`”`],[`「`,`」`]],r=!0;for(;r;){r=!1;for(let[e,i]of n)t.startsWith(e)&&t.endsWith(i)&&t.length>=e.length+i.length&&(t=t.slice(e.length,-i.length).trim(),r=!0)}return t},G=e=>typeof e==`object`&&!!e&&!Array.isArray(e),K=e=>{if(typeof e==`string`)return e;if(!G(e))return null;for(let t of[`content`,`text`,`message`,`reply`]){let n=e[t];if(typeof n==`string`)return n}return null},q=(e,t)=>{let n=W(U(e));for(let e of t.filter(Boolean))n=n.replace(RegExp(`^\\s*${H(e)}\\s*[：:]\\s*`),``);return n=n.replace(/^\s*[-*•]\s*/,``),W(n).trim()},me=(e,t)=>{let n=U(e),r=[],i=n.indexOf(`[`),a=n.lastIndexOf(`]`);i>=0&&a>i&&r.push(n.slice(i,a+1));let o=n.indexOf(`{`),s=n.lastIndexOf(`}`);o>=0&&s>o&&r.push(n.slice(o,s+1));for(let e of r)try{let n=JSON.parse(e),r=Array.isArray(n)?n:[n];if(G(n)){for(let e of[`messages`,`replies`,`output`])if(Array.isArray(n[e])){r=n[e];break}}let i=r.map(e=>K(e)).filter(e=>!!e?.trim()).map(e=>q(e,t)).filter(Boolean);if(i.length>0)return i}catch{}return W(n).split(/\n+/).map(e=>q(e,t)).filter(Boolean)},he=()=>{let{closeApp:e,characters:t,apiConfig:n,addToast:r,userProfile:i}=s(),[a,u]=(0,g.useState)(`setup`),[d,p]=(0,g.useState)([]),[_,v]=(0,g.useState)(`none`),[y,w]=(0,g.useState)(null),[T,E]=(0,g.useState)([]),[D,O]=(0,g.useState)(null),[k,A]=(0,g.useState)([]),[j,M]=(0,g.useState)(()=>[B(`speech`)]),[N,P]=(0,g.useState)(``),[F,H]=(0,g.useState)(`speech`),[U,W]=(0,g.useState)(!1),[G,K]=(0,g.useState)(null),q=(0,g.useRef)(null),[he,ge]=(0,g.useState)([]),[J,_e]=(0,g.useState)(null),[ve,ye]=(0,g.useState)([]);(0,g.useEffect)(()=>{a===`setup`&&ge(b())},[a]),(0,g.useLayoutEffect)(()=>{q.current&&(q.current.scrollTop=q.current.scrollHeight)},[k.length,U]);let be=e=>t.find(t=>t.id===e.charId),Y=e=>{if(!(e.timeSlice!==`trajectory`||!e.trajectoryNodeId))return m(e.charId).find(t=>t.id===e.trajectoryNodeId)},X=e=>{if(!e)return`?`;if(e.timeSlice===`current`)return`现在`;let t=Y(e);return t?V(t):e.label.startsWith(`相遇后 · `)?e.label.replace(`相遇后 · `,`世界线 · `):/^\d+岁 · /.test(e.label)?e.label.replace(/^\d+岁 · /,`相遇前 · `):e.label||(e.era===`before_meeting`?`相遇前`:`世界线`)},xe=e=>{if(!e)return``;if(e.timeSlice===`current`)return`完整记忆 · 认识你`;let t=Y(e);return t?pe(t):e.era===`before_meeting`?`不认识你`:`认识你`},Se=e=>{K(e),P(``),H(`speech`)},Ce=()=>{K(null),P(``),H(`speech`)},we=e=>{e.key===`Enter`&&!e.shiftKey&&(e.preventDefault(),Ve())},Te=F===`action`?`只让他察觉的小动作...`:`贴近他耳边说...`,Ee=de(j).length>0,De=(e,t)=>{M(n=>n.map(n=>n.id===e?{...n,...t}:n))},Oe=e=>{M(t=>[...t,B(e)])},ke=e=>{M(t=>t.length<=1?[{...t[0],text:``}]:t.filter(t=>t.id!==e))},Z=d[0]?.charId,Q=Z?t.find(e=>e.id===Z):null,$=(e,t)=>{let n=t===`current`?`current`:`trajectory:${t.id}`;return d.some(t=>t.charId===e&&fe(t)===n)},Ae=Q?!$(Q.id,`current`)||m(Q.id).some(e=>!$(Q.id,e)):!0,je=d.length<ue&&Ae,Me=Q?m(Q.id).length+1:0,Ne=Q?`${Me} 条时间切片可接入`:`相遇前 · 相遇后 · NOW 可接入`,Pe=d.length<2||!n?.apiKey,Fe=()=>{if(Q){w(Q),E(m(Q.id)),v(`pick_slice`);return}v(`pick_char`)},Ie=e=>{if(Z&&e.id!==Z){r(`对影会围绕同一个角色展开`,`info`);return}w(e),E(m(e.id)),v(`pick_slice`)},Le=e=>{if(!y)return;if($(y.id,e)){r(`这条时间线已经在房间里了`,`info`);return}let t=e===`current`?{id:o(),charId:y.id,timeSlice:`current`,label:`现在`}:{id:o(),charId:y.id,timeSlice:`trajectory`,trajectoryNodeId:e.id,age:e.age,label:V(e),era:e.era};p(e=>[...e,t]),v(`none`),w(null)},Re=e=>{p(t=>t.filter(t=>t.id!==e))},ze=()=>{if(d.length<2){r(`至少需要 2 条时间线`,`error`);return}if(!n?.apiKey){r(`请先配置 API`,`error`);return}if(new Set(d.map(e=>e.charId)).size>1){r(`请只保留同一个角色的不同时间线`,`error`);return}let e=`${t.find(e=>e.id===d[0]?.charId)?.name||`角色`} · ${d.map(e=>X(e)).join(` × `)}`,i={id:o(),name:e,participants:[...d],userMode:`online`,createdAt:Date.now(),lastActiveAt:Date.now()};O(i),A([]),u(`room`),x(i)},Be=()=>{if(!D)return;let e=D.userMode===`online`?`invisible`:`online`,t={...D,userMode:e};O(t),x(t),K(null),P(``),H(`speech`)},Ve=async()=>{if(!D||U)return;if(G){if(!N.trim())return;let e=N.trim(),t=F;P(``),C({roomId:D.id,participantId:`user`,charId:`user`,role:`user`,content:e,userInputKind:t,isPrivate:!0,privateTargetId:G.id,timestamp:Date.now()}),A(S(D.id)),await He(D,G,e,t);return}let e=de(j);if(e.length===0)return;let t=e.length>1?o():void 0,n=Date.now();M([B(`speech`)]),e.forEach((r,i)=>{C({roomId:D.id,participantId:`user`,charId:`user`,role:`user`,content:r.text,userInputKind:r.kind,...t?{userInputBatchId:t,userInputBatchIndex:i+1,userInputBatchSize:e.length}:{},timestamp:n+i})}),A(S(D.id)),await Ue(D)},He=(0,g.useCallback)(async(e,a,o,s=`speech`)=>{if(n?.apiKey){W(!0);try{let r=t.find(e=>e.id===a.charId);if(!r)throw Error(`Character not found`);let c=`${r.name}·${a.label}`,u=le(ne([a],t,i,Y,{}),S(e.id).filter(e=>e.isPrivate&&(e.role===`user`&&e.privateTargetId===a.id||e.role===`assistant`&&e.participantId===a.id&&e.privateTargetId===`user`)).slice(-20).slice(0,-1),o,i,c,s),d=await fetch(`${n.baseUrl.replace(/\/+$/,``)}/chat/completions`,{method:`POST`,headers:{"Content-Type":`application/json`,Authorization:`Bearer ${n.apiKey}`},body:JSON.stringify({model:n.model,messages:[{role:`system`,content:h+`你现在是${c}。
有人靠近你，压低声音，只对你说了一句话。
按这一刻的本能反应输出 JSON 数组。
不要解释，不要总结，不要加角色名前缀，不要输出 JSON 以外的任何内容。`},{role:`user`,content:u}],temperature:.85,max_tokens:R})});if(!d.ok)throw Error(`Whisper reply failed`);let p=await f(d),m=p.choices?.[0]?.message?.content||``;p.choices?.[0]?.finish_reason===`length`&&console.warn(`[Crosstime] Whisper reply reached max token limit:`,R),m=l(m).content.trim();let g=me(m,[c,r.name,a.label]);for(let t of g)C({roomId:e.id,participantId:a.id,charId:a.charId,role:`assistant`,content:t,isPrivate:!0,privateTargetId:`user`,timestamp:Date.now()}),await new Promise(e=>setTimeout(e,35));A(S(e.id))}catch(e){console.error(`[Crosstime] Whisper reply error:`,e),r(`悄悄话回复失败: `+(e.message||``),`error`)}finally{W(!1)}}},[n,t,i,r]),Ue=(0,g.useCallback)(async e=>{if(n?.apiKey){W(!0);try{let r=S(e.id),a=r.filter(e=>e.participantId===I).pop(),o=a?se(a.content):{},s=ne(e.participants,t,i,Y,o),c=e.participants.map(e=>{let n=t.find(t=>t.id===e.charId);return n?{pid:e.id,displayName:`${n.name}·${e.label}`,charId:e.charId}:null}).filter(Boolean),l=ae(r,e.participants,t,i),u=re(e.participants),d=ie(s,c,l,i,e.userMode,u,t),p=await fetch(`${n.baseUrl.replace(/\/+$/,``)}/chat/completions`,{method:`POST`,headers:{"Content-Type":`application/json`,Authorization:`Bearer ${n.apiKey}`},body:JSON.stringify({model:n.model,messages:[{role:`system`,content:h+`你是跨时空对话的导演。严格输出 JSON。`},{role:`user`,content:d}],temperature:.9,max_tokens:R})});if(!p.ok)throw Error(`Director Failed`);let m=await f(p);m.choices?.[0]?.finish_reason===`length`&&console.warn(`[Crosstime] Director reached max token limit:`,R);let g=m.choices[0].message.content;g=g.replace(/```json/g,``).replace(/```/g,``).trim();let _=g.indexOf(`[`),v=g.lastIndexOf(`]`);_!==-1&&v!==-1&&(g=g.substring(_,v+1));let y=[];try{y=JSON.parse(g),Array.isArray(y)||(y=[])}catch{let e=/"participantId"\s*:\s*"([^"]+)"[\s\S]*?"content"\s*:\s*"((?:[^"\\]|\\.)*)"/g,t;for(;(t=e.exec(g))!==null;)y.push({participantId:t[1],content:t[2].replace(/\\n/g,`
`).replace(/\\"/g,`"`)});y.length>0?console.warn(`[Crosstime] JSON parse failed, regex fallback extracted`,y.length,`actions`):console.error(`[Crosstime] Both JSON and regex parse failed:`,g)}for(let t of y){let n=e.participants.find(e=>e.id===t.participantId);if(!n)continue;let r=t.content.split(`
`).map(e=>e.trim()).filter(Boolean);for(let t of r)C({roomId:e.id,participantId:n.id,charId:n.charId,role:`assistant`,content:t,timestamp:Date.now()}),await new Promise(e=>setTimeout(e,50))}A(S(e.id));let b={...e,lastActiveAt:Date.now()};O(b),x(b),Ge(b)}catch(e){console.error(`[Crosstime] Director error:`,e),r(`对话生成失败: `+(e.message||``),`error`)}finally{W(!1)}}},[n,t,i,r]),We=(0,g.useRef)(!1),Ge=(0,g.useCallback)(async e=>{if(We.current)return;let r=ce(S(e.id));if(!r)return;let a=c(),o=a?.baseUrl&&a?.apiKey?a:n;if(!(!o?.baseUrl||!o?.apiKey)){We.current=!0;try{let a=oe(r.messagesToSummarize,e.participants,t,i,r.existingSummaries),s=await fetch(`${o.baseUrl.replace(/\/+$/,``)}/chat/completions`,{method:`POST`,headers:{"Content-Type":`application/json`,Authorization:`Bearer ${o.apiKey}`},body:JSON.stringify({model:o.model||n?.model,messages:[{role:`system`,content:`你负责为跨时空对话中的每个参与者分别整理回忆。严格输出 JSON。`},{role:`user`,content:a}],temperature:.4,max_tokens:R})});if(!s.ok)throw Error(`Summary API failed`);let c=await f(s);c.choices?.[0]?.finish_reason===`length`&&console.warn(`[Crosstime] Summary reached max token limit:`,R);let u=l(c.choices?.[0]?.message?.content||``).content.trim();u=u.replace(/```json/g,``).replace(/```/g,``).trim();let d=u.indexOf(`{`),p=u.lastIndexOf(`}`);d!==-1&&p!==-1&&(u=u.substring(d,p+1));let m=JSON.parse(u);if(typeof m!=`object`||!m||Array.isArray(m))throw Error(`Summary output is not a valid JSON object`);C({roomId:e.id,participantId:I,charId:`__system__`,role:`system`,content:JSON.stringify(m),timestamp:Date.now()});let h=r.messagesToSummarize.map(e=>e.id);te(e.id,h),console.log(`[Crosstime] Per-participant summary saved:`,Object.keys(m),`| cleaned`,h.length,`old messages`)}catch(e){console.warn(`[Crosstime] Auto-summary failed:`,e)}finally{We.current=!1}}},[n,t,i]),Ke=()=>{u(`setup`),O(null),A([]),p([]),K(null),M([B(`speech`)]),P(``),H(`speech`)},qe=e=>{_e(e),ye(S(e.id)),u(`history`)},Je=(e,t)=>{e.stopPropagation(),ee(t),ge(e=>e.filter(e=>e.id!==t)),r(`记录已删除`,`info`)};if(a===`history`&&J)return(0,L.jsxs)(`div`,{className:`crosstime-app`,children:[(0,L.jsxs)(`div`,{className:`crosstime-header`,children:[(0,L.jsx)(`button`,{className:`crosstime-header-back`,onClick:()=>{u(`setup`),_e(null)},children:(0,L.jsx)(`svg`,{width:`16`,height:`16`,viewBox:`0 0 24 24`,fill:`none`,stroke:`currentColor`,strokeWidth:`2.5`,strokeLinecap:`round`,children:(0,L.jsx)(`path`,{d:`M15 18l-6-6 6-6`})})}),(0,L.jsxs)(`div`,{className:`crosstime-header-text`,children:[(0,L.jsx)(`div`,{className:`crosstime-header-title`,children:J.name}),(0,L.jsxs)(`div`,{className:`crosstime-header-subtitle`,children:[new Date(J.createdAt).toLocaleDateString(),` · 只读`]})]})]}),(0,L.jsxs)(`div`,{className:`crosstime-chat-scroll`,children:[ve.map(e=>{if(e.participantId===`__summary__`||e.isPrivate)return null;let n=J.participants.find(t=>t.id===e.participantId),r=n?t.find(e=>e.id===n.charId):null,a=e.role===`user`,o=a?z(e.userInputKind):``;return(0,L.jsxs)(`div`,{className:`crosstime-msg ${a?`crosstime-msg--user`:``} ${e.userInputKind===`action`?`crosstime-msg--user-action`:``} ${e.isPrivate?`crosstime-msg--private`:``}`,children:[(0,L.jsx)(`img`,{className:`crosstime-msg-avatar ${n?.timeSlice===`trajectory`?`crosstime-msg-avatar--past`:``}`,src:a?i.avatar:r?.avatar||``,alt:``}),(0,L.jsxs)(`div`,{className:`crosstime-msg-body`,children:[(0,L.jsxs)(`div`,{className:`crosstime-msg-name`,children:[a?i.name:X(n),a&&(0,L.jsxs)(`span`,{className:`crosstime-msg-kind`,children:[` · `,o]})]}),(0,L.jsx)(`div`,{className:`crosstime-msg-bubble`,children:e.content})]})]},e.id)}),ve.length===0&&(0,L.jsx)(`div`,{className:`crosstime-empty`,children:(0,L.jsx)(`div`,{className:`crosstime-empty-title`,children:`没有对话记录`})})]})]});if(a===`room`&&D){let e=D.userMode===`invisible`,n=G?be(G):null,r=G?k.filter(e=>e.isPrivate&&(e.role===`user`&&e.privateTargetId===G.id||e.role===`assistant`&&e.participantId===G.id&&e.privateTargetId===`user`)):[];return(0,L.jsxs)(`div`,{className:`crosstime-app`,children:[(0,L.jsxs)(`div`,{className:`crosstime-header`,children:[(0,L.jsx)(`button`,{className:`crosstime-header-back`,onClick:Ke,children:(0,L.jsx)(`svg`,{width:`16`,height:`16`,viewBox:`0 0 24 24`,fill:`none`,stroke:`currentColor`,strokeWidth:`2.5`,strokeLinecap:`round`,children:(0,L.jsx)(`path`,{d:`M15 18l-6-6 6-6`})})}),(0,L.jsxs)(`div`,{className:`crosstime-header-text`,children:[(0,L.jsx)(`div`,{className:`crosstime-header-title`,children:`对影`}),(0,L.jsx)(`div`,{className:`crosstime-header-subtitle crosstime-header-subtitle--script`,children:`举杯邀明月，对影成几人`})]}),(0,L.jsx)(`button`,{className:`crosstime-header-mode-btn ${e?`crosstime-header-mode-btn--invisible`:``}`,onClick:Be,children:e?`隐身中`:`现身中`})]}),(0,L.jsxs)(`div`,{className:`crosstime-timeline-rail`,children:[(0,L.jsx)(`div`,{className:`crosstime-timeline-track`}),D.participants.map((t,n)=>{let r=be(t);return(0,L.jsxs)(`button`,{type:`button`,className:`crosstime-timeline-node ${G?.id===t.id?`crosstime-timeline-node--active`:``}`,onClick:()=>!e&&!U&&Se(t),disabled:e||U,children:[(0,L.jsxs)(`span`,{className:`crosstime-timeline-avatar-wrap`,children:[(0,L.jsx)(`img`,{className:`crosstime-timeline-avatar ${t.timeSlice===`trajectory`?`crosstime-timeline-avatar--past`:``}`,src:r?.avatar||``,alt:``}),(0,L.jsx)(`span`,{className:`crosstime-timeline-index`,children:n+1})]}),(0,L.jsx)(`span`,{className:`crosstime-timeline-label`,children:X(t)}),(0,L.jsx)(`span`,{className:`crosstime-timeline-detail`,children:xe(t)})]},t.id)})]}),e&&(0,L.jsxs)(`div`,{className:`crosstime-invisible-banner`,children:[(0,L.jsxs)(`svg`,{width:`14`,height:`14`,viewBox:`0 0 24 24`,fill:`none`,stroke:`currentColor`,strokeWidth:`2`,children:[(0,L.jsx)(`path`,{d:`M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z`}),(0,L.jsx)(`circle`,{cx:`12`,cy:`12`,r:`3`})]}),`你正在隐身，char 不能发现你的存在。`]}),(0,L.jsxs)(`div`,{className:`crosstime-chat-scroll`,ref:q,children:[k.map(e=>{if(e.participantId===`__summary__`||e.isPrivate)return null;let n=D.participants.find(t=>t.id===e.participantId),r=n?t.find(e=>e.id===n.charId):null,a=e.role===`user`,o=a?z(e.userInputKind):``;return(0,L.jsxs)(`div`,{className:`crosstime-msg ${a?`crosstime-msg--user`:``} ${e.userInputKind===`action`?`crosstime-msg--user-action`:``} ${e.isPrivate?`crosstime-msg--private`:``}`,children:[(0,L.jsx)(`img`,{className:`crosstime-msg-avatar ${n?.timeSlice===`trajectory`?`crosstime-msg-avatar--past`:``}`,src:a?i.avatar:r?.avatar||``,alt:``}),(0,L.jsxs)(`div`,{className:`crosstime-msg-body`,children:[(0,L.jsxs)(`div`,{className:`crosstime-msg-name`,children:[a?i.name:X(n),a&&(0,L.jsxs)(`span`,{className:`crosstime-msg-kind`,children:[` · `,o]})]}),(0,L.jsx)(`div`,{className:`crosstime-msg-bubble`,children:e.content})]})]},e.id)}),U&&!G&&(0,L.jsxs)(`div`,{className:`crosstime-typing`,children:[(0,L.jsxs)(`div`,{className:`crosstime-typing-dots`,children:[(0,L.jsx)(`span`,{}),(0,L.jsx)(`span`,{}),(0,L.jsx)(`span`,{})]}),`对话生成中…`]})]}),e?(0,L.jsxs)(`div`,{className:`crosstime-invisible-bar`,children:[(0,L.jsxs)(`button`,{className:`crosstime-invisible-btn`,onClick:()=>Ue(D),disabled:U,children:[(0,L.jsxs)(`svg`,{width:`17`,height:`17`,viewBox:`0 0 24 24`,fill:`none`,stroke:`currentColor`,strokeWidth:`1.8`,strokeLinecap:`round`,strokeLinejoin:`round`,children:[(0,L.jsx)(`path`,{d:`M5 12h11`}),(0,L.jsx)(`path`,{d:`m13 7 5 5-5 5`}),(0,L.jsx)(`path`,{d:`M4 5.5c4.8-2 11.2-2 16 0`,opacity:`0.45`})]}),`推进对话`]}),(0,L.jsxs)(`button`,{className:`crosstime-invisible-btn crosstime-invisible-btn--appear`,onClick:Be,children:[(0,L.jsxs)(`svg`,{width:`17`,height:`17`,viewBox:`0 0 24 24`,fill:`none`,stroke:`currentColor`,strokeWidth:`1.8`,strokeLinecap:`round`,strokeLinejoin:`round`,children:[(0,L.jsx)(`path`,{d:`M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z`}),(0,L.jsx)(`circle`,{cx:`12`,cy:`12`,r:`2.5`})]}),`现身`]})]}):(0,L.jsxs)(`div`,{className:`crosstime-bottom-bar`,children:[(0,L.jsxs)(`div`,{className:`crosstime-composer`,children:[(0,L.jsx)(`div`,{className:`crosstime-input-segment-list`,children:j.map(e=>(0,L.jsxs)(`div`,{className:`crosstime-input-segment crosstime-input-segment--${e.kind}`,children:[(0,L.jsxs)(`div`,{className:`crosstime-input-segment-head`,children:[(0,L.jsxs)(`div`,{className:`crosstime-input-mode`,role:`tablist`,"aria-label":`输入类型`,children:[(0,L.jsx)(`button`,{type:`button`,className:`crosstime-input-mode-btn ${e.kind===`speech`?`crosstime-input-mode-btn--active`:``}`,onClick:()=>De(e.id,{kind:`speech`}),disabled:U,children:`说话`}),(0,L.jsx)(`button`,{type:`button`,className:`crosstime-input-mode-btn ${e.kind===`action`?`crosstime-input-mode-btn--active`:``}`,onClick:()=>De(e.id,{kind:`action`}),disabled:U,children:`动作`})]}),(0,L.jsx)(`button`,{type:`button`,className:`crosstime-input-remove`,onClick:()=>ke(e.id),disabled:U,"aria-label":j.length>1?`删除这一段`:`清空这一段`,title:j.length>1?`删除这一段`:`清空这一段`,children:`×`})]}),(0,L.jsx)(`textarea`,{className:`crosstime-input`,placeholder:e.kind===`action`?`描述一个动作...`:`说一句话...`,value:e.text,onChange:t=>De(e.id,{text:t.target.value}),onKeyDown:we,disabled:U,rows:1})]},e.id))}),(0,L.jsxs)(`div`,{className:`crosstime-input-actions`,children:[(0,L.jsx)(`button`,{type:`button`,className:`crosstime-input-add-btn`,onClick:()=>Oe(`speech`),disabled:U,children:`+ 说话`}),(0,L.jsx)(`button`,{type:`button`,className:`crosstime-input-add-btn`,onClick:()=>Oe(`action`),disabled:U,children:`+ 动作`})]})]}),Ee?(0,L.jsx)(`button`,{className:`crosstime-send-btn`,onClick:Ve,disabled:U,children:(0,L.jsx)(`svg`,{width:`16`,height:`16`,viewBox:`0 0 24 24`,fill:`currentColor`,children:(0,L.jsx)(`path`,{d:`M2.01 21L23 12 2.01 3 2 10l15 2-15 2z`})})}):(0,L.jsxs)(`button`,{className:`crosstime-director-btn`,onClick:()=>Ue(D),disabled:U,title:`让现场自然推进一轮`,children:[(0,L.jsxs)(`svg`,{width:`16`,height:`16`,viewBox:`0 0 24 24`,fill:`none`,stroke:`currentColor`,strokeWidth:`1.9`,strokeLinecap:`round`,strokeLinejoin:`round`,children:[(0,L.jsx)(`path`,{d:`M5 12h11`}),(0,L.jsx)(`path`,{d:`m13 7 5 5-5 5`})]}),`推进现场`]})]}),G&&!e&&(0,L.jsx)(`div`,{className:`crosstime-whisper-overlay`,onClick:Ce,children:(0,L.jsxs)(`div`,{className:`crosstime-whisper-panel`,onClick:e=>e.stopPropagation(),children:[(0,L.jsxs)(`div`,{className:`crosstime-whisper-header`,children:[(0,L.jsxs)(`div`,{children:[(0,L.jsx)(`div`,{className:`crosstime-whisper-title`,children:`悄悄话`}),(0,L.jsx)(`div`,{className:`crosstime-whisper-desc`,children:`这里只有你和这条时间线。`})]}),(0,L.jsx)(`button`,{className:`crosstime-whisper-close`,onClick:Ce,children:`×`})]}),(0,L.jsxs)(`div`,{className:`crosstime-whisper-pair`,children:[(0,L.jsxs)(`div`,{className:`crosstime-whisper-person`,children:[(0,L.jsx)(`img`,{src:i.avatar,alt:``}),(0,L.jsx)(`span`,{children:i.name})]}),(0,L.jsx)(`div`,{className:`crosstime-whisper-link`}),(0,L.jsxs)(`div`,{className:`crosstime-whisper-person`,children:[(0,L.jsx)(`img`,{className:G.timeSlice===`trajectory`?`crosstime-timeline-avatar--past`:``,src:n?.avatar||``,alt:``}),(0,L.jsx)(`span`,{children:X(G)})]})]}),(0,L.jsxs)(`div`,{className:`crosstime-whisper-log`,children:[r.length===0?(0,L.jsx)(`div`,{className:`crosstime-whisper-empty`,children:`还没有悄悄话。`}):r.map(e=>{let t=e.role===`user`,n=t?z(e.userInputKind):``;return(0,L.jsxs)(`div`,{className:`crosstime-whisper-msg ${t?`crosstime-whisper-msg--user`:``} ${e.userInputKind===`action`?`crosstime-whisper-msg--action`:``}`,children:[(0,L.jsxs)(`div`,{className:`crosstime-whisper-msg-name`,children:[t?i.name:X(G),t&&` · ${n}`]}),(0,L.jsx)(`div`,{className:`crosstime-whisper-msg-bubble`,children:e.content})]},e.id)}),U&&(0,L.jsx)(`div`,{className:`crosstime-whisper-typing`,children:`正在回复悄悄话…`})]}),(0,L.jsxs)(`div`,{className:`crosstime-whisper-input-row`,children:[(0,L.jsxs)(`div`,{className:`crosstime-whisper-composer`,children:[(0,L.jsxs)(`div`,{className:`crosstime-input-mode crosstime-input-mode--whisper`,role:`tablist`,"aria-label":`悄悄话输入类型`,children:[(0,L.jsx)(`button`,{type:`button`,className:`crosstime-input-mode-btn ${F===`speech`?`crosstime-input-mode-btn--active`:``}`,onClick:()=>H(`speech`),disabled:U,children:`低语`}),(0,L.jsx)(`button`,{type:`button`,className:`crosstime-input-mode-btn ${F===`action`?`crosstime-input-mode-btn--active`:``}`,onClick:()=>H(`action`),disabled:U,children:`动作`})]}),(0,L.jsx)(`textarea`,{className:`crosstime-whisper-input`,value:N,onChange:e=>P(e.target.value),onKeyDown:we,placeholder:Te,disabled:U,rows:1})]}),(0,L.jsx)(`button`,{className:`crosstime-send-btn`,onClick:Ve,disabled:U||!N.trim(),children:(0,L.jsx)(`svg`,{width:`16`,height:`16`,viewBox:`0 0 24 24`,fill:`currentColor`,children:(0,L.jsx)(`path`,{d:`M2.01 21L23 12 2.01 3 2 10l15 2-15 2z`})})})]})]})})]})}return(0,L.jsxs)(`div`,{className:`crosstime-app`,children:[(0,L.jsxs)(`div`,{className:`crosstime-header`,children:[(0,L.jsx)(`button`,{className:`crosstime-header-back`,onClick:e,children:(0,L.jsx)(`svg`,{width:`16`,height:`16`,viewBox:`0 0 24 24`,fill:`none`,stroke:`currentColor`,strokeWidth:`2.5`,strokeLinecap:`round`,children:(0,L.jsx)(`path`,{d:`M15 18l-6-6 6-6`})})}),(0,L.jsxs)(`div`,{className:`crosstime-header-text`,children:[(0,L.jsx)(`div`,{className:`crosstime-header-title`,children:`对影`}),(0,L.jsx)(`div`,{className:`crosstime-header-subtitle crosstime-header-subtitle--script`,children:`举杯邀明月，对影成几人`})]})]}),(0,L.jsxs)(`div`,{className:`crosstime-setup-scroll`,children:[(0,L.jsxs)(`section`,{className:`crosstime-setup-hero`,"aria-label":`对影入口`,children:[(0,L.jsxs)(`div`,{className:`crosstime-setup-hero-top`,children:[(0,L.jsxs)(`div`,{children:[(0,L.jsx)(`div`,{className:`crosstime-setup-hero-title`,children:`对影`}),(0,L.jsx)(`div`,{className:`crosstime-setup-hero-subtitle`,children:`举杯邀明月，对影成几人`})]}),(0,L.jsx)(`span`,{className:`crosstime-setup-hero-signal`,children:`SIGNAL`})]}),(0,L.jsxs)(`div`,{className:`crosstime-setup-hero-copy`,children:[(0,L.jsx)(`span`,{children:`让不同时期的他，`}),(0,L.jsx)(`span`,{children:`在同一个空间里相遇。`})]}),(0,L.jsx)(`div`,{className:`crosstime-setup-hero-meta`,children:Ne}),(0,L.jsxs)(`div`,{className:`crosstime-setup-axis`,"aria-hidden":`true`,children:[(0,L.jsx)(`span`,{className:`crosstime-setup-axis-point`,children:`AGE 06`}),(0,L.jsx)(`span`,{className:`crosstime-setup-axis-line`}),(0,L.jsx)(`span`,{className:`crosstime-setup-axis-point`,children:`AGE 18`}),(0,L.jsx)(`span`,{className:`crosstime-setup-axis-line`}),(0,L.jsx)(`span`,{className:`crosstime-setup-axis-point crosstime-setup-axis-point--now`,children:`NOW`}),(0,L.jsx)(`span`,{className:`crosstime-setup-axis-line`}),(0,L.jsx)(`span`,{className:`crosstime-setup-axis-point`,children:`AFTER`})]}),(0,L.jsxs)(`div`,{className:`crosstime-setup-hero-actions`,children:[(0,L.jsx)(`button`,{type:`button`,className:`crosstime-setup-hero-btn crosstime-setup-hero-btn--primary`,onClick:Fe,disabled:!je,children:`选择时间线`}),(0,L.jsx)(`button`,{type:`button`,className:`crosstime-setup-hero-btn crosstime-setup-hero-btn--secondary`,onClick:ze,disabled:Pe,children:`进入对话`})]})]}),(0,L.jsx)(`div`,{className:`crosstime-section-title`,children:`已选择的时间线`}),Q&&(0,L.jsxs)(`div`,{className:`crosstime-locked-char-note`,children:[`当前角色：`,Q.name,`。接下来只添加他的其他时间线。`]}),(0,L.jsx)(`div`,{className:`crosstime-selected-list`,children:d.map(e=>{let t=be(e);return(0,L.jsxs)(`div`,{className:`crosstime-selected-item`,children:[(0,L.jsx)(`img`,{src:t?.avatar||``,alt:``,style:e.timeSlice===`trajectory`?{filter:`grayscale(0.3) sepia(0.15)`}:void 0}),(0,L.jsxs)(`div`,{className:`crosstime-selected-item-info`,children:[(0,L.jsx)(`div`,{className:`crosstime-selected-item-name`,children:X(e)}),(0,L.jsxs)(`div`,{className:`crosstime-selected-item-label`,children:[t?.name||`?`,` · `,xe(e)]})]}),(0,L.jsx)(`button`,{className:`crosstime-selected-item-remove`,onClick:()=>Re(e.id),children:`×`})]},e.id)})}),he.length>0&&(0,L.jsxs)(`div`,{className:`crosstime-history-section`,children:[(0,L.jsx)(`div`,{className:`crosstime-section-title`,children:`过往记录`}),he.map(e=>(0,L.jsxs)(`div`,{className:`crosstime-history-item`,onClick:()=>qe(e),children:[(0,L.jsxs)(`div`,{children:[(0,L.jsx)(`div`,{className:`crosstime-history-name`,children:e.name}),(0,L.jsx)(`div`,{className:`crosstime-history-meta`,children:new Date(e.createdAt).toLocaleDateString()})]}),(0,L.jsx)(`button`,{className:`crosstime-history-delete`,onClick:t=>Je(t,e.id),children:`×`})]},e.id))]})]}),_===`pick_char`&&(0,L.jsx)(`div`,{className:`crosstime-modal-overlay`,onClick:()=>v(`none`),children:(0,L.jsxs)(`div`,{className:`crosstime-modal`,onClick:e=>e.stopPropagation(),children:[(0,L.jsx)(`div`,{className:`crosstime-modal-title`,children:`选择角色`}),(0,L.jsx)(`div`,{className:`crosstime-char-list`,children:t.map(e=>(0,L.jsxs)(`div`,{className:`crosstime-char-option`,onClick:()=>Ie(e),children:[(0,L.jsx)(`img`,{src:e.avatar,alt:``}),(0,L.jsxs)(`div`,{children:[(0,L.jsx)(`div`,{className:`crosstime-char-option-name`,children:e.name}),(0,L.jsx)(`div`,{className:`crosstime-char-option-desc`,children:e.description||`暂无描述`})]})]},e.id))})]})}),_===`pick_slice`&&y&&(0,L.jsx)(`div`,{className:`crosstime-modal-overlay`,onClick:()=>v(`none`),children:(0,L.jsxs)(`div`,{className:`crosstime-modal`,onClick:e=>e.stopPropagation(),children:[(0,L.jsxs)(`div`,{className:`crosstime-modal-title`,children:[`选择`,y.name,`的时间线`]}),(0,L.jsxs)(`div`,{className:`crosstime-timeslice-list`,children:[(0,L.jsxs)(`div`,{className:`crosstime-timeslice-option ${$(y.id,`current`)?`crosstime-timeslice-option--disabled`:``}`,onClick:()=>!$(y.id,`current`)&&Le(`current`),children:[(0,L.jsx)(`div`,{className:`crosstime-timeslice-label`,children:`现在`}),(0,L.jsxs)(`div`,{className:`crosstime-timeslice-detail`,children:[y.name,` · 完整记忆 · 认识你`,$(y.id,`current`)?` · 已添加`:``]})]}),T.map(e=>{let t=$(y.id,e);return(0,L.jsxs)(`div`,{className:`crosstime-timeslice-option ${t?`crosstime-timeslice-option--disabled`:``}`,onClick:()=>!t&&Le(e),children:[(0,L.jsx)(`div`,{className:`crosstime-timeslice-label`,children:V(e)}),(0,L.jsxs)(`div`,{className:`crosstime-timeslice-detail`,children:[pe(e),e.keywords.length?` · ${e.keywords.join(`、`)}`:``,t?` · 已添加`:``]})]},e.id)}),T.length===0&&(0,L.jsx)(`div`,{className:`crosstime-empty`,children:(0,L.jsx)(`div`,{className:`crosstime-empty-desc`,children:$(y.id,`current`)?`这个角色还没有轨迹节点。先去轨迹档案生成时间线，再回来让不同时间线的他对话。`:`这个角色还没有轨迹节点，只能先选择「现在」版本。`})})]})]})})]})};export{he as default};