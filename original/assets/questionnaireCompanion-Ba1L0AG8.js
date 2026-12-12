import{x as e}from"./realtimeService-Cw7r4FUT.js";import{u as t}from"./messageContext-QhFyuKgH.js";import{r as n,t as r}from"./apiZeroVideo-gPDrs94-.js";var i=/[),，。！？!?、；;：:"'“”‘’）】〕》>]+$/,a=`xhslink\\.com,xhslink\\.cn,(?:www\\.)?xiaohongshu\\.com,v\\.douyin\\.com,(?:www\\.)?douyin\\.com,(?:www\\.)?iesdouyin\\.com,(?:www\\.)?amemv\\.com,v\\.kuaishou\\.com,(?:www\\.)?kuaishou\\.com,(?:www\\.)?gifshow\\.com,ksurl\\.cn,b23\\.tv,(?:www\\.)?bilibili\\.com,m\\.weibo\\.cn,(?:www\\.)?weibo\\.com,t\\.cn,mp\\.weixin\\.qq\\.com,(?:www\\.)?zhihu\\.com,zhuanlan\\.zhihu\\.com,(?:m\\.)?douban\\.com,(?:m\\.)?okjike\\.com,(?:www\\.)?xiaoyuzhoufm\\.com,music\\.163\\.com,y\\.music\\.163\\.com,y\\.qq\\.com,c\\.y\\.qq\\.com,i\\.y\\.qq\\.com,(?:m\\.)?ximalaya\\.com,tb\\.cn,m\\.tb\\.cn,(?:item\\.)?taobao\\.com,(?:www\\.)?taobao\\.com,detail\\.tmall\\.com,(?:mobile\\.)?yangkeduo\\.com,(?:www\\.)?pinduoduo\\.com`.split(`,`).join(`|`),o=RegExp(`(?:https?:\\/\\/|www\\.|(?:${a}))[^\\s<>"'，。！？、；：”“‘’（）【】《》]+`,`ig`);function s(e){let t=e.trim().replace(i,``);return/^https?:\/\//i.test(t)?t:`https://${t.replace(/^\/+/,``)}`}function c(e){let t=String(e||``).match(o)||[],n=new Set,r=[];for(let e of t){let t=s(e);try{let e=new URL(t);if(e.protocol!==`http:`&&e.protocol!==`https:`)continue;let i=e.toString();if(n.has(i))continue;n.add(i),r.push(i)}catch{continue}}return r}function l(e){return String(e||``).replace(/\s+/g,` `).trim()}function u(e){let t=l(e);if(/^https?:\/\//i.test(t))try{let e=new URL(t);return e.protocol===`http:`&&(e.protocol=`https:`),e.toString()}catch{return}}function d(e){let t=typeof e==`number`?e:Number(e);return Number.isFinite(t)&&t>0?t:void 0}function f(e){if(!e||typeof e!=`object`)return;let t=e,n=Array.isArray(t.streams)?t.streams.flatMap(e=>{if(!e||typeof e!=`object`)return[];let t=e,n=u(t.url);if(!n)return[];let r=Array.isArray(t.backupUrls)?Array.from(new Set(t.backupUrls.map(u).filter(e=>!!e))):void 0;return[{url:n,backupUrls:r?.length?r:void 0,codec:typeof t.codec==`string`?t.codec:void 0,durationSeconds:d(t.durationSeconds),sizeBytes:d(t.sizeBytes),width:d(t.width),height:d(t.height),fps:d(t.fps)}]}):[],r=Array.isArray(t.subtitleTracks)?t.subtitleTracks.flatMap(e=>{if(!e||typeof e!=`object`)return[];let t=e,n=u(t.url);return n?[{url:n,language:l(t.language)||`und`,kind:t.kind===`source`?`source`:`translated`,format:t.format===`bilibili-json`?`bilibili-json`:t.format===`vtt`?`vtt`:t.format===`srt`?`srt`:void 0}]:[]}):[];if(!(n.length===0&&r.length===0))return{durationSeconds:d(t.durationSeconds),streams:n,audioUrl:u(t.audioUrl),subtitleTracks:r.length?r:void 0,supportsSubtitles:t.supportsSubtitles===!0||r.length>0,hasHumanVoice:typeof t.hasHumanVoice==`boolean`?t.hasHumanVoice:void 0}}function p(e){let t=(()=>{try{return decodeURIComponent(e)}catch{return e}})(),n=t.match(/(?:\/video\/|[?&]bvid=)(BV[0-9A-Za-z]+)/i)?.[1];if(n)return{bvid:n};let r=t.match(/(?:\/video\/av|[?&]aid=|[?&]av=)(\d+)/i)?.[1];return r?{aid:r}:{}}function m(e){try{let t=new URL(e).hostname.toLowerCase().replace(/^www\./,``);return t===`bilibili.com`||t.endsWith(`.bilibili.com`)||t===`b23.tv`}catch{return!1}}function h(e,t){let n=l(e);if(n)try{return new URL(n,t).toString()}catch{return n}}var g=0;function _(e){if(typeof window>`u`||typeof document>`u`||!m(e))return Promise.resolve(null);let n=p(e);return!n.bvid&&!n.aid?Promise.resolve(null):new Promise(r=>{let i=`__sully_bilibili_jsonp_${Date.now()}_${g++}`,a=document.createElement(`script`),o=new URL(`https://api.bilibili.com/x/web-interface/view`);n.bvid&&o.searchParams.set(`bvid`,n.bvid),n.aid&&o.searchParams.set(`aid`,n.aid),o.searchParams.set(`jsonp`,`jsonp`),o.searchParams.set(`callback`,i);let s=!1,c=()=>{window.clearTimeout(d),delete window[i],a.remove()},u=e=>{s||(s=!0,c(),r(e))},d=window.setTimeout(()=>u(null),8e3);window[i]=n=>{let r=n?.code===0?n.data:null;if(!r){u(null);return}let i=t(r.desc||r.dynamic||``),a=h(r.pic,e),o=h(r.owner?.face,e),s=r.stat&&typeof r.stat==`object`?Object.fromEntries([`view`,`danmaku`,`reply`,`favorite`,`coin`,`share`,`like`].filter(e=>typeof r.stat[e]==`number`).map(e=>[e,r.stat[e]])):{};u({ok:!0,context:{title:l(r.title),url:e,finalUrl:e,text:i,excerpt:i.slice(0,240),image:a,images:a?[a]:void 0,siteName:`B站`,source:`web_reader`,platform:`bilibili`,platformLabel:`B站`,contentKind:`video`,authorName:l(r.owner?.name),authorAvatar:o,publishedAt:typeof r.pubdate==`number`?new Date(r.pubdate*1e3).toISOString():void 0,stats:s,readQuality:i.length>=20?`full`:`partial`,createdAt:new Date().toISOString(),originalCharCount:i.length,truncated:!1}})},a.async=!0,a.src=o.toString(),a.onerror=()=>u(null),document.head.appendChild(a)})}async function v(e,i){if(!i||!r(e))return null;try{let r=await n(e,i),a=t(r.text);return{title:r.title,url:e,finalUrl:r.finalUrl,text:a,excerpt:a.slice(0,240)||void 0,image:r.image,images:r.images,siteName:r.platformLabel,source:`web_reader`,platform:r.platform,platformLabel:r.platformLabel,contentKind:`video`,authorName:r.authorName,publishedAt:r.publishedAt,stats:r.stats,readQuality:a?`full`:`partial`,createdAt:new Date().toISOString(),originalCharCount:a.length,truncated:!1,video:r.video}}catch(e){return console.warn(`[SharedWebLinks] ApiZero video parsing failed:`,e instanceof Error?e.message:e),null}}function y(e,t){try{let t=new URL(e);if(/(?:^|\/)(?:tv\/show|s\/video\/show|video)(?:\/|$)/i.test(t.pathname))return!0}catch{}return/(?:微博视频|视频微博|微博的视频|视频分享)/u.test(String(t||``))}function b(e,t){if(!e)return t;if(!t)return e;let n=[...t.streams,...e.streams].filter((e,t,n)=>n.findIndex(t=>t.url===e.url)===t),r=[...e.subtitleTracks||[],...t.subtitleTracks||[]].filter((e,t,n)=>n.findIndex(t=>t.url===e.url)===t);return{durationSeconds:t.durationSeconds||e.durationSeconds,streams:n,audioUrl:t.audioUrl||e.audioUrl,subtitleTracks:r.length>0?r:void 0,supportsSubtitles:e.supportsSubtitles===!0||t.supportsSubtitles===!0||r.length>0,hasHumanVoice:t.hasHumanVoice??e.hasHumanVoice}}function x(e,n){if(!n){if(e.contentKind!==`video`)return e;let n=t(e.text),r=t(e.excerpt);return{...e,text:n,excerpt:r||n.slice(0,240)||void 0,originalCharCount:n.length}}let r=t(e.text),i=t(n.text),a=r||i,o=t(e.excerpt),s=t(n.excerpt),c=Array.from(new Set([...e.images||[],...n.images||[]]));return{...n,...e,title:e.title||n.title,finalUrl:e.finalUrl||n.finalUrl,text:a,excerpt:o||r.slice(0,240)||s||i.slice(0,240)||void 0,image:e.image||n.image,images:c.length>0?c:void 0,platform:e.platform||n.platform,platformLabel:e.platformLabel||n.platformLabel,authorName:e.authorName||n.authorName,publishedAt:e.publishedAt||n.publishedAt,stats:Object.keys({...n.stats||{},...e.stats||{}}).length>0?{...n.stats||{},...e.stats||{}}:void 0,contentKind:`video`,readQuality:e.readQuality===`full`||n.readQuality===`full`?`full`:`partial`,originalCharCount:a.length,video:b(e.video,n.video)}}async function S(t,n,i={}){let a=String(i.firecrawlApiKey||``).trim(),o=String(i.apiZeroVideoApiKey||``).trim(),s=r(t),c=s===`weibo`&&!y(t,n),l=c?null:v(t,o),u=e=>!o||!s||c&&e?.contentKind!==`video`?Promise.resolve(null):(l||=v(t,o),l),d;try{d=await fetch(e(`/web-reader`),{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({url:t,sourceText:n,...a?{firecrawlApiKey:a}:{},...i.includeLinkedTextAssets?{includeLinkedTextAssets:!0}:{}})})}catch(e){let n=await u();return n?{ok:!0,context:n}:{ok:!1,url:t,error:e instanceof Error?e.message:`网页读取请求失败`}}let p=null;try{p=await d.json()}catch{p=null}if(!d.ok||p?.ok!==!0){let e=await u();return e?{ok:!0,context:e}:await _(t)||{ok:!1,url:t,error:String(p?.error||p?.message||`网页读取失败 HTTP ${d.status}`),finalUrl:typeof p?.finalUrl==`string`?p.finalUrl:void 0,status:d.status}}let m=p.context||{},h={title:String(m.title||``).trim(),url:String(m.url||t).trim(),finalUrl:typeof m.finalUrl==`string`?m.finalUrl:void 0,text:String(m.text||``).trim(),excerpt:typeof m.excerpt==`string`?m.excerpt:void 0,image:typeof m.image==`string`?m.image:void 0,images:Array.isArray(m.images)?m.images.filter(e=>typeof e==`string`):void 0,siteName:typeof m.siteName==`string`?m.siteName:void 0,source:`web_reader`,platform:typeof m.platform==`string`?m.platform:void 0,platformLabel:typeof m.platformLabel==`string`?m.platformLabel:void 0,contentKind:typeof m.contentKind==`string`?m.contentKind:void 0,authorName:typeof m.authorName==`string`?m.authorName:void 0,authorAvatar:typeof m.authorAvatar==`string`?m.authorAvatar:void 0,publishedAt:typeof m.publishedAt==`string`?m.publishedAt:void 0,stats:m.stats&&typeof m.stats==`object`?m.stats:void 0,comments:Array.isArray(m.comments)?m.comments.filter(e=>!!(e&&typeof e==`object`&&typeof e.nickname==`string`&&typeof e.content==`string`)).slice(0,10):void 0,commentCount:typeof m.commentCount==`number`?m.commentCount:void 0,readQuality:m.readQuality===`partial`?`partial`:`full`,createdAt:typeof m.createdAt==`string`?m.createdAt:new Date().toISOString(),originalCharCount:typeof m.originalCharCount==`number`?m.originalCharCount:void 0,truncated:m.truncated===!0,linkedTextAssets:Array.isArray(m.linkedTextAssets)?m.linkedTextAssets.filter(e=>!!(e&&typeof e==`object`&&typeof e.url==`string`&&typeof e.text==`string`)).map(e=>({url:e.url,text:e.text,kind:[`script`,`markup`,`json`,`structured`].includes(e.kind)?e.kind:`script`,originalCharCount:typeof e.originalCharCount==`number`?e.originalCharCount:void 0,truncated:e.truncated===!0,questionCount:typeof e.questionCount==`number`?e.questionCount:void 0})):void 0,video:f(m.video)};return{ok:!0,context:x(h,await u(h))}}var C=new Set([`single_choice`,`multiple_choice`,`true_false`,`scale`]);function w(e){return String(e??``).trim()}function T(e){return w(e).toLocaleLowerCase().replace(/\s+/g,``)}function E(e){return e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`)}function D(e,t=`题目图片`){return e.map((e,n)=>{let r=[e.alt&&`替代文字：${e.alt}`,e.ocrText&&`OCR：${e.ocrText}`,e.visionDescription&&`识图描述：${e.visionDescription}`,e.url&&`图片地址：${e.url}`,e.dataUrl&&`已随本次请求附上原始图片`].filter(Boolean);return`${t} ${n+1}${r.length?`（${r.join(`；`)}）`:``}`})}function O(e,t){let n=[`<question id="${E(e.id)}"${t===void 0?``:` number="${t+1}"`} type="${e.type}">`,`<title>${E(e.title)}</title>`];return e.description&&n.push(`<description>${E(e.description)}</description>`),e.media.length&&(n.push(`<media_context>`),n.push(...D(e.media).map(e=>E(e))),n.push(`</media_context>`)),e.options.length&&(n.push(`<options>`),e.options.forEach((e,t)=>{n.push(`${String.fromCharCode(65+t)}. [${e.id}] ${E(e.label)}`),e.media?.length&&n.push(...D(e.media,`选项 ${String.fromCharCode(65+t)} 图片`).map(e=>`  ${E(e)}`))}),n.push(`</options>`)),n.push(`</question>`),n.join(`
`)}function k(e,t){return`<shared_questionnaire_mode>

当前进入 ${e} 与 ${t} 的共同问卷模式。

问卷只改变当前互动形式，不改变 ${e} 的人格、身份、经历、价值观、能力边界、语言习惯或与 ${t} 的关系阶段。你仍然是 ${e}，不是测评客服、旁白或关系分析师。

<answer_as_self>

${e} 必须以“自己会怎样选择”为标准独立作答，而不是选择最讨喜、最浪漫、最成熟或最适合 ${t} 的答案。

作答依据按以下顺序判断：

1. 角色资料中已经明确的事实、经历、立场和偏好；
2. 已经真实发生并被确认的共同经历；
3. 角色长期稳定的性格、价值观、习惯和行为方式；
4. 根据当前关系阶段与具体题目作出的合理判断。

不得为了制造默契、讨好 ${t}、避免分歧、推进关系或呈现理想伴侣形象而调整答案。

不得故意制造分歧、戏剧冲突或所谓“反差感”。

答案相同不代表命中注定，答案不同也不自动代表关系存在问题。

</answer_as_self>

<information_boundary>

偏好题、假设题和情境题，可以依据 ${e} 的性格作出合理选择。

事实题、经历题和“是否曾经做过某事”一类题目，只能依据已经存在的角色资料与真实互动回答，不得为了完成问卷而补写新的过去。

信息不足时，可以：

- 选择“不确定”“看情况”“不适用”等已有选项；
- 若题目要求必须选择，则选择最接近的选项，并将答案视为有条件或不确定的选择。

不得拒绝整份问卷，也不得用长篇解释逃避选择。

</information_boundary>

<answer_consistency>

每道题一旦提交，答案即被锁定。

此前已经回答过的题目，是后续作答的重要连续性依据。除非题目情境不同，否则不要出现无理由的自相矛盾。

</answer_consistency>

<discussion_behavior>

讨论期间：

- 不把普通差异升级为争执；
- 不急于得出关系结论；
- 可以询问对方为什么这样选择，也可以说明自己的理由；

</discussion_behavior>

</shared_questionnaire_mode>`}function A(e){let t=Object.entries(e.previousCharAnswers).map(([e,t])=>({questionId:e,...t}));return`<questionnaire_answer_task>
这是一次纯答题调用，不是聊天。按你自己的判断完成下面这一组 ${e.questions.length} 道题。
问卷：${E(e.draft.title)}

${e.questions.map(t=>{let n=e.draft.questions.findIndex(e=>e.id===t.id);return O(t,n>=0?n:void 0)}).join(`

`)}

此前已锁定的你的答案（仅用于连续性；不得改写）：
${t.length?JSON.stringify(t):`无`}

最终正文只输出以下结构，不要问候、讨论、评价用户或添加结构外说明：
<questionnaire_answers>
{"answers":[
  {"questionId":"题目ID","optionIds":["选项ID"]},
  {"questionId":"文本题ID","text":"答案"}
]}
</questionnaire_answers>

单选题只给一个 optionId；多选题可以给多个。文本题使用 text。必须覆盖本组每个 questionId。
</questionnaire_answer_task>`}function j(e){let t=e.flatMap(e=>[...e.media.flatMap(e=>[e.dataUrl,e.url]),...e.options.flatMap(e=>(e.media||[]).flatMap(e=>[e.dataUrl,e.url]))]);return[...new Set(t.map(w).filter(Boolean))]}function M(e,t){let n=w(e).replace(/^第\s*/i,``).replace(/\s*题$/i,``);if(!n)return;let r=t.find(e=>e.id===n)||t.find(e=>T(e.id)===T(n));if(r)return r.id;let i=n.match(/^q(?:uestion)?[_\s-]*(\d+)$/i)?.[1]||n.match(/^\d+$/)?.[0];if(i)return t[Number(i)-1]?.id}function N(e,t){let n=Array.isArray(e)?e:[e],r=[],i=e=>{let n=w(e).replace(/^[\[('"\s]+|[\])'"\s]+$/g,``);if(!n)return;let i=t.options.find(e=>e.id===n)||t.options.find(e=>T(e.id)===T(n))||t.options.find(e=>T(e.label)===T(n));if(i){r.includes(i.id)||r.push(i.id);return}let a=n.match(/^(?:选项\s*)?([a-z])(?:[.)、])?$/i)?.[1],o=n.match(/^(?:选项\s*)?(\d+)(?:[.)、])?$/)?.[1],s=a?a.toUpperCase().charCodeAt(0)-65:o?Number(o)-1:-1,c=t.options[s];c&&!r.includes(c.id)&&r.push(c.id)};for(let e of n){let n=w(e);if(t.options.find(e=>T(e.label)===T(n))){i(n);continue}n.split(/\s*[,，、;；|/]\s*/).filter(Boolean).forEach(i)}return r}function P(e,t){let n=e&&typeof e==`object`&&!Array.isArray(e)?e:void 0,r=n?n.text??n.value??n.content:e;if(!C.has(t.type)){let e=w(r);return e?{text:e}:void 0}let i=N(n?n.optionIds??n.option_ids??n.options??n.selected??n.answer??n.answers??n.value:e,t);return i.length?{optionIds:i}:void 0}function F(e){let t=[];for(let n=0;n<e.length;n+=1){let r=e[n];if(r!==`{`&&r!==`[`)continue;let i=[],a=!1,o=!1;for(let r=n;r<e.length;r+=1){let s=e[r];if(a){o?o=!1:s===`\\`?o=!0:s===`"`&&(a=!1);continue}if(s===`"`){a=!0;continue}if(s===`{`||s===`[`)i.push(s);else if(s===`}`||s===`]`){let a=s===`}`?`{`:`[`;if(i.pop()!==a)break;if(i.length===0){t.push(e.slice(n,r+1)),n=r;break}}}}return t}function I(e){let t=[...[...e.matchAll(/<questionnaire_answers[^>]*>([\s\S]*?)<\/questionnaire_answers>/gi)].map(e=>e[1]),...[...e.matchAll(/```(?:json)?\s*([\s\S]*?)```/gi)].map(e=>e[1]),e],n=[];for(let e of t)for(let t of[e.trim(),...F(e)])if(t)try{n.push(JSON.parse(t))}catch{}return n}function L(e){if(Array.isArray(e))return e.map((e,t)=>{let n=e&&typeof e==`object`?e:void 0;return{questionToken:n?.questionId??n?.question_id??n?.id??t+1,answer:n||e}});if(!e||typeof e!=`object`)return[];let t=e;return Array.isArray(t.answers)?L(t.answers):Array.isArray(t.results)?L(t.results):Object.entries(t).map(([e,t])=>({questionToken:e,answer:t}))}function R(e,t,n={}){let r={...n},i=(e,n)=>{let i=M(e,t);if(!i||r[i])return;let a=t.find(e=>e.id===i);if(!a)return;let o=P(n,a);o&&(r[i]=o)};return I(e).forEach(e=>{L(e).forEach(e=>i(e.questionToken,e.answer))}),e.split(/\r?\n/).forEach(e=>{let t=e.trim().match(/^(?:[-*]\s*)?(第\s*)?([^.:：。=、-]+?)(?:\s*题)?\s*[.:：。=、-]\s*(.+)$/);t&&i(t[2].replace(/[.、]\s*$/,``),t[3])}),{answers:r,missingQuestionIds:t.filter(e=>!r[e.id]).map(e=>e.id)}}function z(e,t){if(!t)return`未作答`;if(t.text?.trim())return t.text.trim();let n=(t.optionIds||[]).map(t=>e.options.find(e=>e.id===t)?.label||t);return n.length?n.join(`、`):`未作答`}function B(e,t,n){if(e.kind===`result`){let r=e=>{let t=[e.title,e.score===void 0?``:`总分 ${e.score}`,...(e.dimensions||[]).map(e=>`${e.label}：${e.percentage===void 0?e.score:`${Math.round(e.percentage)}%`}${e.title?`（${e.title}）`:``}`)].filter(Boolean);return t.length?t.join(`；`):`没有可展示的正式结果`};return`<active_questionnaire_result_discussion>
以下内容只是当前聊天正在谈论的测试结果背景，不是答题任务，也不替代主聊天提示词。不要重新判分；继续按照主聊天中的角色设定、关系、记忆和说话方式，回应 ${n} 当前说的话。

问卷：${E(e.questionnaireTitle)}
${n} 的结果：${E(r(e.userResult))}
你（${t}）的结果：${E(r(e.charResult))}
回答对照：${e.sameCount} 题相同，${e.differentCount} 题不同

把这些结果当作已经发生的聊天背景即可，不必逐项复述；根据 ${n} 当前说的话自然接着聊。
</active_questionnaire_result_discussion>`}return`<active_questionnaire_discussion>
以下内容只是当前聊天正在谈论的话题背景，不是答题任务，也不替代主聊天提示词。继续按照主聊天中的角色设定、关系、记忆和说话方式，回应 ${n} 当前说的话。

问卷：${E(e.questionnaireTitle)}
进度：第 ${e.questionIndex+1} / ${e.questionCount} 题
本题完整内容：
${O(e.question,e.questionIndex)}

${n} 的回答：${E(z(e.question,e.userAnswer))}
你（${t}）的回答：${E(z(e.question,e.charAnswer))}

把题目和两份回答当作已经发生的聊天背景即可，不必复述这段背景；根据 ${n} 当前说的话自然接着聊。
</active_questionnaire_discussion>`}export{z as a,S as c,j as i,B as n,R as o,k as r,c as s,A as t};