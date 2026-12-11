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
async function resolveUserHandle(host) {
    if (!host) return 'default-user';
    // If multi-user accounts are enabled, wait briefly for current user handle to populate
    if (host.accountsEnabled) {
        for (let i = 0; i < 40; i++) {
            const handle = typeof host.getCurrentUserHandle === 'function' ? host.getCurrentUserHandle() : host.currentUser?.handle;
            if (handle) return handle;
            await new Promise(r => setTimeout(r, 50));
        }
    }
    if (typeof host.getCurrentUserHandle === 'function') {
        const h = host.getCurrentUserHandle();
        if (h) return h;
    }
    return host.currentUser?.handle || 'default-user';
}

async function start(token) {
    let host = null;
    try {
        const [userMod] = await Promise.all([
            import('/scripts/user.js').catch(() => null),
            primeSTReadOnlyModules(),
        ]);
        host = userMod;
    } catch {
        // Fallback for minimalist or legacy environments
    }

    if (token !== generation) return;

    const userHandle = await resolveUserHandle(host);
    bindAccount(userHandle);

    const controller = new PhoneController();
    const ui = new PhoneUI(controller);
    ui.mount();

    const item = document.createElement('button');
    item.type = 'button';
    item.id = 'csy-st-menu-item';
    item.className = 'list-group-item flex-container flexGap5 interactable';
    item.textContent = '📱 打开 CSY 小手机';
    item.addEventListener('click', () => ui.open().catch(bootError));

    const mountMenuItem = () => {
        const menu = document.querySelector('#extensionsMenu');
        if (menu && !document.querySelector('#csy-st-menu-item')) {
            menu.appendChild(item);
        }
    };
    mountMenuItem();

    let timer;
    const refresh = () => {
        mountMenuItem();
        controller.observeHost();
        clearTimeout(timer);
        if (ui.isOpen) timer = setTimeout(() => controller.refreshAll().catch(bootError), 120);
    };

    const stopST = subscribeSTEvents(refresh);
    const stopBBS = subscribeBaiBaiBook(refresh);

    live = () => {
        clearTimeout(timer);
        stopST();
        stopBBS();
        controller.destroy();
        ui.destroy();
        item.remove();
    };
}

export function onEnable() {
    if (!started) started = start(generation).catch(err => { started = null; bootError(err); });
    return started;
}
export function onDisable() { generation++; live?.(); live = null; started = null; }

function autoInit() {
    const ctx = getSTContext();
    if (ctx?.eventSource && ctx?.eventTypes?.APP_READY) {
        // If app is already ready or waiting for APP_READY
        ctx.eventSource.once(ctx.eventTypes.APP_READY, () => onEnable());
        setTimeout(onEnable, 500);
    } else if (document.readyState === 'complete' || document.readyState === 'interactive') {
        onEnable();
    } else {
        window.addEventListener('DOMContentLoaded', onEnable, { once: true });
        window.addEventListener('load', onEnable, { once: true });
    }
}

if (typeof window !== 'undefined') {
    autoInit();
}
