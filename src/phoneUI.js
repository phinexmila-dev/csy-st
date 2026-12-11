/**
 * CSY-ST Phone Drawer UI
 * Mobile-friendly floating orb + iOS/CSY-style phone shell inside SillyTavern.
 */

import * as db from './db.js';
import { fetchModels, testApiConnection, resolveApiConfig } from './apiClient.js';

const ASSET_URLS = {
    butterflySoft: new URL('../assets/images/home-butterfly-soft.png', import.meta.url).href,
    butterflyLine: new URL('../assets/images/home-butterfly-line.png', import.meta.url).href,
    butterflyEntry: new URL('../assets/images/home-entry-butterfly.png', import.meta.url).href,
};

const svgIcon = (path, size = 18) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;

const ICONS = {
    home: svgIcon('<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/>'),
    chat: svgIcon('<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>'),
    contacts: svgIcon('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'),
    settings: svgIcon('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>'),
    moments: svgIcon('<circle cx="12" cy="12" r="9"/><path d="M12 3v9l6.5 3.8"/><path d="M12 12 5.5 15.8"/>'),
    checkphone: svgIcon('<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/>'),
    memory: svgIcon('<path d="M12 3l1.9 4.6L19 9.5l-5.1 1.9L12 16l-1.9-4.6L5 9.5l5.1-1.9L12 3z"/>'),
    newspaper: svgIcon('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h10M7 12h6M7 16h8"/>'),
    sync: svgIcon('<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>'),
    archive: svgIcon('<rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v11a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/>', 16),
    reply: svgIcon('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>', 16),
    poke: svgIcon('<path d="M18 11V6a2 2 0 0 0-4 0v4"/><path d="M14 10V4a2 2 0 0 0-4 0v6"/><path d="M10 10.5V6a2 2 0 0 0-4 0v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2a8 8 0 0 1-6-3l-2.5-3.5a2 2 0 0 1 3-2.5L6 14"/>', 15),
    transfer: svgIcon('<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>', 15),
    camera: svgIcon('<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>', 16),
    music: svgIcon('<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>', 14),
    speaker: svgIcon('<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/>', 13),
};

function esc(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function coverageMessage(book) {
    const floors = book?.coverage?.missingAiFloors || [];
    return floors.length ? `第 ${floors.join('、')} 楼尚未完成摘要` : '摘要暂不完整，或尚未跟上当前聊天';
}

function buildClockSvg(now = new Date()) {
    const romans = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    const pt = (deg, r) => {
        const rad = (deg - 90) * Math.PI / 180;
        return { x: (50 + Math.cos(rad) * r).toFixed(2), y: (50 + Math.sin(rad) * r).toFixed(2) };
    };
    const sec = now.getSeconds();
    const min = now.getMinutes() + sec / 60;
    const hr = (now.getHours() % 12) + min / 60;
    const hPt = pt(hr * 30, 24);
    const mPt = pt(min * 6, 33);
    const sPt = pt(sec * 6, 39);
    const dots = Array.from({ length: 12 }, (_, i) => {
        const p = pt(i * 30, 42.8);
        return `<circle cx="${p.x}" cy="${p.y}" r="${i % 3 === 0 ? 0.9 : 0.58}" fill="currentColor" opacity="${i % 3 === 0 ? 0.62 : 0.44}"/>`;
    }).join('');
    const labels = romans.map((txt, i) => {
        const p = pt(i * 30, 36.2);
        return `<text x="${p.x}" y="${(Number(p.y) + 2.2).toFixed(2)}" text-anchor="middle" fill="currentColor" font-family="Georgia, serif" font-size="5.8" font-weight="700" opacity="0.9">${txt}</text>`;
    }).join('');
    return `<svg viewBox="0 0 100 100" class="csyos-clock-svg" aria-hidden="true">
        <defs><filter id="csyClockGlow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="0.55" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
        ${dots}${labels}
        <text x="50" y="46.5" text-anchor="middle" fill="currentColor" font-family="Georgia, serif" font-size="6.8" font-weight="700" letter-spacing="0.08em" opacity="0.95">time</text>
        <text x="50" y="55.5" text-anchor="middle" fill="currentColor" font-family="Georgia, serif" font-size="5.8" font-weight="700" letter-spacing="0.06em" opacity="0.9">machine</text>
        <line x1="50" y1="50" x2="${hPt.x}" y2="${hPt.y}" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" opacity="0.25" filter="url(#csyClockGlow)"/>
        <line x1="50" y1="50" x2="${hPt.x}" y2="${hPt.y}" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" opacity="0.88"/>
        <line x1="50" y1="50" x2="${mPt.x}" y2="${mPt.y}" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" opacity="0.22" filter="url(#csyClockGlow)"/>
        <line x1="50" y1="50" x2="${mPt.x}" y2="${mPt.y}" stroke="currentColor" stroke-width="1.05" stroke-linecap="round" opacity="0.85"/>
        <line x1="50" y1="50" x2="${sPt.x}" y2="${sPt.y}" stroke="currentColor" stroke-width="0.72" stroke-linecap="round" opacity="0.78"/>
        <circle cx="50" cy="50" r="3.8" fill="rgba(255,255,255,0.42)"/>
        <circle cx="50" cy="50" r="2" fill="currentColor" opacity="0.82"/>
        <circle cx="50" cy="50" r="0.85" fill="rgba(255,255,255,0.9)"/>
    </svg>`;
}

function fmtTime(ts) {
    if (!ts) return '';
    const d = new Date(ts);
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
}

export class PhoneUI {
    constructor(controller) {
        this.controller = controller;
        this.isOpen = false;
        this.currentApp = 'home'; // home | chat | memory | moments | newspaper | checkphone | sync | settings
        this.memoryTab = 'online'; // online | baibai
        this.newsTab = 'newspaper'; // newspaper | dream
        this.root = null;
        this.orb = null;
        this.toastTimer = null;
    }

    mount() {
        if (document.getElementById('csy-st-root')) return;

        // Floating Butterfly Orb
        const orb = document.createElement('button');
        orb.id = 'csy-st-orb';
        orb.type = 'button';
        orb.title = '打开 CSY 小手机';
        orb.innerHTML = `<img src="${esc(ASSET_URLS.butterflyEntry)}" class="csy-orb-butterfly" alt="CSY 小手机" draggable="false">`;
        let drag = null, suppressClick = false;
        orb.addEventListener('pointerdown', e => {
            const r = orb.getBoundingClientRect();
            drag = { x: e.clientX, y: e.clientY, left: r.left, top: r.top }; suppressClick = false;
            orb.setPointerCapture?.(e.pointerId);
        });
        orb.addEventListener('pointermove', e => {
            if (!drag) return;
            const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
            if (!suppressClick && Math.hypot(dx, dy) < 7) return;
            suppressClick = true;
            Object.assign(orb.style, { left: `${Math.max(0, Math.min(innerWidth - orb.offsetWidth, drag.left + dx))}px`, top: `${Math.max(0, Math.min(innerHeight - orb.offsetHeight, drag.top + dy))}px`, right: 'auto', bottom: 'auto' });
        });
        for (const name of ['pointerup','pointercancel']) orb.addEventListener(name, () => { drag = null; });
        orb.addEventListener('click', () => { if (!suppressClick) this.toggle(); suppressClick = false; });
        document.body.appendChild(orb);
        this.orb = orb;

        // Drawer Root
        const root = document.createElement('div');
        root.id = 'csy-st-root';
        root.className = 'csy-st-hidden';
        root.innerHTML = `
            <div class="csy-st-backdrop"></div>
            <div class="csy-phone-bezel" role="dialog" aria-modal="true" aria-label="CSY 小手机">
                <div class="csy-phone-screen is-home">
                    <!-- Minimal Transparent Status Bar -->
                    <div class="csy-dynamic-island-row">
                        <div class="csy-status-time"><span class="csy-st-clock"></span></div>
                        <div class="csy-dynamic-island" aria-hidden="true">
                            <span class="csy-island-camera"></span>
                            <span class="csy-island-content"><span class="csy-island-dot"></span><span class="csy-island-text">CSY-OS</span></span>
                        </div>
                        <div class="csy-status-right">
                            <span class="csy-st-char-pill" style="display:none"></span>
                            <button type="button" class="csy-st-close-btn" title="收起小手机" aria-label="收起小手机">✕</button>
                        </div>
                    </div>

                    <div class="csy-st-body"></div>
                    <div class="csy-st-toast csy-st-hidden" role="status" aria-live="polite"></div>

                    <!-- CSY-OS Original Floating Translucent Glass Dock (shown on Home) -->
                    <div class="csyos-bottom-dock">
                        <div class="csyos-dock-glass">
                            <button type="button" data-nav="chat" class="csyos-dock-item" title="Message">
                                <span class="csyos-dock-app-icon">${ICONS.chat}</span>
                            </button>
                            <button type="button" data-nav="contacts" class="csyos-dock-item" title="通讯录">
                                <span class="csyos-dock-app-icon">${ICONS.contacts}</span>
                            </button>
                            <button type="button" data-nav="memory" class="csyos-dock-item" title="记忆">
                                <span class="csyos-dock-app-icon">${ICONS.memory}</span>
                            </button>
                            <button type="button" data-nav="settings" class="csyos-dock-item" title="设置">
                                <span class="csyos-dock-app-icon">${ICONS.settings}</span>
                            </button>
                            <button type="button" data-nav="home" class="csyos-dock-item csy-st-hidden" title="桌面">
                                <span class="csyos-dock-app-icon">${ICONS.home}</span>
                            </button>
                        </div>
                    </div>

                    <!-- iOS Home Indicator Bar -->
                    <div class="csy-home-indicator"></div>
                </div>
            </div>
        `;
        document.body.appendChild(root);
        this.root = root;

        root.querySelector('.csy-st-backdrop').addEventListener('click', () => this.close());
        root.querySelector('.csy-st-close-btn').addEventListener('click', () => this.close());
        root.querySelectorAll('.csyos-dock-item').forEach(btn => {
            btn.addEventListener('click', () => {
                this.currentApp = btn.dataset.nav;
                this.render();
            });
        });

        root.addEventListener('input', () => { this.dirty = true; });
        root.addEventListener('click', e => {
            if (this.currentApp === 'settings' || !e.target.closest?.('.csy-st-body') || !this.drawnScope) return;
            try { this.controller.assertScope(this.drawnScope); }
            catch (err) { e.stopImmediatePropagation(); this.controller.observeHost(); this.showToast(err.message, 'error'); }
        }, true);
        this.onKey = e => { if (this.isOpen && e.key === 'Escape') { e.stopPropagation(); this.close(); } };
        document.addEventListener('keydown', this.onKey, true);
        this.unsub = this.controller.subscribe(() => {
            if (this.isOpen) this.render();
        });

        this.updateClock();
        this.clock = setInterval(() => this.updateClock(), 1000);
    }

    destroy() {
        this.close(); clearInterval(this.clock); clearTimeout(this.toastTimer); this.unsub?.();
        document.removeEventListener('keydown', this.onKey, true);
        this.root?.remove(); this.orb?.remove(); this.root = null;
    }

    stopSpeech() {
        if (this.audio) { this.audio.pause(); this.audio = null; }
        if (this.audioUrl) { URL.revokeObjectURL(this.audioUrl); this.audioUrl = null; }
    }

    updateClock() {
        if (!this.root) return;
        const now = new Date();
        const el = this.root.querySelector('.csy-st-clock');
        if (el) el.textContent = fmtTime(now.getTime());
        const dial = this.root.querySelector('.csyos-clock-face');
        if (dial) dial.innerHTML = buildClockSvg(now);
    }

    showToast(msg, kind = 'info') {
        if (!this.root) return;
        const el = this.root.querySelector('.csy-st-toast');
        if (!el) return;
        el.textContent = msg;
        el.className = `csy-st-toast csy-toast-${kind}`;
        clearTimeout(this.toastTimer);
        this.toastTimer = setTimeout(() => {
            el.classList.add('csy-st-hidden');
        }, 2800);
    }

    async open(app = null) {
        if (app) this.currentApp = app;
        this.controller.observeHost();
        this.isOpen = true;
        this.root.classList.remove('csy-st-hidden');
        await this.controller.refreshAll();
        this.render();
        this.root?.querySelector('.csy-st-close-btn')?.focus();
    }

    close() {
        this.isOpen = false;
        this.stopSpeech(); this.root?.classList.add('csy-st-hidden'); this.orb?.focus();
    }

    toggle() {
        if (this.isOpen) this.close();
        else this.open().catch(e => this.showToast(e.message, 'error'));
    }

    render() {
        if (!this.root) return;
        const st = this.controller.state;

        // Status bar pill
        const pill = this.root.querySelector('.csy-st-char-pill');
        const modeDot = st.effectiveOfflineMode === 'baibai'
            ? '柏宝书'
            : (st.effectiveOfflineMode === 'st_native'
                ? '原生楼层'
                : (st.effectiveOfflineMode === 'st_native_fallback' ? '原生楼层' : '仅线上'));
        pill.textContent = `${st.displayName || st.charState.name} · ${modeDot}`;

        // Toggle home wallpaper mode vs inner app mode
        const screen = this.root.querySelector('.csy-phone-screen');
        const isHome = this.currentApp === 'home';
        screen?.classList.toggle('is-home', isHome);
        const dock = this.root.querySelector('.csyos-bottom-dock');
        dock?.classList.toggle('csy-st-hidden', !isHome);

        // Active dock highlight
        this.root.querySelectorAll('.csyos-dock-item').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.nav === this.currentApp);
        });

        const body = this.root.querySelector('.csy-st-body');
        const same = this.drawnScope === st.scopeKey && this.drawnApp === this.currentApp;
        if (this.drawnScope !== st.scopeKey) { this.stopSpeech(); this.speaker = ''; }
        if (same && this.dirty && ['settings','sync','diary'].includes(this.currentApp)) return;
        const before = same && this.currentApp === 'chat' ? body.querySelector('#csy-chat-input') : null;
        const draft = before?.value || '', focused = before && document.activeElement === before;
        if (!same) this.dirty = false;
        this.drawnScope = st.scopeKey; this.drawnApp = this.currentApp;
        if (!st.scopeKey && !['home','settings'].includes(this.currentApp)) {
            body.innerHTML = '<div class="csy-empty">请先在酒馆打开一个角色或群组的聊天。未打开聊天时不会记录或生成消息。</div>'; return;
        }
        switch (this.currentApp) {
            case 'contacts': this.renderContacts(body, st); break;
            case 'chat': this.renderChat(body, st); break;
            case 'memory': this.renderMemory(body, st); break;
            case 'moments': this.renderMoments(body, st); break;
            case 'newspaper': this.renderNewspaper(body, st); break;
            case 'checkphone': this.renderCheckPhone(body, st); break;
            case 'diary': this.renderDiary(body, st); break;
            case 'sync': this.renderSyncInspector(body, st); break;
            case 'settings': this.renderSettings(body, st); break;
            default: this.renderHome(body, st); break;
        }
        if (before) { const el = body.querySelector('#csy-chat-input'); if (el) { el.value = draft; if (focused) el.focus(); } }
    }

    renderHome(container, st) {
        const userName = esc(st.userPersona?.name || '我');
        const userAvatar = st.userPersona?.avatarUrl || '';
        const charName = esc(st.displayName || st.charState.name);
        const charAvatar = st.activeContact?.avatarUrl || st.charState.avatarUrl || '';
        const signature = '明明明月是前身';

        container.innerHTML = `
            <div class="csy-csyos-home">
                <div class="csyos-top-header">
                    <div class="csyos-sys-tag">CSY-OS</div>
                </div>

                <!-- 1. Top Section: Time Machine SVG Clock + Signal Link Card + Hanging Butterflies -->
                <div class="csyos-top-section">
                    <button type="button" class="csyos-clock-widget" data-open="memory" aria-label="Time Machine clock">
                        <div class="csyos-clock-dome"></div>
                        <div class="csyos-clock-ring-outer"></div>
                        <div class="csyos-clock-ring-inner"></div>
                        <div class="csyos-clock-face">${buildClockSvg(new Date())}</div>
                    </button>

                    <div class="csyos-connection-wrap">
                        <div class="csyos-connection-widget" data-open="chat" role="button" tabindex="0" aria-label="打开聊天">
                            <span class="csyos-live-pill">live</span>
                            <div class="csyos-conn-avatars">
                                <div class="csyos-conn-avatar-box">
                                    ${userAvatar ? `<img src="${esc(userAvatar)}" alt="">` : `<span>${userName.slice(0, 1)}</span>`}
                                </div>
                                <div class="csyos-conn-link-beam">
                                    <span class="csyos-beam-line"></span>
                                    <span class="csyos-beam-core"></span>
                                </div>
                                <div class="csyos-conn-avatar-box">
                                    ${charAvatar ? `<img src="${esc(charAvatar)}" alt="">` : `<span>${charName.slice(0, 1)}</span>`}
                                </div>
                            </div>
                        </div>
                        <div class="csyos-charm-string str-left" aria-hidden="true"></div>
                        <div class="csyos-charm-string str-right" aria-hidden="true"></div>
                        <button type="button" class="csyos-charm-btn bf-left" data-open="diary" aria-label="交换日记">
                            <img src="${esc(ASSET_URLS.butterflySoft)}" alt="">
                        </button>
                        <button type="button" class="csyos-charm-btn bf-right" data-open="diary" aria-label="交换日记">
                            <img src="${esc(ASSET_URLS.butterflyLine)}" alt="">
                        </button>
                    </div>
                </div>

                <!-- 2. Signature Glass Pill -->
                <div class="csyos-signature-bar">
                    <span class="csyos-sig-text">${signature}</span>
                </div>

                <!-- 3. 3 Vintage Paper Polaroids + Chuanjian Floating Butterfly -->
                <div class="csyos-polaroids-stage">
                    <button type="button" class="home-polaroid-paper home-polaroid-paper--paper csyos-polaroid p-left" data-open="moments" aria-label="朋友圈">
                        <div class="csyos-polaroid-photo">
                            ${charAvatar ? `<img src="${esc(charAvatar)}" alt="">` : `<div class="csyos-polaroid-ph">${ICONS.moments}</div>`}
                        </div>
                    </button>
                    <button type="button" class="home-polaroid-paper home-polaroid-paper--paper csyos-polaroid p-mid" data-open="chat" aria-label="Message">
                        <div class="csyos-polaroid-photo">
                            ${userAvatar ? `<img src="${esc(userAvatar)}" alt="">` : `<div class="csyos-polaroid-ph">${ICONS.chat}</div>`}
                        </div>
                    </button>
                    <button type="button" class="home-polaroid-paper home-polaroid-paper--paper csyos-polaroid p-right" data-open="newspaper" aria-label="昨日小报">
                        <div class="csyos-polaroid-photo">
                            <div class="csyos-polaroid-ph">${ICONS.newspaper}</div>
                        </div>
                    </button>

                    <button type="button" class="csyos-chuanjian-entry" data-open="chat" aria-label="打开传笺">
                        <img src="${esc(ASSET_URLS.butterflyEntry)}" alt="传笺">
                        <span class="csyos-chuanjian-lbl">传笺</span>
                    </button>
                </div>

                <!-- 4. Bottom Grid: 2x2 Translucent App Icons + Emo Cloud Vinyl Card -->
                <div class="csyos-lower-grid">
                    <div class="csyos-app-quad">
                        <button type="button" class="csyos-app-tile" data-open="moments">
                            <span class="csyos-tile-glass">${ICONS.moments}</span>
                            <span class="csyos-tile-name">朋友圈</span>
                        </button>
                        <button type="button" class="csyos-app-tile" data-open="checkphone">
                            <span class="csyos-tile-glass">${ICONS.checkphone}</span>
                            <span class="csyos-tile-name">查手机</span>
                        </button>
                        <button type="button" class="csyos-app-tile" data-open="sync">
                            <span class="csyos-tile-glass">${ICONS.sync}</span>
                            <span class="csyos-tile-name">神经链接</span>
                        </button>
                        <button type="button" class="csyos-app-tile" data-open="memory">
                            <span class="csyos-tile-glass">${ICONS.memory}</span>
                            <span class="csyos-tile-name">记忆</span>
                        </button>
                    </div>

                    <button type="button" class="csyos-music-card" data-open="newspaper" aria-label="Emo Cloud">
                        <div class="csyos-vinyl-protrude">
                            <div class="csyos-vinyl-outer"></div>
                            <div class="csyos-vinyl-inner">
                                ${charAvatar ? `<img src="${esc(charAvatar)}" alt="">` : ICONS.music}
                            </div>
                        </div>
                        <div class="csyos-music-progress"><span></span></div>
                        <div class="csyos-music-title">Emo Cloud</div>
                    </button>
                </div>
            </div>
        `;

        container.querySelectorAll('[data-open]').forEach(btn => {
            btn.addEventListener('click', () => {
                this.currentApp = btn.dataset.open;
                this.render();
            });
        });
    }

    renderContacts(container, st) {
        const npcCount = Array.isArray(st.baibai?.snapshot?.npcs) ? st.baibai.snapshot.npcs.length : 0;
        const privateContacts = st.contacts.filter(c => c.kind !== 'group');
        const activeId = st.activeContact?.id || '__host__';

        container.innerHTML = `
            <div class="csy-page">
                <div class="csy-app-header">
                    <button type="button" class="csy-back-btn" data-back="home">‹</button>
                    <div class="csy-header-title">通讯录 (${st.contacts.length + (st.hostContactHidden ? 0 : 1)})</div>
                    <button type="button" class="csy-text-btn" id="csy-ct-toggle-host">${st.hostContactHidden ? '显示原卡' : '隐藏原卡'}</button>
                </div>
                <div class="csy-scroll">
                    <div class="csy-card">
                        <div class="csy-section-title">当前存档联系人（模拟器 / 多人卡适用）</div>
                        <div class="csy-hint">在「${esc(st.charState.name)}」这个存档里，可以添加任意出场角色单独私聊或拉小群；大家共享线下世界，各自独立保存线上聊天与记忆。</div>
                        ${!st.hostContactHidden ? `
                            <div class="csy-contact-row ${activeId === '__host__' ? 'active' : ''}">
                                <button type="button" class="csy-contact-pick" data-pick-contact="__host__">
                                    <b>${esc(st.charState.name)}</b>
                                    <span class="csy-chip">酒馆原卡</span>
                                </button>
                            </div>
                        ` : `<div class="csy-hint">已隐藏酒馆原卡「${esc(st.charState.name)}」（点右上角可恢复）。</div>`}
                        ${st.contacts.map(c => `
                            <div class="csy-contact-row ${activeId === c.id ? 'active' : ''}">
                                <button type="button" class="csy-contact-pick" data-pick-contact="${esc(c.id)}">
                                    <b>${c.kind === 'group' ? '👥 ' : ''}${esc(c.alias || c.name)}</b>
                                    <span class="csy-chip">${c.kind === 'group' ? `小群 ${c.members.length}人` : esc(c.persona ? c.persona.slice(0, 22) : (c.source === 'baibai' ? '柏宝书NPC' : (c.source === 'ai_scan' ? '剧情识别' : '自定义')))}</span>
                                </button>
                                <button type="button" class="csy-danger-link" data-del-contact="${esc(c.id)}">删除</button>
                            </div>
                        `).join('')}
                    </div>

                    <div class="csy-card">
                        <div class="csy-section-title">➕ 快速添加角色</div>
                        <div class="csy-form-row">
                            <input id="csy-ct-name" placeholder="角色名字（例：陆沉 / 角色A）">
                            <input id="csy-ct-persona" placeholder="可选：一句简介或与你的关系（例：同班同学，刚在一起）">
                            <button type="button" class="csy-primary-btn" id="csy-ct-add">添加并开聊</button>
                        </div>
                        <div class="csy-btn-row" style="margin-top:8px">
                            <button type="button" class="csy-mini-btn" id="csy-ct-import-bbs" ${npcCount === 0 || st.busy ? 'disabled' : ''}>📚 从柏宝书导入 NPC (${npcCount})</button>
                            <button type="button" class="csy-mini-btn" id="csy-ct-scan" ${st.busy ? 'disabled' : ''}>✨ AI 识别剧情角色</button>
                        </div>
                    </div>

                    ${privateContacts.length >= 2 ? `
                        <div class="csy-card">
                            <div class="csy-section-title">👥 拉个线上小群</div>
                            <input id="csy-grp-name" placeholder="群聊名称（例：宿舍小群）">
                            <div class="csy-grp-members">
                                ${privateContacts.map(c => `<label class="csy-check"><input type="checkbox" class="csy-grp-member-chk" value="${esc(c.id)}" checked> ${esc(c.alias || c.name)}</label>`).join('')}
                            </div>
                            <button type="button" class="csy-mini-btn" id="csy-grp-add">创建小群并进入</button>
                        </div>
                    ` : ''}
                </div>
            </div>
        `;

        container.querySelector('[data-back]')?.addEventListener('click', () => { this.currentApp = 'home'; this.render(); });
        container.querySelector('#csy-ct-toggle-host')?.addEventListener('click', async () => {
            try {
                await this.controller.setHostContactHidden(!st.hostContactHidden);
                this.showToast(st.hostContactHidden ? '已恢复显示酒馆原卡' : '已隐藏酒馆原卡', 'success');
            } catch (err) { this.showToast(err.message, 'error'); }
        });
        container.querySelectorAll('[data-pick-contact]').forEach(btn => {
            btn.addEventListener('click', async () => {
                try {
                    await this.controller.selectContact(btn.dataset.pickContact);
                    this.currentApp = 'chat';
                    this.render();
                } catch (err) { this.showToast(err.message, 'error'); }
            });
        });
        container.querySelectorAll('[data-del-contact]').forEach(btn => {
            btn.addEventListener('click', async () => {
                if (!confirm('删除该联系人及其独立线上聊天与记忆？酒馆剧情不受影响。')) return;
                try {
                    await this.controller.deleteContact(btn.dataset.delContact);
                    this.showToast('已删除联系人', 'info');
                } catch (err) { this.showToast(err.message, 'error'); }
            });
        });
        container.querySelector('#csy-ct-add')?.addEventListener('click', async () => {
            const name = container.querySelector('#csy-ct-name').value.trim();
            const persona = container.querySelector('#csy-ct-persona').value.trim();
            if (!name) return this.showToast('请先输入角色名字', 'info');
            try {
                await this.controller.addContact({ name, persona, source: 'manual' });
                this.currentApp = 'chat';
                this.render();
                this.showToast(`已添加「${name}」`, 'success');
            } catch (err) { this.showToast(err.message, 'error'); }
        });
        container.querySelector('#csy-ct-import-bbs')?.addEventListener('click', async () => {
            try {
                const added = await this.controller.importContactsFromBaiBai();
                this.showToast(added.length ? `已从柏宝书导入 ${added.length} 位角色` : '柏宝书中的 NPC 已全部在通讯录里', 'success');
            } catch (err) { this.showToast(err.message, 'error'); }
        });
        container.querySelector('#csy-ct-scan')?.addEventListener('click', async () => {
            try {
                const added = await this.controller.scanContactsFromHost();
                this.showToast(added.length ? `识别并添加了 ${added.length} 位角色` : '未识别到新的角色，可手动添加', 'info');
            } catch (err) { this.showToast(err.message, 'error'); }
        });
        container.querySelector('#csy-grp-add')?.addEventListener('click', async () => {
            const name = container.querySelector('#csy-grp-name').value.trim() || '手机小群';
            const members = Array.from(container.querySelectorAll('.csy-grp-member-chk:checked')).map(el => el.value);
            if (members.length < 2) return this.showToast('至少勾选 2 位联系人建群', 'info');
            try {
                await this.controller.addContact({ name, kind: 'group', members, source: 'manual' });
                this.currentApp = 'chat';
                this.render();
                this.showToast(`已创建小群「${name}」`, 'success');
            } catch (err) { this.showToast(err.message, 'error'); }
        });
    }

    renderChat(container, st) {
        const bubbleColor = /^#[0-9a-f]{6}$/i.test(st.charExtra.bubbleColor) ? st.charExtra.bubbleColor : '#6366f1';
        const coverageWarn = st.settings.behavior?.showOfflineCoverageWarning
            && st.baibai?.available && st.baibai?.chatMatched && !st.baibai.coverage.complete;
        const isPhoneGroup = st.activeContact?.kind === 'group';
        const phoneGroupMembers = isPhoneGroup
            ? st.activeContact.members.map(mid => st.contacts.find(c => c.id === mid && c.kind === 'contact')).filter(Boolean)
            : [];
        const isNativeGroup = !st.activeContact && st.charState.isGroup;
        const showGroupSpeaker = isPhoneGroup || isNativeGroup;

        container.innerHTML = `
            <div class="csy-chat-wrap">
                <div class="csy-app-header">
                    <button type="button" class="csy-back-btn" data-back="home">‹</button>
                    <div class="csy-header-title">${esc(st.displayName || st.charState.name)}</div>
                    <div class="csy-header-actions">
                        <button type="button" class="csy-icon-btn" id="csy-btn-contacts" title="切换/添加联系人">${ICONS.contacts}</button>
                        <button type="button" class="csy-icon-btn" id="csy-btn-archive" title="归档线上记忆">${ICONS.archive}</button>
                        <button type="button" class="csy-icon-btn csy-bolt-btn" id="csy-btn-reply" title="触发角色回复" ${st.busy ? 'disabled' : ''}>${ICONS.reply}</button>
                    </div>
                </div>
                ${isPhoneGroup ? `<label class="csy-speaker">下一位发言 <select id="csy-speaker">${phoneGroupMembers.map(m => `<option value="${esc(m.id)}" ${this.speaker === m.id ? 'selected' : ''}>${esc(m.alias || m.name)}</option>`).join('')}</select></label>` : ''}
                ${isNativeGroup ? `<label class="csy-speaker">下一位发言 <select id="csy-speaker">${st.charState.groupMembers.filter(m => !m.disabled).map(m => `<option value="${esc(m.avatar)}" ${this.speaker === m.avatar ? 'selected' : ''}>${esc(m.name)}</option>`).join('')}</select></label>` : ''}
                <div class="csy-chat-list" id="csy-chat-list">
                    ${st.messages.map(m => {
                        const isUser = m.role === 'user';
                        const avatarSrc = isUser
                            ? (st.userPersona?.avatarUrl || '')
                            : (st.activeContact?.avatarUrl || st.charState.avatarUrl || '');
                        const avatarLetter = (isUser ? (st.userPersona?.name || '我') : (m.meta?.speakerName || st.displayName || st.charState.name)).slice(0, 1);

                        return `
                        <div class="csy-msg-row ${isUser ? 'is-user' : 'is-char'}" data-msgid="${esc(m.id)}">
                            <div class="csy-msg-avatar">
                                ${avatarSrc ? `<img src="${esc(avatarSrc)}" alt="">` : `<span>${esc(avatarLetter)}</span>`}
                            </div>
                            <div class="csy-msg-content-col">
                                ${showGroupSpeaker && !isUser ? `<span class="csy-msg-sender-name">${esc(m.meta?.speakerName || st.displayName || st.charState.name)}</span>` : ''}
                                <div class="csy-bubble" ${isUser ? (bubbleColor ? `style="background:${esc(bubbleColor)}"` : '') : ''}>
                                    ${m.type === 'transfer' ? `<div class="csy-tag-badge">转账</div>` : ''}
                                    ${m.type === 'poke' ? `<div class="csy-tag-badge">拍了拍</div>` : ''}
                                    <div class="csy-bubble-text">${esc(m.content).replace(/\n/g, '<br>')}</div>
                                    <div class="csy-bubble-foot">
                                        <span>${fmtTime(m.createdAt)}</span>
                                        ${!isUser && st.settings.ttsApi.enabled ? `<button type="button" data-speak="${esc(m.id)}" aria-label="朗读角色消息" ${st.busy ? 'disabled' : ''}>${ICONS.speaker}</button>` : ''}
                                        <button type="button" class="csy-msg-del" data-del-msg="${esc(m.id)}" title="删除">×</button>
                                    </div>
                                </div>
                                ${m.innerVoice ? `<details class="csy-inner-voice"><summary>心声</summary><div>${esc(m.innerVoice)}</div></details>` : ''}
                            </div>
                        </div>
                    `;}).join('')}
                    ${st.busy ? `<div class="csy-busy-pill">${esc(st.busyLabel || '处理中...')}</div>` : ''}
                </div>
                <div class="csy-chat-inputbar">
                    <button type="button" class="csy-mini-btn" id="csy-btn-poke" title="拍一拍">${ICONS.poke}</button>
                    <button type="button" class="csy-mini-btn" id="csy-btn-transfer" title="转账">${ICONS.transfer}</button>
                    <textarea id="csy-chat-input" rows="1" placeholder="输入消息..."></textarea>
                    <button type="button" class="csy-send-btn" id="csy-btn-send">发送</button>
                </div>
            </div>
        `;

        const list = container.querySelector('#csy-chat-list');
        if (list) list.scrollTop = list.scrollHeight;

        container.querySelector('[data-back]')?.addEventListener('click', () => {
            this.currentApp = 'home';
            this.render();
        });
        container.querySelector('#csy-btn-contacts')?.addEventListener('click', () => {
            this.currentApp = 'contacts';
            this.render();
        });

        const input = container.querySelector('#csy-chat-input');
        const speaker = () => container.querySelector('#csy-speaker')?.value || '';
        container.querySelector('#csy-speaker')?.addEventListener('change', () => { this.speaker = speaker(); });
        container.querySelectorAll('[data-speak]').forEach(btn => btn.addEventListener('click', async () => {
            try {
                this.stopSpeech(); const blob = await this.controller.speakMessage(btn.dataset.speak);
                if (!this.isOpen || this.currentApp !== 'chat') return;
                this.controller.assertScope(st.scopeKey);
                this.audioUrl = URL.createObjectURL(blob); this.audio = new Audio(this.audioUrl);
                this.audio.addEventListener('ended', () => this.stopSpeech(), { once: true }); await this.audio.play();
            } catch (e) { this.stopSpeech(); this.showToast(e.message, 'error'); }
        }));
        const doSend = async () => {
            const val = input.value.trim();
            if (!val) return;
            input.value = '';
            try {
                await this.controller.sendUserMessage(val, { speaker: speaker(), scopeKey: st.scopeKey });
            } catch (err) {
                this.showToast(err.message, 'error');
            }
        };

        container.querySelector('#csy-btn-send').addEventListener('click', doSend);
        input.addEventListener('keydown', e => {
            if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.keyCode !== 229) {
                e.preventDefault();
                doSend();
            }
        });

        container.querySelector('#csy-btn-reply').addEventListener('click', async () => {
            try {
                await this.controller.triggerCharReply(speaker(), st.scopeKey);
            } catch (err) {
                this.showToast(err.message, 'error');
            }
        });

        container.querySelector('#csy-btn-archive').addEventListener('click', async () => {
            try {
                await this.controller.archiveOnlineMemory(20);
                this.showToast('已归档到「线上记忆库」', 'success');
            } catch (err) {
                this.showToast(err.message, 'error');
            }
        });

        container.querySelector('#csy-btn-poke').addEventListener('click', async () => {
            try { await this.controller.sendUserMessage(`拍了拍 ${st.charState.name}`, { type: 'poke', speaker: speaker(), scopeKey: st.scopeKey }); } catch(e) { this.showToast(e.message, 'error'); }
        });

        container.querySelector('#csy-btn-transfer').addEventListener('click', async () => {
            const amt = prompt('输入模拟转账金额与备注（如：52.0 请你喝奶茶）', '52.0 请你喝奶茶');
            if (amt && amt.trim()) {
                try { await this.controller.sendUserMessage(amt.trim(), { type: 'transfer', speaker: speaker(), scopeKey: st.scopeKey }); } catch(e) { this.showToast(e.message, 'error'); }
            }
        });

        container.querySelectorAll('[data-del-msg]').forEach(btn => {
            btn.addEventListener('click', async () => {
                await db.deleteMessage(btn.dataset.delMsg);
                await this.controller.refreshAll();
            });
        });
    }

    renderMemory(container, st) {
        const bbs = st.baibai;
        container.innerHTML = `
            <div class="csy-page">
                <div class="csy-app-header">
                    <button type="button" class="csy-back-btn" data-back="home">‹</button>
                    <div class="csy-header-title">记忆中心</div>
                    <button type="button" class="csy-text-btn" id="csy-mem-archive" ${st.busy ? 'disabled' : ''}>归档线上</button>
                </div>
                <div class="csy-tabs">
                    <button type="button" class="${this.memoryTab === 'online' ? 'active' : ''}" data-mtab="online">📱 线上记忆 (${st.onlineMemories.length})</button>
                    <button type="button" class="${this.memoryTab === 'baibai' ? 'active' : ''}" data-mtab="baibai">📚 柏宝书线下 (只读)</button>
                </div>
                <div class="csy-scroll">
                    ${this.memoryTab === 'online' ? `
                        <div class="csy-card">
                            <div class="csy-hint">此处仅记录小手机内的线上互动，不会混入酒馆线下剧情。</div>
                            <div class="csy-form-row">
                                <input id="csy-mem-title" placeholder="手动记一条线上记忆标题...">
                                <textarea id="csy-mem-content" rows="2" placeholder="内容..."></textarea>
                                <button type="button" class="csy-primary-btn" id="csy-mem-add">添加线上记忆</button>
                            </div>
                        </div>
                        ${st.onlineMemories.length === 0 ? `<div class="csy-empty">暂无线上记忆</div>` : ''}
                        ${st.onlineMemories.map(m => `
                            <div class="csy-card">
                                <div class="csy-card-head">
                                    <b>${esc(m.title)}</b>
                                    <span class="csy-chip">${esc(m.date)} · ${esc(m.mood)}</span>
                                </div>
                                <div class="csy-card-text">${esc(m.content)}</div>
                                <div class="csy-card-foot">
                                    <span>${m.embedding ? '🔹 已向量化' : '📄 文本记忆'}</span>
                                    <button type="button" class="csy-danger-link" data-del-mem="${esc(m.id)}">删除</button>
                                </div>
                            </div>
                        `).join('')}
                    ` : `
                        <div class="csy-card">
                            <div class="csy-card-head">
                                <b>柏宝书只读对接状态</b>
                                <span class="csy-chip">${bbs?.available ? (bbs.chatMatched ? '已连接' : '会话不匹配') : '未检测到'}</span>
                            </div>
                            ${!bbs?.available ? `<div class="csy-hint">${st.settings.sync?.offlineSource === 'st_native' ? '当前已选择「酒馆原生上下文（含 Regex）」，不读取柏宝书。' : `未检测到 <code>globalThis.STBaiBaiBook</code>（柏宝书未开启），已自动改为发送当前酒馆可见楼层（当前 ${st.recentStFloors.length} 楼，已过滤隐藏楼层与 Regex 裁剪内容）。`}</div>` : ''}
                            ${bbs?.available && bbs.chatMatched ? `
                                <div class="csy-kv"><span>版本 / 修订</span><b>API v${esc(bbs.apiVersion)} · rev ${esc(bbs.revision ?? '-')}</b></div>
                                <div class="csy-kv"><span>覆盖完整性</span><b>${bbs.coverage.complete ? '✅ 完整' : `⚠️ ${esc(coverageMessage(bbs))}`}</b></div>
                                <div class="csy-kv"><span>历史摘要节点</span><b>${bbs.historyNodesCount} 个</b></div>
                                <pre class="csy-pre">${esc(bbs.formattedContext || '（柏宝书当前暂无已整理内容）')}</pre>
                            ` : ''}
                        </div>
                    `}
                </div>
            </div>
        `;

        container.querySelector('[data-back]')?.addEventListener('click', () => { this.currentApp = 'home'; this.render(); });
        container.querySelectorAll('[data-mtab]').forEach(btn => {
            btn.addEventListener('click', () => { this.memoryTab = btn.dataset.mtab; this.render(); });
        });
        container.querySelector('#csy-mem-archive')?.addEventListener('click', async () => {
            try {
                await this.controller.archiveOnlineMemory(20);
                this.showToast('线上记忆归档完成', 'success');
            } catch (err) {
                this.showToast(err.message, 'error');
            }
        });
        container.querySelector('#csy-mem-add')?.addEventListener('click', async () => {
            const title = container.querySelector('#csy-mem-title').value.trim();
            const content = container.querySelector('#csy-mem-content').value.trim();
            if (!content) return this.showToast('请填写记忆内容', 'error');
            await db.addOnlineMemory(this.controller.assertScope(st.scopeKey), { title: title || '手动线上记忆', content });
            await this.controller.refreshAll();
            this.showToast('已保存线上记忆', 'success');
        });
        container.querySelectorAll('[data-del-mem]').forEach(btn => {
            btn.addEventListener('click', async () => {
                await db.deleteOnlineMemory(btn.dataset.delMem);
                await this.controller.refreshAll();
            });
        });
    }

    renderMoments(container, st) {
        const coverImg = '/images/flower-splash-bg.jpg';
        const nickname = esc(st.userPersona?.name || '我');
        const userAvatar = st.userPersona?.avatarUrl || '';

        container.innerHTML = `
            <div class="csy-page csy-moments-page">
                <div class="csy-app-header csy-moments-header">
                    <button type="button" class="csy-back-btn" data-back="home">‹</button>
                    <div class="csy-header-title">朋友圈</div>
                    <button type="button" class="csy-camera-btn" id="csy-mom-gen" title="发布新动态" ${st.busy ? 'disabled' : ''}>${ICONS.camera}</button>
                </div>
                <div class="csy-scroll csy-moments-scroll">
                    <!-- Moments WeChat Header Cover -->
                    <div class="csy-moments-cover">
                        <div class="csy-moments-cover-bg"></div>
                        <div class="csy-moments-profile">
                            <span class="csy-moments-name">${nickname}</span>
                            <div class="csy-moments-avatar">
                                ${userAvatar ? `<img src="${esc(userAvatar)}" alt="">` : `<span>${nickname.slice(0, 1)}</span>`}
                            </div>
                        </div>
                    </div>

                    ${st.busy ? `<div class="csy-busy-pill" style="margin:20px auto 0">${esc(st.busyLabel)}</div>` : ''}
                    <div class="csy-moments-feed">
                        ${st.moments.length === 0 ? `<div class="csy-empty">暂无动态</div>` : ''}
                        ${st.moments.map(m => {
                            const authorAvatar = (m.authorName === st.charState.name ? st.charState.avatarUrl : '') || '';
                            const authorLetter = (m.authorName || '友').slice(0, 1);
                            return `
                            <div class="csy-moment-item">
                                <div class="csy-moment-avatar">
                                    ${authorAvatar ? `<img src="${esc(authorAvatar)}" alt="">` : `<span>${esc(authorLetter)}</span>`}
                                </div>
                                <div class="csy-moment-main">
                                    <div class="csy-moment-author">${esc(m.authorName || st.charState.name)}</div>
                                    <div class="csy-moment-text">${esc(m.content)}</div>
                                    ${m.location ? `<div class="csy-moment-location">📍 ${esc(m.location)}</div>` : ''}
                                    <div class="csy-moment-foot">
                                        <span class="csy-moment-time">${fmtTime(m.createdAt)} ${m.mood ? `· ${esc(m.mood)}` : ''}</span>
                                        <div class="csy-moment-actions">
                                            <button type="button" class="csy-moment-pop-btn" data-like-mom="${esc(m.id)}">${m.liked ? '❤️ 已赞' : '🤍 赞'}</button>
                                            <button type="button" class="csy-danger-link" data-del-mom="${esc(m.id)}">删除</button>
                                        </div>
                                    </div>
                                    <div class="csy-moment-bubble-box">
                                        ${(m.comments || []).length > 0 ? `
                                            <div class="csy-moment-comments">
                                                ${(m.comments || []).map(c => `
                                                    <div class="csy-comment-row">
                                                        <span class="csy-comment-author">${esc(c.author)}:</span>
                                                        <span class="csy-comment-text">${esc(c.text)}</span>
                                                    </div>
                                                `).join('')}
                                            </div>
                                        ` : ''}
                                        <div class="csy-comment-input-bar">
                                            <input data-comment-input="${esc(m.id)}" placeholder="评论...">
                                            <button type="button" data-comment-send="${esc(m.id)}">发送</button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        `;}).join('')}
                    </div>
                </div>
            </div>
        `;

        container.querySelector('[data-back]')?.addEventListener('click', () => { this.currentApp = 'home'; this.render(); });
        container.querySelector('#csy-mom-gen')?.addEventListener('click', async () => {
            try { await this.controller.generateMoment(); } catch (err) { this.showToast(err.message, 'error'); }
        });
        container.querySelectorAll('[data-like-mom]').forEach(btn => {
            btn.addEventListener('click', async () => {
                const mom = st.moments.find(x => x.id === btn.dataset.likeMom);
                if (!mom) return;
                mom.liked = !mom.liked;
                await db.saveMoment(this.controller.assertScope(st.scopeKey), mom);
                await this.controller.refreshAll();
            });
        });
        container.querySelectorAll('[data-del-mom]').forEach(btn => {
            btn.addEventListener('click', async () => {
                await db.deleteMoment(btn.dataset.delMom);
                await this.controller.refreshAll();
            });
        });
        container.querySelectorAll('[data-comment-send]').forEach(btn => {
            btn.addEventListener('click', async () => {
                const id = btn.dataset.commentSend;
                const inp = container.querySelector(`[data-comment-input="${id}"]`);
                const val = inp?.value?.trim();
                if (!val) return;
                inp.value = '';
                try { await this.controller.commentOnMoment(id, val); } catch (err) { this.showToast(err.message, 'error'); }
            });
        });
    }

    renderNewspaper(container, st) {
        const items = st.newspapers.filter(x => x.kind === this.newsTab);
        container.innerHTML = `
            <div class="csy-page">
                <div class="csy-app-header">
                    <button type="button" class="csy-back-btn" data-back="home">‹</button>
                    <div class="csy-header-title">小报 / 清醒梦</div>
                    <button type="button" class="csy-text-btn" id="csy-news-gen" ${st.busy ? 'disabled' : ''}>✨ 生成</button>
                </div>
                <div class="csy-tabs">
                    <button type="button" class="${this.newsTab === 'newspaper' ? 'active' : ''}" data-ntab="newspaper">📰 昨日小报</button>
                    <button type="button" class="${this.newsTab === 'dream' ? 'active' : ''}" data-ntab="dream">🌙 清醒梦</button>
                </div>
                <div class="csy-scroll">
                    ${st.busy ? `<div class="csy-busy-pill">${esc(st.busyLabel)}</div>` : ''}
                    ${items.length === 0 ? `<div class="csy-empty">暂无内容</div>` : ''}
                    ${items.map(it => `
                        <div class="csy-card">
                            <div class="csy-card-head">
                                <b>${esc(it.title)}</b>
                                <span class="csy-chip">${esc(it.date)}</span>
                            </div>
                            <div class="csy-card-text">${esc(it.content).replace(/\n/g, '<br>')}</div>
                            <div class="csy-card-foot">
                                <span></span>
                                <button type="button" class="csy-danger-link" data-del-news="${esc(it.id)}">删除</button>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
        container.querySelector('[data-back]')?.addEventListener('click', () => { this.currentApp = 'home'; this.render(); });
        container.querySelectorAll('[data-ntab]').forEach(btn => {
            btn.addEventListener('click', () => { this.newsTab = btn.dataset.ntab; this.render(); });
        });
        container.querySelector('#csy-news-gen')?.addEventListener('click', async () => {
            try { await this.controller.generateNewspaperOrDream(this.newsTab); } catch (err) { this.showToast(err.message, 'error'); }
        });
        container.querySelectorAll('[data-del-news]').forEach(btn => {
            btn.addEventListener('click', async () => {
                await db.deleteNewspaper(btn.dataset.delNews);
                await this.controller.refreshAll();
            });
        });
    }

    renderCheckPhone(container, st) {
        const latest = st.phoneChecks[0] || null;
        container.innerHTML = `
            <div class="csy-page">
                <div class="csy-app-header">
                    <button type="button" class="csy-back-btn" data-back="home">‹</button>
                    <div class="csy-header-title">查手机</div>
                    <button type="button" class="csy-text-btn" id="csy-chk-gen" ${st.busy ? 'disabled' : ''}>🔍 偷看一眼</button>
                </div>
                <div class="csy-scroll">
                    ${st.busy ? `<div class="csy-busy-pill">${esc(st.busyLabel)}</div>` : ''}
                    ${!latest ? `<div class="csy-empty">暂无记录</div>` : `
                        <div class="csy-card">
                            <div class="csy-section-title">📝 备忘录</div>
                            <ul class="csy-list">${(latest.notes || []).map(x => `<li>${esc(x)}</li>`).join('') || '<li>（空）</li>'}</ul>
                        </div>
                        <div class="csy-card">
                            <div class="csy-section-title">🔎 最近搜索</div>
                            <ul class="csy-list">${(latest.searches || []).map(x => `<li>${esc(x)}</li>`).join('') || '<li>（空）</li>'}</ul>
                        </div>
                        <div class="csy-card">
                            <div class="csy-section-title">✉️ 没发出去的草稿</div>
                            <ul class="csy-list">${(latest.drafts || []).map(x => `<li>${esc(x)}</li>`).join('') || '<li>（空）</li>'}</ul>
                        </div>
                        ${latest.music ? `<div class="csy-card"><div class="csy-section-title">🎵 正在循环</div><div>${esc(latest.music)}</div></div>` : ''}
                        ${latest.summary ? `<div class="csy-card"><div class="csy-hint">${esc(latest.summary)}</div></div>` : ''}
                    `}
                </div>
            </div>
        `;
        container.querySelector('[data-back]')?.addEventListener('click', () => { this.currentApp = 'home'; this.render(); });
        container.querySelector('#csy-chk-gen')?.addEventListener('click', async () => {
            try { await this.controller.generatePhoneCheck(); } catch (err) { this.showToast(err.message, 'error'); }
        });
    }

    renderDiary(container, st) {
        container.innerHTML = `
            <div class="csy-page">
                <div class="csy-app-header">
                    <button type="button" class="csy-back-btn" data-back="home">‹</button>
                    <div class="csy-header-title">交换日记</div>
                    <span></span>
                </div>
                <div class="csy-scroll">
                    <div class="csy-card">
                        <textarea id="csy-diary-input" rows="3" placeholder="写下今天想和 TA 分享的话..."></textarea>
                        <button type="button" class="csy-primary-btn" id="csy-diary-send" ${st.busy ? 'disabled' : ''}>寄出这一页</button>
                    </div>
                    ${st.busy ? `<div class="csy-busy-pill">${esc(st.busyLabel)}</div>` : ''}
                    ${st.diaries.map(d => `
                        <div class="csy-card">
                            <div class="csy-card-head"><b>📅 ${esc(d.date)}</b><button type="button" class="csy-danger-link" data-del-dia="${esc(d.id)}">删除</button></div>
                            <div class="csy-diary-user"><b>我：</b>${esc(d.userEntry)}</div>
                            <div class="csy-diary-char"><b>${esc(st.charState.name)}：</b>${esc(d.charReply)}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
        container.querySelector('[data-back]')?.addEventListener('click', () => { this.currentApp = 'home'; this.render(); });
        container.querySelector('#csy-diary-send')?.addEventListener('click', async () => {
            const val = container.querySelector('#csy-diary-input').value.trim();
            if (!val) return this.showToast('请先写点内容', 'error');
            try {
                await this.controller.submitDiary(val); this.dirty = false; this.render();
                this.showToast('TA 已经给你写回信啦', 'success');
            } catch (err) {
                this.showToast(err.message, 'error');
            }
        });
        container.querySelectorAll('[data-del-dia]').forEach(btn => {
            btn.addEventListener('click', async () => {
                await db.deleteDiary(btn.dataset.delDia);
                await this.controller.refreshAll();
            });
        });
    }

    renderSyncInspector(container, st) {
        container.innerHTML = `
            <div class="csy-page">
                <div class="csy-app-header">
                    <button type="button" class="csy-back-btn" data-back="home">‹</button>
                    <div class="csy-header-title">神经链接 · 宿主同步</div>
                    <button type="button" class="csy-text-btn" id="csy-sync-save">保存扩展</button>
                </div>
                <div class="csy-scroll">
                    <div class="csy-card">
                        <div class="csy-section-title">🎭 酒馆角色卡（自动只读同步）</div>
                        <div class="csy-kv"><span>名称</span><b>${esc(st.charState.name)}</b></div>
                        <div class="csy-kv"><span>唯一标识</span><b>${esc(st.charState.charKey)}</b></div>
                        <details class="csy-details"><summary>查看同步的人设与背景</summary>
                            <pre class="csy-pre">${esc(st.charState.description || '（无）')}\n\n${esc(st.charState.personality || '')}</pre>
                        </details>
                    </div>
                    <div class="csy-card">
                        <div class="csy-section-title">🪪 酒馆 User Persona（自动只读同步）</div>
                        <div class="csy-kv"><span>当前称呼</span><b>${esc(st.userPersona.name)}</b></div>
                        <div class="csy-hint">${esc(st.userPersona.personaDescription || '（酒馆 Persona 未填写描述）')}</div>
                    </div>
                    <div class="csy-card">
                        <div class="csy-section-title">📚 酒馆世界书（直读，无需重复维护）</div>
                        <div class="csy-hint">已识别绑定世界书：${st.worldInfo.bookNames.length ? esc(st.worldInfo.bookNames.join('、')) : '无'}（命中 ${st.worldInfo.entries.length} 条）</div>
                    </div>
                    <div class="csy-card">
                        <div class="csy-section-title">✨ 小手机专属扩展字段（按角色独立保存）</div>
                        <label class="csy-label">角色生活底稿（作息、常去地点、日常习惯）</label>
                        <textarea id="csy-extra-life" rows="3" placeholder="例：习惯早上八点泡黑咖啡...">${esc(st.charExtra.lifeProfile)}</textarea>
                        <label class="csy-label">仅手机线上生效的补充设定</label>
                        <textarea id="csy-extra-lore" rows="3" placeholder="例：发微信喜欢分多条短句、偶尔发表情包...">${esc(st.charExtra.onlineExtraLore)}</textarea>
                        <label class="csy-label">用户气泡配色</label>
                        <input id="csy-extra-color" type="color" value="${esc(st.charExtra.bubbleColor || '#6366f1')}">
                        <label class="csy-label" for="csy-extra-voice">角色专属声线（留空使用语音设置）</label>
                        <input id="csy-extra-voice" value="${esc(st.charExtra.voiceId)}" placeholder="例如 alloy">
                    </div>
                </div>
            </div>
        `;
        container.querySelector('[data-back]')?.addEventListener('click', () => { this.currentApp = 'home'; this.render(); });
        container.querySelector('#csy-sync-save')?.addEventListener('click', async () => {
            this.controller.assertScope(st.scopeKey); this.dirty = false;
            const patch = {
                voiceId: container.querySelector('#csy-extra-voice').value.trim(),
                lifeProfile: container.querySelector('#csy-extra-life').value,
                onlineExtraLore: container.querySelector('#csy-extra-lore').value,
                bubbleColor: container.querySelector('#csy-extra-color').value,
            };
            if (st.activeContact) await this.controller.updateContact(st.activeContact.id, patch);
            else await db.saveCharExtra(st.charState.charKey, patch);
            await this.controller.refreshAll();
            this.showToast('角色小手机扩展已保存', 'success');
        });
    }

    renderSettings(container, st) {
        const s = st.settings;
        const userName = esc(st.userPersona?.name || '我');
        const userAvatar = st.userPersona?.avatarUrl || '';

        container.innerHTML = `
            <div class="csy-page csy-me-page">
                <div class="csy-app-header">
                    <button type="button" class="csy-back-btn" data-back="home">‹</button>
                    <div class="csy-header-title">我与设置</div>
                    <button type="button" class="csy-text-btn" id="csy-set-save">保存</button>
                </div>
                <div class="csy-scroll csy-me-scroll">
                    <!-- User Profile Card (iOS / WeChat Style) -->
                    <div class="csy-me-card">
                        <div class="csy-me-avatar">
                            ${userAvatar ? `<img src="${esc(userAvatar)}" alt="">` : `<span>${userName.slice(0, 1)}</span>`}
                        </div>
                        <div class="csy-me-info">
                            <div class="csy-me-name">${userName}</div>
                            <div class="csy-me-sub">当前酒馆 Persona · ID: ${esc(st.userPersona?.personaKey || '默认')}</div>
                        </div>
                    </div>

                    <div class="csy-settings-group">
                        <div class="csy-group-title">独立模型引擎（不走酒馆内置）</div>
                        <div class="csy-card">
                            <div class="csy-section-title">🔌 主 API（线上聊天与交换日记）</div>
                            <label class="csy-label">Base URL（OpenAI 兼容地址）</label>
                            <input id="s-main-url" value="${esc(s.mainApi.baseUrl)}" placeholder="https://api.openai.com/v1">
                            <label class="csy-label">API Key</label>
                            <input id="s-main-key" type="password" autocomplete="off" aria-label="主 API Key">
                            <label class="csy-label">模型名称</label>
                            <input id="s-main-model" value="${esc(s.mainApi.model)}" placeholder="gpt-4o-mini / claude-3-5-sonnet...">
                            <div class="csy-row-2">
                                <div><label class="csy-label">Temperature</label><input id="s-main-temp" type="number" step="0.05" value="${esc(s.mainApi.temperature)}"></div>
                                <div><label class="csy-label">Max Tokens</label><input id="s-main-max" type="number" step="128" value="${esc(s.mainApi.maxTokens)}"></div>
                            </div>
                            <div class="csy-btn-row">
                                <button type="button" class="csy-mini-btn" id="btn-test-main">测试主 API</button>
                                <button type="button" class="csy-mini-btn" id="btn-models-main">拉取模型</button>
                            </div>
                        </div>

                        <div class="csy-card">
                            <div class="csy-section-title">⚡ 副 API（心声 / 记忆归档 / 朋友圈 / 小报 / 查手机）</div>
                            <label class="csy-label">Base URL</label>
                            <input id="s-sub-url" value="${esc(s.subApi.baseUrl)}" placeholder="留空则按下方开关决定是否回退主 API">
                            <label class="csy-label">API Key</label>
                            <input id="s-sub-key" type="password" autocomplete="off" aria-label="副 API Key">
                            <label class="csy-label">模型名称</label>
                            <input id="s-sub-model" value="${esc(s.subApi.model)}" placeholder="轻量快速模型名">
                            <div class="csy-row-2">
                                <label>Temperature<input id="s-sub-temp" type="number" min="0" max="2" step="0.05" value="${esc(s.subApi.temperature)}"></label>
                                <label>Max tokens<input id="s-sub-max" type="number" min="1" value="${esc(s.subApi.maxTokens)}"></label>
                            </div>
                            <label class="csy-check"><input id="s-sub-fallback" type="checkbox" ${s.subApi.fallbackToMain !== false ? 'checked' : ''}> 副 API 未填时允许回退到主 API</label>
                            <div class="csy-btn-row">
                                <button type="button" class="csy-mini-btn" id="btn-test-sub">测试副 API</button>
                                <button type="button" class="csy-mini-btn" id="btn-models-sub">拉取模型</button>
                            </div>
                        </div>

                        <div class="csy-card">
                            <div class="csy-section-title">🧬 Embedding 向量与 🔊 语音合成</div>
                            <label class="csy-check"><input id="s-emb-en" type="checkbox" ${s.embeddingApi.enabled ? 'checked' : ''}> 启用线上记忆向量化</label>
                            <input id="s-emb-url" value="${esc(s.embeddingApi.baseUrl)}" placeholder="Embedding Base URL">
                            <input id="s-emb-key" type="password" autocomplete="off" placeholder="Embedding API Key" style="margin-top:6px">
                            <input id="s-emb-model" value="${esc(s.embeddingApi.model)}" placeholder="text-embedding-3-small" style="margin-top:6px">

                            <div style="margin-top:14px;border-top:1px dashed #e2e8f0;padding-top:10px">
                                <label class="csy-check"><input id="s-tts-en" type="checkbox" ${s.ttsApi.enabled ? 'checked' : ''}> 启用语音朗读 (TTS)</label>
                                <input id="s-tts-url" value="${esc(s.ttsApi.baseUrl)}" placeholder="TTS Base URL">
                                <input id="s-tts-key" type="password" autocomplete="off" placeholder="TTS Key" style="margin-top:6px">
                                <div class="csy-row-2" style="margin-top:6px">
                                    <input id="s-tts-model" value="${esc(s.ttsApi.model)}" placeholder="tts-1">
                                    <input id="s-tts-voice" value="${esc(s.ttsApi.voice)}" placeholder="alloy">
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="csy-settings-group">
                        <div class="csy-group-title">同步与交互偏好</div>
                        <div class="csy-card">
                            <label class="csy-label" for="s-sync-source">线下剧情来源</label>
                            <select id="s-sync-source">
                                <option value="baibai" ${(s.sync.offlineSource || 'baibai') === 'baibai' ? 'selected' : ''}>柏宝书（未开启时自动改发酒馆当前楼层）</option>
                                <option value="st_native" ${s.sync.offlineSource === 'st_native' ? 'selected' : ''}>酒馆原生上下文（可见楼层 + Regex）</option>
                            </select>
                            <label class="csy-check"><input id="s-sync-wi" type="checkbox" ${s.sync.includeStWorldInfo ? 'checked' : ''}> 自动读取酒馆世界书</label>
                            <label class="csy-check"><input id="s-sync-bbs" type="checkbox" ${s.sync.includeBaiBaiBook ? 'checked' : ''}> 启用柏宝书线下记忆</label>
                            <label class="csy-check"><input id="s-sync-floors" type="checkbox" ${s.sync.includeStRecentFloors ? 'checked' : ''}> 附带酒馆当前可见楼层</label>
                            <label class="csy-check"><input id="s-sync-regex" type="checkbox" ${s.sync.applyStRegex !== false ? 'checked' : ''}> 套用酒馆 Regex 过滤</label>
                            <label class="csy-check"><input id="s-beh-auto" type="checkbox" ${s.behavior.autoReplyOnSend ? 'checked' : ''}> 发送消息后自动触发回复</label>
                            <label class="csy-check"><input id="s-beh-iv" type="checkbox" ${s.behavior.enableInnerVoice ? 'checked' : ''}> 回复后用副 API 生成心声</label>
                            <div class="csy-row-2">
                                <div><label class="csy-label">酒馆楼层数</label><input id="s-sync-floor-cnt" type="number" min="0" max="30" value="${esc(s.sync.stRecentFloorsCount)}"></div>
                                <div><label class="csy-label">线上上下文条数</label><input id="s-sync-ctx-cnt" type="number" min="4" max="100" value="${esc(s.sync.onlineContextCount)}"></div>
                            </div>
                        </div>
                    </div>

                    <div class="csy-settings-group">
                        <div class="csy-group-title">数据管理</div>
                        <div class="csy-card">
                            <div class="csy-btn-row">
                                <button type="button" class="csy-mini-btn" id="btn-export-json">导出备份 (脱敏)</button>
                                <button type="button" class="csy-mini-btn" id="btn-import-json">导入备份</button>
                                <button type="button" class="csy-danger-link" id="btn-clear-char" ${!st.scopeKey || st.busy ? 'disabled' : ''}>清空当前对话数据</button>
                            </div>
                            <input type="file" id="csy-import-file" accept=".json" class="csy-st-hidden">
                        </div>
                    </div>
                </div>
            </div>
        `;

        for (const [id, cfg] of [['main',s.mainApi],['sub',s.subApi],['emb',s.embeddingApi],['tts',s.ttsApi]]) container.querySelector(`#s-${id}-key`).value = cfg.apiKey || '';
        const num = (id, fallback, min, max, integer = true) => {
            const raw = container.querySelector(id).value.trim(), n = raw === '' ? NaN : Number(raw);
            return Number.isFinite(n) ? Math.max(min, Math.min(max, integer ? Math.trunc(n) : n)) : fallback;
        };
        const readForm = () => ({
            mainApi: {
                baseUrl: container.querySelector('#s-main-url').value.trim(),
                apiKey: container.querySelector('#s-main-key').value.trim(),
                model: container.querySelector('#s-main-model').value.trim(),
                temperature: num('#s-main-temp', 0.85, 0, 2, false),
                maxTokens: num('#s-main-max', 2048, 1, 128000),
            },
            subApi: {
                baseUrl: container.querySelector('#s-sub-url').value.trim(),
                apiKey: container.querySelector('#s-sub-key').value.trim(),
                model: container.querySelector('#s-sub-model').value.trim(),
                temperature: num('#s-sub-temp', 0.7, 0, 2, false), maxTokens: num('#s-sub-max', 1536, 1, 128000),
                fallbackToMain: container.querySelector('#s-sub-fallback').checked,
            },
            embeddingApi: {
                enabled: container.querySelector('#s-emb-en').checked,
                baseUrl: container.querySelector('#s-emb-url').value.trim(),
                apiKey: container.querySelector('#s-emb-key').value.trim(),
                model: container.querySelector('#s-emb-model').value.trim() || 'text-embedding-3-small',
            },
            ttsApi: {
                enabled: container.querySelector('#s-tts-en').checked, baseUrl: container.querySelector('#s-tts-url').value.trim(),
                apiKey: container.querySelector('#s-tts-key').value.trim(), model: container.querySelector('#s-tts-model').value.trim() || 'tts-1', voice: container.querySelector('#s-tts-voice').value.trim(),
            },
            sync: {
                offlineSource: container.querySelector('#s-sync-source').value === 'st_native' ? 'st_native' : 'baibai',
                includeStWorldInfo: container.querySelector('#s-sync-wi').checked,
                includeBaiBaiBook: container.querySelector('#s-sync-bbs').checked,
                includeStRecentFloors: container.querySelector('#s-sync-floors').checked,
                applyStRegex: container.querySelector('#s-sync-regex').checked,
                stRecentFloorsCount: num('#s-sync-floor-cnt', 6, 0, 30),
                onlineContextCount: num('#s-sync-ctx-cnt', 30, 4, 100),
            },
            behavior: {
                autoReplyOnSend: container.querySelector('#s-beh-auto').checked,
                enableInnerVoice: container.querySelector('#s-beh-iv').checked,
            },
        });

        container.querySelector('[data-back]')?.addEventListener('click', () => { this.currentApp = 'home'; this.render(); });

        container.querySelector('#csy-set-save')?.addEventListener('click', async () => {
            try { await db.saveSettings(readForm()); } catch(e) { return this.showToast(e.message, 'error'); }
            this.dirty = false;
            await this.controller.refreshAll();
            this.showToast('设置已保存', 'success');
        });

        const wireTest = (btnId, key) => {
            container.querySelector(btnId)?.addEventListener('click', async () => {
                try {
                    const cfg = resolveApiConfig(readForm(), key === 'mainApi' ? 'main' : 'sub');
                    this.showToast('正在测试连接...', 'info');
                    const r = await testApiConnection(cfg, this.controller.fetchImpl);
                    this.showToast(`连接成功${cfg.usedRole === 'main_fallback' ? '（回退到小手机主 API）' : ''} · ${r.latencyMs}ms · ${r.model}`, 'success');
                } catch (err) {
                    this.showToast(err.message, 'error');
                }
            });
        };
        wireTest('#btn-test-main', 'mainApi');
        wireTest('#btn-test-sub', 'subApi');

        const wireModels = (btnId, key, inputId) => {
            container.querySelector(btnId)?.addEventListener('click', async () => {
                const cfg = readForm()[key];
                try {
                    const models = await fetchModels(cfg, this.controller.fetchImpl);
                    if (!models.length) return this.showToast('模型列表为空，请手填模型名', 'info');
                    const picked = prompt(`拉取到 ${models.length} 个模型，输入序号或名称（前 15 个）：\n${models.slice(0, 15).map((m, i) => `${i + 1}. ${m}`).join('\n')}`, models[0]);
                    if (picked) {
                        const idx = Number(picked);
                        container.querySelector(inputId).value = (Number.isInteger(idx) && idx >= 1 && idx <= models.length) ? models[idx - 1] : picked.trim();
                    }
                } catch (err) {
                    this.showToast(err.message, 'error');
                }
            });
        };
        wireModels('#btn-models-main', 'mainApi', '#s-main-model');
        wireModels('#btn-models-sub', 'subApi', '#s-sub-model');

        container.querySelector('#btn-export-json')?.addEventListener('click', async () => {
            const dump = await db.exportAllData({ includeApiKeys: false });
            const blob = new Blob([JSON.stringify(dump, null, 2)], { type: 'application/json' });
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = `csy-st-backup-${new Date().toISOString().slice(0, 10)}.json`;
            a.click();
            URL.revokeObjectURL(a.href);
            this.showToast('已导出脱敏备份文件', 'success');
        });

        const fileInput = container.querySelector('#csy-import-file');
        container.querySelector('#btn-import-json')?.addEventListener('click', () => fileInput.click());
        fileInput?.addEventListener('change', async () => {
            const file = fileInput.files?.[0];
            if (!file) return;
            try {
                if (file.size > 50 * 1024 * 1024) throw new Error('备份超过 50 MB。');
                if (!confirm('导入此备份的各会话线上记录与角色补充（相同 ID 覆盖）；不更改本机 API 地址或密钥。继续？')) return;
                const json = JSON.parse(await file.text());
                await db.importAllData(json);
                await this.controller.refreshAll();
                this.showToast('备份导入成功', 'success');
            } catch (err) {
                this.showToast(`导入失败：${err.message}`, 'error');
            }
        });

        container.querySelector('#btn-clear-char')?.addEventListener('click', async () => {
            if (!st.scopeKey || !confirm(`清空「${st.displayName || st.charState.name} / ${st.charState.chatId} / ${st.userPersona.name}」的当前对话线上记录？其他联系人、会话、酒馆和柏宝书不受影响。`)) return;
            try { this.controller.assertScope(st.scopeKey); await db.clearCharData(st.threadKey || st.scopeKey); } catch(e) { return this.showToast(e.message, 'error'); }
            await this.controller.refreshAll();
            this.showToast('已清空当前对话线上数据', 'success');
        });
    }
}
