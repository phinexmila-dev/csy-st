import {getSettings,saveSettings} from './db.js';
export function makeHostOptions(controller,ui,onError){
 const el=document.createElement('details');el.id='csy-st-host-settings';const label=document.createElement('summary');label.textContent='CSY 小手机 · 酒馆联动';el.append(label);
 const row=document.createElement('div');el.append(row);const sourceLabel=document.createElement('label');sourceLabel.textContent='线下剧情来源　';const select=document.createElement('select');select.setAttribute('aria-label','线下剧情来源');for(const [v,text] of [['baibai','柏宝书（未开启时用可见楼层）'],['st_native','酒馆原生（可见楼层 + Regex）']]){const o=document.createElement('option');o.value=v;o.textContent=text;select.append(o);}sourceLabel.append(select);row.append(sourceLabel);
 select.addEventListener('change',()=>saveSettings({sync:{offlineSource:select.value,applyStRegex:true}}).catch(onError));
 const input=document.createElement('input');input.type='text';input.placeholder='模拟器 / 多人卡中的角色姓名';input.setAttribute('aria-label','手机联系人姓名');el.append(input);
 function button(text,fn){const b=document.createElement('button');b.type='button';b.className='menu_button';b.textContent=text;b.onclick=()=>Promise.resolve().then(()=>{controller.observeHost();return fn();}).then(()=>{if(ui.isOpen)ui.close();},onError);el.append(b);}
 button('添加联系人',async()=>{if(!input.value.trim())throw Error('请先填写联系人姓名。');await controller.addContact({name:input.value.trim(),source:'manual'},{select:false});input.value='';});button('从柏宝书导入 NPC',()=>controller.importContactsFromBaiBai());
 const checkbox=document.createElement('input');checkbox.type='checkbox';const hide=document.createElement('label');hide.append(checkbox,document.createTextNode(' 隐藏卡名联系人（例如「xx模拟器」）'));el.append(hide);
 checkbox.onchange=()=>{controller.observeHost();controller.setHostContactHidden(checkbox.checked).then(()=>{if(ui.isOpen)ui.close();},e=>{checkbox.checked=!checkbox.checked;onError(e);});};
 const cotBox=document.createElement('input');cotBox.type='checkbox';cotBox.checked=true;const cotLabel=document.createElement('label');cotLabel.append(cotBox,document.createTextNode(' 自动过滤回复中的思维链（<think>/<thought>/reasoning）'));el.append(cotLabel);
 cotBox.onchange=()=>{saveSettings({sync:{stripChainOfThought:cotBox.checked}}).then(()=>{if(ui.isOpen)ui.close();},e=>{cotBox.checked=!cotBox.checked;onError(e);});};
 const load=async()=>{const s=await getSettings();select.value=s.sync.offlineSource==='st_native'?'st_native':'baibai';cotBox.checked=s.sync.stripChainOfThought!==false;controller.observeHost();if(controller.state.scopeKey){const state=await controller.refreshAll();checkbox.checked=state.hostContactHidden;}};
 el.addEventListener('toggle',()=>{if(el.open)load().catch(onError);});return el;
}
