import { PhoneController } from './src/phoneController.js';
import { PhoneUI } from './src/phoneUI.js';
import { bindAccount } from './src/db.js';
import { getSTContext, primeSTReadOnlyModules, subscribeSTEvents } from './src/stBridge.js';
import { subscribeBaiBaiBook } from './src/baibaiBridge.js';

let live = null;
let started = null;
let generation = 0;

function bootError(e) {
    console.warn('[csy-st] 无法打开扩展:', e?.message || '初始化失败');
    globalThis.toastr?.error?.(e?.message || '无法打开小手机', 'CSY 小手机');
}
async function start(token) {
    const [host] = await Promise.all([import('/scripts/user.js'), primeSTReadOnlyModules()]);
    if (token !== generation) return;
    if (host.accountsEnabled && !host.currentUser?.handle) throw new Error('酒馆尚未确认当前帐户，请刷新后再试。');
    bindAccount(host.getCurrentUserHandle());
    const controller = new PhoneController();
    const ui = new PhoneUI(controller);
    ui.mount();
    const item = document.createElement('button');
    item.type = 'button'; item.id = 'csy-st-menu-item'; item.className = 'list-group-item flex-container flexGap5 interactable';
    item.textContent = '📱 打开 CSY 小手机';
    item.addEventListener('click', () => ui.open().catch(bootError));
    document.querySelector('#extensionsMenu')?.appendChild(item);
    let timer;
    const refresh = () => {
        controller.observeHost(); clearTimeout(timer);
        if (ui.isOpen) timer = setTimeout(() => controller.refreshAll().catch(bootError), 120);
    };
    const stopST = subscribeSTEvents(refresh), stopBBS = subscribeBaiBaiBook(refresh);
    live = () => { clearTimeout(timer); stopST(); stopBBS(); controller.destroy(); ui.destroy(); item.remove(); };
    // No provider requests at startup. No debug endpoint exposes settings, secrets or chat state.
}
export function onEnable() {
    if (!started) started = start(generation).catch(err => { started = null; bootError(err); });
    return started;
}
export function onDisable() { generation++; live?.(); live = null; started = null; }
if (typeof document !== 'undefined') {
    // ST loads extensions after account controls and provides its host context here.
    if (getSTContext() && document.body) onEnable();
    else window.addEventListener('load', onEnable, { once: true });
}
