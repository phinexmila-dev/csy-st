// Mobile-first overlay UI for CSY Fanfic Theater (Forum / AO3 / Found Phone).

import {
  addAo3Comment,
  addAo3Work,
  addForumPost,
  addFoundChat,
  appendAo3Chapter,
  appendForumComments,
  appendFoundMessages,
  deleteFoundMessage,
  deletePreset,
  deleteTheaterItem,
  exportTheaterBundle,
  importTheaterBundle,
  loadTheaterPresets,
  loadTheaterState,
  saveTheaterPresets,
  saveTheaterState,
  toggleAo3Kudos,
  toggleForumLike,
  updateFoundMessage,
  upsertPreset,
} from './fanficTheaterStore.js?v=25';
import {
  continueForumReplies,
  generateAo3Chapter,
  generateAo3Work,
  generateForumPost,
  generateFoundPhoneChat,
  getHostContextSnapshot,
  loadWorldbookPickerEntries,
  resolveTheaterApiConfig,
} from './fanficTheaterEngine.js?v=25';

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'className') node.className = String(v);
    else if (k === 'textContent') node.textContent = String(v);
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
    else node.setAttribute(k, v === true ? '' : String(v));
  }
  for (const ch of children.flat()) {
    if (ch === null || ch === undefined || ch === false) continue;
    node.append(typeof ch === 'string' || typeof ch === 'number' ? document.createTextNode(String(ch)) : ch);
  }
  return node;
}

function setSelectValue(select, val) {
  const target = String(val ?? '');
  for (const opt of select.querySelectorAll('option')) {
    opt.selected = opt.getAttribute('value') === target;
  }
  try {
    select.value = target;
  } catch { /* linkedom <select>.value is getter-only */ }
}

function formatTimeShort(ts) {
  const d = new Date(Number(ts) || Date.now());
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mi = String(d.getMinutes()).padStart(2, '0');
  return `${mm}-${dd} ${hh}:${mi}`;
}

function ratingBadgeClass(rating) {
  return `ft-rating ft-rating-${String(rating || 'T').toLowerCase()}`;
}

const MSG_TYPE_LABELS = {
  text: '文字',
  photo: '照片描述',
  voice: '语音条',
  location: '定位',
  redpacket: '红包',
  transfer: '转账',
  call: '通话记录',
};

const POSTER_TYPE_LABELS = {
  netizen: '网友发送',
  char: '角色发帖',
  user: '我来发帖',
};

export class FanficTheaterUI {
  constructor({ account = 'default', getScopeKey = () => 'global', storage = globalThis.localStorage, fetchImpl = globalThis.fetch } = {}) {
    this.account = account;
    this.getScopeKey = getScopeKey;
    this.storage = storage;
    this.fetchImpl = fetchImpl;
    this.isOpen = false;
    this.tab = 'forum'; // forum | ao3 | foundPhone
    this.view = 'list'; // list | detail | create
    this.activeId = null;
    this.activeChapterIdx = 0;
    this.apiPreference = 'auto';
    this.apiLabel = '自动检测';
    this.busy = false;
    this.busyText = '';
    this.statusMsg = '';
    this.statusKind = 'info';
    this.worldbookEntries = [];
    this.editingMsgId = null;
    this.composeRole = 'user';
    this.composeType = 'text';
    this.draft = {};
    this.root = null;
    this.bodyEl = null;
    this.statusEl = null;
    this.state = loadTheaterState('global', this.storage);
    this.presets = loadTheaterPresets(this.storage);
  }

  get scopeKey() {
    try {
      return String(this.getScopeKey() || 'global').trim() || 'global';
    } catch {
      return 'global';
    }
  }

  notify(msg, kind = 'info') {
    this.statusMsg = String(msg || '');
    this.statusKind = kind;
    if (kind === 'error') globalThis.toastr?.error?.(this.statusMsg, '同人剧场');
    else if (kind === 'success') globalThis.toastr?.success?.(this.statusMsg, '同人剧场');
    if (this.statusEl) {
      this.statusEl.textContent = this.statusMsg;
      this.statusEl.className = `ft-status ft-status-${kind}`;
      this.statusEl.hidden = !this.statusMsg;
    }
  }

  persistState() {
    saveTheaterState(this.scopeKey, this.state, this.storage);
  }

  persistPresets() {
    saveTheaterPresets(this.presets, this.storage);
  }

  async refreshEnv() {
    this.state = loadTheaterState(this.scopeKey, this.storage);
    this.presets = loadTheaterPresets(this.storage);
    this.worldbookEntries = await loadWorldbookPickerEntries();
    const cfg = await resolveTheaterApiConfig({
      account: this.account,
      scopeKey: this.scopeKey,
      storage: this.storage,
      preference: this.apiPreference,
    });
    this.apiLabel = cfg ? cfg.label : '未配置 API';
    const ctx = getHostContextSnapshot();
    this.hostCtx = ctx;
    if (!this.draft.forum) {
      this.draft.forum = {
        board: '吃瓜综合版',
        posterType: 'netizen',
        charNames: ctx.charName,
        premise: '',
        style: '',
        commentCount: 8,
      };
    }
    if (!this.draft.ao3) {
      this.draft.ao3 = {
        rating: 'T',
        relationshipType: 'CP',
        allowCharPairings: false,
        fandom: ctx.charName,
        characters: ctx.charName,
        tags: '',
        premise: '',
        style: '',
        wordTarget: 1200,
      };
    }
    if (!this.draft.foundPhone) {
      this.draft.foundPhone = {
        title: '',
        userName: ctx.userName || '我',
        charName: ctx.charName || 'TA',
        otherName: '路人',
        premise: '',
        style: '',
        msgCount: 12,
      };
    }
  }

  async open(initialTab = null) {
    if (initialTab && ['forum', 'ao3', 'foundPhone'].includes(initialTab)) this.tab = initialTab;
    this.view = 'list';
    this.activeId = null;
    this.editingMsgId = null;
    this.statusMsg = '';
    if (this.root) this.root.remove();
    this.isOpen = true;

    const root = this.root = el('div', { id: 'csy-fanfic-theater', role: 'dialog', 'aria-label': 'CSY 同人剧场' });
    // Inline critical overlay positioning so UI is always visible even if browser caches older style.css
    Object.assign(root.style, {
      position: 'fixed',
      inset: '0',
      zIndex: '2147483500',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'rgba(15, 23, 42, 0.58)',
    });
    const shell = this.shellEl = el('div', { className: 'ft-shell' });
    Object.assign(shell.style, {
      width: '100%',
      maxWidth: '560px',
      height: '100%',
      maxHeight: '100dvh',
      background: '#f6f7fb',
      color: '#1e293b',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
    });

    const header = el('header', { className: 'ft-header' },
      el('button', { type: 'button', className: 'ft-icon-btn', 'aria-label': '关闭剧场', textContent: '←', onclick: () => this.close() }),
      el('div', { className: 'ft-title-wrap' },
        el('div', { className: 'ft-title', textContent: '同人剧场' }),
        el('div', { className: 'ft-subtitle', textContent: `${this.hostCtx?.charName || '角色'} · ${this.apiLabel}` }),
      ),
      el('div', { className: 'ft-header-actions' },
        el('button', { type: 'button', className: 'ft-chip-btn', textContent: '备份', onclick: () => this.exportBackup() }),
        el('button', { type: 'button', className: 'ft-chip-btn', textContent: '导入', onclick: () => this.triggerImport() }),
      ),
    );

    const apiBar = el('div', { className: 'ft-api-bar' },
      el('span', { className: 'ft-api-label', textContent: '生成通道：' }),
      ...['auto', 'sub', 'main'].map(pref => el('button', {
        type: 'button',
        className: `ft-seg-btn ${this.apiPreference === pref ? 'is-active' : ''}`,
        textContent: pref === 'auto' ? '自动(副优先)' : (pref === 'sub' ? '副 API' : '主 API'),
        onclick: async () => {
          this.apiPreference = pref;
          await this.refreshEnv().catch(err => this.notify(err?.message || '读取环境失败', 'error'));
          this.renderHeaderSubtitle();
          this.renderApiBar(apiBar);
        },
      })),
    );
    this.apiBarEl = apiBar;
    this.subtitleEl = header.querySelector('.ft-subtitle');

    const statusEl = this.statusEl = el('div', { className: 'ft-status', hidden: true });
    const bodyEl = this.bodyEl = el('main', { className: 'ft-body' });

    const nav = this.navEl = el('nav', { className: 'ft-nav', 'aria-label': '剧场板块' });

    shell.append(header, apiBar, statusEl, bodyEl, nav);
    root.append(shell);
    root.addEventListener('click', e => {
      if (e.target === root) this.close();
    });
    document.body.append(root);
    this.onKey = e => {
      if (this.isOpen && e.key === 'Escape') {
        e.preventDefault();
        if (this.editingMsgId) { this.editingMsgId = null; this.renderBody(); }
        else if (this.view !== 'list') { this.view = 'list'; this.activeId = null; this.renderBody(); }
        else this.close();
      }
    };
    window.addEventListener('keydown', this.onKey);
    // Load local state immediately so UI opens instantaneously with zero lag
    this.state = loadTheaterState(this.scopeKey, this.storage);
    this.presets = loadTheaterPresets(this.storage);
    this.render();
    try {
      await this.refreshEnv();
      if (!this.isOpen) return;
      this.renderHeaderSubtitle();
      this.render();
    } catch (err) {
      this.notify(err?.message || '读取酒馆环境失败，仍可离线浏览与编辑。', 'error');
    }
  }

  close() {
    this.isOpen = false;
    this.editingMsgId = null;
    if (this.onKey) { window.removeEventListener('keydown', this.onKey); this.onKey = null; }
    this.root?.remove();
    this.root = null;
  }

  renderHeaderSubtitle() {
    if (this.subtitleEl) {
      this.subtitleEl.textContent = `${this.hostCtx?.charName || '角色'} · ${this.apiLabel}`;
    }
  }

  renderApiBar(bar) {
    if (!bar) return;
    bar.innerHTML = '';
    bar.append(
      el('span', { className: 'ft-api-label', textContent: '生成通道：' }),
      ...['auto', 'sub', 'main'].map(pref => el('button', {
        type: 'button',
        className: `ft-seg-btn ${this.apiPreference === pref ? 'is-active' : ''}`,
        textContent: pref === 'auto' ? '自动(副优先)' : (pref === 'sub' ? '副 API' : '主 API'),
        onclick: async () => {
          this.apiPreference = pref;
          await this.refreshEnv();
          this.renderHeaderSubtitle();
          this.renderApiBar(bar);
        },
      })),
    );
  }

  render() {
    this.renderNav();
    this.renderBody();
  }

  renderNav() {
    if (!this.navEl) return;
    this.navEl.innerHTML = '';
    const items = [
      { id: 'forum', icon: '💬', label: '论坛体', count: this.state.forum.length },
      { id: 'ao3', icon: '📚', label: 'AO3', count: this.state.ao3.length },
      { id: 'foundPhone', icon: '📱', label: '捡手机', count: this.state.foundPhone.length },
    ];
    for (const item of items) {
      this.navEl.append(el('button', {
        type: 'button',
        className: `ft-nav-btn ${this.tab === item.id ? 'is-active' : ''}`,
        onclick: () => {
          this.tab = item.id;
          this.view = 'list';
          this.activeId = null;
          this.editingMsgId = null;
          this.notify('');
          this.render();
        },
      },
      el('span', { className: 'ft-nav-icon', textContent: item.icon }),
      el('span', { className: 'ft-nav-label', textContent: `${item.label} (${item.count})` }),
      ));
    }
  }

  renderBody() {
    if (!this.bodyEl) return;
    this.bodyEl.innerHTML = '';
    this.bodyEl.className = `ft-body ft-tab-${this.tab}`;

    if (this.busy) {
      this.bodyEl.append(el('div', { className: 'ft-loading' },
        el('div', { className: 'ft-spinner' }),
        el('div', { textContent: this.busyText || '正在创作中…' }),
      ));
      return;
    }

    if (this.tab === 'forum') {
      if (this.view === 'create') this.renderForumCreate();
      else if (this.view === 'detail') this.renderForumDetail();
      else this.renderForumList();
    } else if (this.tab === 'ao3') {
      if (this.view === 'create') this.renderAo3Create();
      else if (this.view === 'detail') this.renderAo3Detail();
      else this.renderAo3List();
    } else {
      if (this.view === 'create') this.renderFoundCreate();
      else if (this.view === 'detail') this.renderFoundDetail();
      else this.renderFoundList();
    }
  }

  buildPresetField({ kind, label, placeholder, value, onChange }) {
    const textarea = el('textarea', {
      className: 'ft-textarea',
      rows: 3,
      placeholder,
      value,
    });
    textarea.value = value || '';
    textarea.addEventListener('input', () => onChange(textarea.value));

    const select = el('select', { className: 'ft-select-sm' });
    const populate = () => {
      select.innerHTML = '';
      select.append(el('option', { value: '', textContent: '套用已存方案…' }));
      for (const p of (this.presets[kind] || [])) {
        select.append(el('option', { value: p.id, textContent: p.name }));
      }
    };
    populate();
    select.addEventListener('change', () => {
      const found = (this.presets[kind] || []).find(x => x.id === select.value);
      if (found) {
        textarea.value = found.text;
        onChange(found.text);
        this.notify(`已套用方案「${found.name}」`, 'success');
      }
    });

    const saveBtn = el('button', {
      type: 'button',
      className: 'ft-mini-btn',
      textContent: '存方案',
      onclick: () => {
        const text = textarea.value.trim();
        if (!text) return this.notify('请先填写内容再存为方案。', 'error');
        const name = globalThis.prompt?.('给这个方案起个名字：') || '';
        if (!name.trim()) return;
        try {
          const res = upsertPreset(this.presets, kind, { name: name.trim(), text });
          this.presets = res.presets;
          this.persistPresets();
          populate();
          this.notify(`已保存方案「${res.preset.name}」`, 'success');
        } catch (err) {
          this.notify(err.message, 'error');
        }
      },
    });

    const delBtn = el('button', {
      type: 'button',
      className: 'ft-mini-btn',
      textContent: '删方案',
      onclick: () => {
        if (!select.value) return this.notify('请先在下拉框选中要删除的方案。', 'error');
        this.presets = deletePreset(this.presets, kind, select.value);
        this.persistPresets();
        populate();
        this.notify('已删除选中方案。', 'info');
      },
    });

    const toolbar = el('div', { className: 'ft-field-tools' }, select, saveBtn, delBtn);

    if (this.worldbookEntries.length > 0) {
      const wbSelect = el('select', { className: 'ft-select-sm' },
        el('option', { value: '', textContent: '从世界书填入…' }),
        ...this.worldbookEntries.map(e => el('option', { value: e.id, textContent: e.title.slice(0, 26) })),
      );
      wbSelect.addEventListener('change', () => {
        const entry = this.worldbookEntries.find(x => x.id === wbSelect.value);
        if (entry) {
          textarea.value = textarea.value.trim() ? `${textarea.value.trim()}\n${entry.content}` : entry.content;
          onChange(textarea.value);
          setSelectValue(wbSelect, '');
          this.notify(`已从世界书填入「${entry.title}」`, 'success');
        }
      });
      toolbar.append(wbSelect);
    }

    return el('div', { className: 'ft-field' },
      el('label', { className: 'ft-label', textContent: label }),
      toolbar,
      textarea,
    );
  }

  async runWithBusy(text, fn) {
    this.busy = true;
    this.busyText = text;
    this.notify('');
    this.renderBody();
    try {
      await fn();
    } catch (err) {
      this.notify(err?.message || '操作失败，请重试。', 'error');
    } finally {
      this.busy = false;
      this.render();
    }
  }

  // ==================== FORUM ====================

  renderForumList() {
    this.bodyEl.append(el('div', { className: 'ft-section-head' },
      el('div', { className: 'ft-section-title', textContent: '吃瓜论坛体' }),
      el('button', { type: 'button', className: 'ft-primary-btn', textContent: '+ 发新帖', onclick: () => { this.view = 'create'; this.renderBody(); } }),
    ));
    if (!this.state.forum.length) {
      this.bodyEl.append(el('div', { className: 'ft-empty', textContent: '还没有论坛帖子。点右上角「+ 发新帖」，让网友/角色开一楼吃瓜贴吧！' }));
      return;
    }
    const list = el('div', { className: 'ft-card-list' });
    for (const post of this.state.forum) {
      list.append(el('article', {
        className: 'ft-card ft-forum-card',
        onclick: () => { this.activeId = post.id; this.view = 'detail'; this.renderBody(); },
      },
      el('div', { className: 'ft-card-meta' },
        el('span', { className: 'ft-tag-pill', textContent: post.board }),
        el('span', { className: 'ft-muted', textContent: `${POSTER_TYPE_LABELS[post.posterType] || '网友'} · ${post.posterName}` }),
      ),
      el('h3', { className: 'ft-card-title', textContent: post.title }),
      el('p', { className: 'ft-card-excerpt', textContent: post.content.slice(0, 120) }),
      el('div', { className: 'ft-card-foot' },
        el('span', { textContent: `👍 ${post.likes || 0}` }),
        el('span', { textContent: `💬 ${post.comments?.length || 0} 楼` }),
        el('span', { className: 'ft-muted', textContent: formatTimeShort(post.createdAt) }),
      ),
      ));
    }
    this.bodyEl.append(list);
  }

  renderForumCreate() {
    const d = this.draft.forum;
    const boardInput = el('input', { className: 'ft-input', type: 'text', value: d.board, placeholder: '例如：吃瓜综合版 / 树洞 / 校园墙' });
    boardInput.addEventListener('input', () => { d.board = boardInput.value; });

    const charInput = el('input', { className: 'ft-input', type: 'text', value: d.charNames, placeholder: '多个角色用逗号隔开' });
    charInput.addEventListener('input', () => { d.charNames = charInput.value; });

    const countInput = el('input', { className: 'ft-input', type: 'number', min: 4, max: 20, value: d.commentCount });
    countInput.addEventListener('input', () => { d.commentCount = Number(countInput.value) || 8; });

    const posterWrap = el('div', { className: 'ft-wrap-btns' });
    const renderPosterBtns = () => {
      posterWrap.innerHTML = '';
      for (const [k, label] of Object.entries(POSTER_TYPE_LABELS)) {
        posterWrap.append(el('button', {
          type: 'button',
          className: `ft-seg-btn ${d.posterType === k ? 'is-active' : ''}`,
          textContent: label,
          onclick: () => { d.posterType = k; renderPosterBtns(); },
        }));
      }
    };
    renderPosterBtns();

    this.bodyEl.append(
      el('div', { className: 'ft-section-head' },
        el('button', { type: 'button', className: 'ft-chip-btn', textContent: '← 返回列表', onclick: () => { this.view = 'list'; this.renderBody(); } }),
        el('div', { className: 'ft-section-title', textContent: '新建论坛热帖' }),
      ),
      el('div', { className: 'ft-form' },
        el('div', { className: 'ft-field' }, el('label', { className: 'ft-label', textContent: '发帖人身份（支持网友发送）' }), posterWrap),
        el('div', { className: 'ft-field' }, el('label', { className: 'ft-label', textContent: '版块名称' }), boardInput),
        el('div', { className: 'ft-field' }, el('label', { className: 'ft-label', textContent: '参与角色（逗号分隔）' }), charInput),
        el('div', { className: 'ft-field' }, el('label', { className: 'ft-label', textContent: '初始评论楼数' }), countInput),
        this.buildPresetField({
          kind: 'setting',
          label: '帖子设定 / 故事梗概',
          placeholder: '写清楚发生了什么瓜、关系背景。选「网友发送」时 AI 会自行判断发帖人是路人还是共同好友。',
          value: d.premise,
          onChange: v => { d.premise = v; },
        }),
        this.buildPresetField({
          kind: 'style',
          label: '文风要求（可选）',
          placeholder: '例如：微博吃瓜体、豆瓣小组风、校园表白墙语气…',
          value: d.style,
          onChange: v => { d.style = v; },
        }),
        el('button', {
          type: 'button',
          className: 'ft-primary-btn ft-btn-block',
          textContent: '生成热帖与楼中楼评论',
          onclick: () => this.runWithBusy('正在生成论坛热帖与网友评论…', async () => {
            const apiConfig = await resolveTheaterApiConfig({ account: this.account, scopeKey: this.scopeKey, storage: this.storage, preference: this.apiPreference });
            const charNames = String(d.charNames || '').split(/[,，、]/).map(s => s.trim()).filter(Boolean);
            const raw = await generateForumPost({
              apiConfig,
              board: d.board || '吃瓜综合版',
              posterType: d.posterType,
              charNames: charNames.length ? charNames : [this.hostCtx?.charName || '角色'],
              userName: this.hostCtx?.userName || '我',
              charDesc: this.hostCtx?.charDesc || '',
              premise: d.premise,
              style: d.style,
              commentCount: d.commentCount,
              fetchImpl: this.fetchImpl,
            });
            const res = addForumPost(this.state, raw);
            this.state = res.state;
            this.persistState();
            this.activeId = res.post.id;
            this.view = 'detail';
            this.notify('新帖子已发布！', 'success');
          }),
        }),
      ),
    );
  }

  renderForumDetail() {
    const post = this.state.forum.find(x => x.id === this.activeId);
    if (!post) { this.view = 'list'; return this.renderForumList(); }

    const noteInput = el('input', { className: 'ft-input', type: 'text', placeholder: '续楼走向提示（可选），例如：当事人突然空降辟谣…' });

    const commentsWrap = el('div', { className: 'ft-comment-list' });
    (post.comments || []).forEach((c, idx) => {
      const avatarText = c.isChar ? '角' : (c.isUser ? '我' : '友');
      const avatarCls = `ft-avatar ${c.isChar ? 'is-char' : (c.isUser ? 'is-user' : 'is-netizen')}`;
      commentsWrap.append(el('div', { className: `ft-comment ${c.isChar ? 'is-char' : ''}` },
        el('div', { className: avatarCls, textContent: avatarText }),
        el('div', { className: 'ft-comment-main' },
          el('div', { className: 'ft-comment-head' },
            el('span', { className: 'ft-comment-author', textContent: c.author }),
            c.isChar ? el('span', { className: 'ft-badge-char', textContent: '角色' }) : null,
            c.isUser ? el('span', { className: 'ft-badge-user', textContent: '我' }) : null,
            el('span', { className: 'ft-muted', textContent: `#${idx + 1} · ${c.time}` }),
          ),
          c.replyToAuthor ? el('div', { className: 'ft-quote-block' },
            el('span', { className: 'ft-quote-text', textContent: `回复 @${c.replyToAuthor}：${c.replyToSnippet || '…'}` }),
          ) : null,
          el('div', { className: 'ft-comment-body', textContent: c.content }),
          el('button', {
            type: 'button',
            className: `ft-like-btn ${c.liked ? 'is-liked' : ''}`,
            textContent: `👍 ${c.likes || 0}`,
            onclick: () => {
              this.state = toggleForumLike(this.state, post.id, c.id);
              this.persistState();
              this.renderBody();
            },
          }),
        ),
      ));
    });

    this.bodyEl.append(
      el('div', { className: 'ft-section-head' },
        el('button', { type: 'button', className: 'ft-chip-btn', textContent: '← 返回列表', onclick: () => { this.view = 'list'; this.renderBody(); } }),
        el('button', {
          type: 'button',
          className: 'ft-chip-btn ft-danger',
          textContent: '删除帖子',
          onclick: () => {
            this.state = deleteTheaterItem(this.state, 'forum', post.id);
            this.persistState();
            this.view = 'list';
            this.render();
          },
        }),
      ),
      el('article', { className: 'ft-post-detail' },
        el('div', { className: 'ft-card-meta' },
          el('span', { className: 'ft-tag-pill', textContent: post.board }),
          el('span', { className: 'ft-muted', textContent: `楼主：${post.posterName}` }),
        ),
        el('h2', { className: 'ft-detail-title', textContent: post.title }),
        el('div', { className: 'ft-detail-content', textContent: post.content }),
        el('div', { className: 'ft-card-foot' },
          el('button', {
            type: 'button',
            className: `ft-like-btn ${post.liked ? 'is-liked' : ''}`,
            textContent: `👍 点赞 ${post.likes || 0}`,
            onclick: () => {
              this.state = toggleForumLike(this.state, post.id);
              this.persistState();
              this.renderBody();
            },
          }),
          el('span', { className: 'ft-muted', textContent: `共 ${post.comments?.length || 0} 条评论` }),
        ),
      ),
      el('div', { className: 'ft-subhead', textContent: '全部评论' }),
      commentsWrap,
      el('div', { className: 'ft-continue-bar' },
        noteInput,
        el('button', {
          type: 'button',
          className: 'ft-primary-btn',
          textContent: '续楼 +5',
          onclick: () => this.runWithBusy('正在召唤网友与角色续楼…', async () => {
            const apiConfig = await resolveTheaterApiConfig({ account: this.account, scopeKey: this.scopeKey, storage: this.storage, preference: this.apiPreference });
            const added = await continueForumReplies({ apiConfig, post, userPromptNote: noteInput.value.trim(), count: 5, fetchImpl: this.fetchImpl });
            this.state = appendForumComments(this.state, post.id, added).state;
            this.persistState();
            this.notify(`已续写 ${added.length} 条评论`, 'success');
          }),
        }),
      ),
    );
  }

  // ==================== AO3 ====================

  renderAo3List() {
    this.bodyEl.append(el('div', { className: 'ft-section-head' },
      el('div', { className: 'ft-section-title ft-ao3-wordmark', textContent: 'Archive of Our Own' }),
      el('button', { type: 'button', className: 'ft-primary-btn ft-ao3-btn', textContent: '+ 新作品', onclick: () => { this.view = 'create'; this.renderBody(); } }),
    ));
    if (!this.state.ao3.length) {
      this.bodyEl.append(el('div', { className: 'ft-empty', textContent: '作品库还是空的。点击右上角「+ 新作品」开始产粮吧！' }));
      return;
    }
    const list = el('div', { className: 'ft-card-list' });
    for (const work of this.state.ao3) {
      const totalWords = (work.chapters || []).reduce((sum, ch) => sum + (ch.wordCount || 0), 0);
      list.append(el('article', {
        className: 'ft-card ft-ao3-card',
        onclick: () => { this.activeId = work.id; this.activeChapterIdx = 0; this.view = 'detail'; this.renderBody(); },
      },
      el('div', { className: 'ft-card-meta' },
        el('span', { className: ratingBadgeClass(work.rating), textContent: work.rating }),
        el('span', { className: 'ft-tag-pill', textContent: work.relationshipType }),
        el('span', { className: 'ft-muted', textContent: work.fandom }),
      ),
      el('h3', { className: 'ft-card-title ft-ao3-title', textContent: work.title }),
      el('div', { className: 'ft-tag-row' }, ...(work.tags || []).slice(0, 6).map(t => el('span', { className: 'ft-ao3-tag', textContent: t }))),
      el('p', { className: 'ft-card-excerpt', textContent: work.summary || work.chapters?.[0]?.content?.slice(0, 120) || '' }),
      el('div', { className: 'ft-card-foot' },
        el('span', { textContent: `❤ ${work.kudos || 0} Kudos` }),
        el('span', { textContent: `📖 ${work.chapters?.length || 0} 章` }),
        el('span', { className: 'ft-muted', textContent: `${totalWords} 字` }),
      ),
      ));
    }
    this.bodyEl.append(list);
  }

  renderAo3Create() {
    const d = this.draft.ao3;
    const ratingWrap = el('div', { className: 'ft-wrap-btns' });
    const renderRatings = () => {
      ratingWrap.innerHTML = '';
      for (const r of ['G', 'T', 'M', 'E']) {
        ratingWrap.append(el('button', {
          type: 'button',
          className: `ft-seg-btn ${d.rating === r ? 'is-active' : ''}`,
          textContent: r,
          onclick: () => { d.rating = r; renderRatings(); },
        }));
      }
      for (const rel of ['CP', 'CB']) {
        ratingWrap.append(el('button', {
          type: 'button',
          className: `ft-seg-btn ${d.relationshipType === rel ? 'is-active' : ''}`,
          textContent: rel === 'CP' ? 'CP 向' : 'CB 向',
          onclick: () => { d.relationshipType = rel; renderRatings(); },
        }));
      }
    };
    renderRatings();

    const allowPairBox = el('input', { type: 'checkbox' });
    allowPairBox.checked = Boolean(d.allowCharPairings);
    allowPairBox.addEventListener('change', () => { d.allowCharPairings = allowPairBox.checked; });

    const fandomInput = el('input', { className: 'ft-input', type: 'text', value: d.fandom, placeholder: '原作 / 世界观名称' });
    fandomInput.addEventListener('input', () => { d.fandom = fandomInput.value; });

    const charsInput = el('input', { className: 'ft-input', type: 'text', value: d.characters, placeholder: '角色名（逗号隔开）' });
    charsInput.addEventListener('input', () => { d.characters = charsInput.value; });

    const tagsInput = el('input', { className: 'ft-input', type: 'text', value: d.tags, placeholder: '例如：先婚后爱, 暗恋, 双向奔赴, 雨夜' });
    tagsInput.addEventListener('input', () => { d.tags = tagsInput.value; });

    const wordInput = el('input', { className: 'ft-input', type: 'number', min: 400, max: 4000, step: 100, value: d.wordTarget });
    wordInput.addEventListener('input', () => { d.wordTarget = Number(wordInput.value) || 1200; });

    this.bodyEl.append(
      el('div', { className: 'ft-section-head' },
        el('button', { type: 'button', className: 'ft-chip-btn', textContent: '← 返回作品库', onclick: () => { this.view = 'list'; this.renderBody(); } }),
        el('div', { className: 'ft-section-title', textContent: '创作 AO3 新作品' }),
      ),
      el('div', { className: 'ft-form' },
        el('div', { className: 'ft-field' }, el('label', { className: 'ft-label', textContent: '分级与倾向' }), ratingWrap),
        el('label', { className: 'ft-checkbox-row' }, allowPairBox, el('span', { textContent: '允许角色之间互相配对（默认关闭，仅写「角色 × 你」防乱拉郎）' })),
        el('div', { className: 'ft-field' }, el('label', { className: 'ft-label', textContent: '原作 / 圈子' }), fandomInput),
        el('div', { className: 'ft-field' }, el('label', { className: 'ft-label', textContent: '出场角色（逗号分隔）' }), charsInput),
        el('div', { className: 'ft-field' }, el('label', { className: 'ft-label', textContent: '期望标签 Tags' }), tagsInput),
        el('div', { className: 'ft-field' }, el('label', { className: 'ft-label', textContent: '目标字数' }), wordInput),
        this.buildPresetField({
          kind: 'setting',
          label: '剧情设定 / 梗概',
          placeholder: '写下脑洞、关系线、开篇场景…',
          value: d.premise,
          onChange: v => { d.premise = v; },
        }),
        this.buildPresetField({
          kind: 'style',
          label: '文风要求（可从世界书选择）',
          placeholder: '例如：冷调电影感、细腻心理描写、慢热文学风…',
          value: d.style,
          onChange: v => { d.style = v; },
        }),
        el('button', {
          type: 'button',
          className: 'ft-primary-btn ft-ao3-btn ft-btn-block',
          textContent: '生成作品与第一章',
          onclick: () => this.runWithBusy('正在创作 AO3 作品与第一章…', async () => {
            const apiConfig = await resolveTheaterApiConfig({ account: this.account, scopeKey: this.scopeKey, storage: this.storage, preference: this.apiPreference });
            const chars = String(d.characters || '').split(/[,，、]/).map(s => s.trim()).filter(Boolean);
            const raw = await generateAo3Work({
              apiConfig,
              rating: d.rating,
              relationshipType: d.relationshipType,
              allowCharPairings: d.allowCharPairings,
              characters: chars.length ? chars : [this.hostCtx?.charName || '角色'],
              userName: this.hostCtx?.userName || '我',
              fandom: d.fandom || this.hostCtx?.charName || 'Original Work',
              tags: d.tags,
              charDesc: this.hostCtx?.charDesc || '',
              premise: d.premise,
              style: d.style,
              wordTarget: d.wordTarget,
              fetchImpl: this.fetchImpl,
            });
            const res = addAo3Work(this.state, raw);
            this.state = res.state;
            this.persistState();
            this.activeId = res.work.id;
            this.activeChapterIdx = 0;
            this.view = 'detail';
            this.notify('作品已上架 AO3 作品库！', 'success');
          }),
        }),
      ),
    );
  }

  renderAo3Detail() {
    const work = this.state.ao3.find(x => x.id === this.activeId);
    if (!work) { this.view = 'list'; return this.renderAo3List(); }
    const chapters = work.chapters || [];
    const chIdx = Math.min(Math.max(0, this.activeChapterIdx), Math.max(0, chapters.length - 1));
    const chapter = chapters[chIdx];

    const chapterTabs = el('div', { className: 'ft-wrap-btns' },
      ...chapters.map((ch, idx) => el('button', {
        type: 'button',
        className: `ft-seg-btn ${idx === chIdx ? 'is-active' : ''}`,
        textContent: `第 ${ch.number || idx + 1} 章`,
        onclick: () => { this.activeChapterIdx = idx; this.renderBody(); },
      })),
    );

    const dirInput = el('input', { className: 'ft-input', type: 'text', placeholder: '下一章走向提示（可选）…' });
    const myCommentInput = el('input', { className: 'ft-input', type: 'text', placeholder: '留下一条读者评论…' });

    this.bodyEl.append(
      el('div', { className: 'ft-section-head' },
        el('button', { type: 'button', className: 'ft-chip-btn', textContent: '← 返回作品库', onclick: () => { this.view = 'list'; this.renderBody(); } }),
        el('button', {
          type: 'button',
          className: 'ft-chip-btn ft-danger',
          textContent: '删除作品',
          onclick: () => {
            this.state = deleteTheaterItem(this.state, 'ao3', work.id);
            this.persistState();
            this.view = 'list';
            this.render();
          },
        }),
      ),
      el('div', { className: 'ft-ao3-meta-box' },
        el('div', { className: 'ft-card-meta' },
          el('span', { className: ratingBadgeClass(work.rating), textContent: work.rating }),
          el('span', { className: 'ft-tag-pill', textContent: `${work.relationshipType} · ${work.allowCharPairings ? '允许互配' : '仅角色×你'}` }),
          el('span', { className: 'ft-muted', textContent: `作者：${work.author}` }),
        ),
        el('h2', { className: 'ft-detail-title ft-ao3-title', textContent: work.title }),
        el('div', { className: 'ft-tag-row' }, ...(work.tags || []).map(t => el('span', { className: 'ft-ao3-tag', textContent: t }))),
        work.summary ? el('div', { className: 'ft-ao3-summary', textContent: `简介：${work.summary}` }) : null,
      ),
      chapters.length > 1 ? chapterTabs : null,
      chapter ? el('article', { className: 'ft-ao3-reader' },
        el('h3', { className: 'ft-chapter-title', textContent: chapter.title }),
        el('div', { className: 'ft-chapter-body', textContent: chapter.content }),
      ) : null,
      el('div', { className: 'ft-ao3-actions' },
        el('button', {
          type: 'button',
          className: `ft-kudos-btn ${work.kudosGiven ? 'is-liked' : ''}`,
          textContent: `❤ Kudos (${work.kudos || 0})`,
          onclick: () => {
            this.state = toggleAo3Kudos(this.state, work.id);
            this.persistState();
            this.renderBody();
          },
        }),
      ),
      el('div', { className: 'ft-continue-bar' },
        dirInput,
        el('button', {
          type: 'button',
          className: 'ft-primary-btn ft-ao3-btn',
          textContent: '续写下一章',
          onclick: () => this.runWithBusy('正在续写下一章…', async () => {
            const apiConfig = await resolveTheaterApiConfig({ account: this.account, scopeKey: this.scopeKey, storage: this.storage, preference: this.apiPreference });
            const res = await generateAo3Chapter({ apiConfig, work, direction: dirInput.value.trim(), wordTarget: this.draft.ao3?.wordTarget || 1200, fetchImpl: this.fetchImpl });
            this.state = appendAo3Chapter(this.state, work.id, res.chapter, res.comments).state;
            this.persistState();
            this.activeChapterIdx = (this.state.ao3.find(x => x.id === work.id)?.chapters?.length || 1) - 1;
            this.notify('新章节已上架！', 'success');
          }),
        }),
      ),
      el('div', { className: 'ft-subhead', textContent: `读者评论 (${work.comments?.length || 0})` }),
      el('div', { className: 'ft-ao3-comments' },
        ...(work.comments || []).map(c => el('div', { className: 'ft-ao3-comment' },
          el('div', { className: 'ft-comment-head' },
            el('span', { className: 'ft-comment-author', textContent: c.author }),
            c.isChar ? el('span', { className: 'ft-badge-char', textContent: '角色' }) : null,
          ),
          el('div', { className: 'ft-comment-body', textContent: c.content }),
        )),
      ),
      el('div', { className: 'ft-continue-bar' },
        myCommentInput,
        el('button', {
          type: 'button',
          className: 'ft-chip-btn',
          textContent: '发评论',
          onclick: () => {
            if (!myCommentInput.value.trim()) return;
            this.state = addAo3Comment(this.state, work.id, { author: this.hostCtx?.userName || 'Reader', content: myCommentInput.value.trim() }).state;
            this.persistState();
            this.renderBody();
          },
        }),
      ),
    );
  }

  // ==================== FOUND PHONE (捡手机) ====================

  renderFoundList() {
    this.bodyEl.append(el('div', { className: 'ft-section-head' },
      el('div', { className: 'ft-section-title', textContent: '捡手机 · 聊天体' }),
      el('button', { type: 'button', className: 'ft-primary-btn', textContent: '+ 新建聊天体', onclick: () => { this.view = 'create'; this.renderBody(); } }),
    ));
    if (!this.state.foundPhone.length) {
      this.bodyEl.append(el('div', { className: 'ft-empty', textContent: '还没有捡手机存档。点右上角「+ 新建聊天体」，任意切换身份、编辑每条气泡（文字/照片/语音/定位/红包/转账/通话）！' }));
      return;
    }
    const list = el('div', { className: 'ft-card-list' });
    for (const chat of this.state.foundPhone) {
      list.append(el('article', {
        className: 'ft-card',
        onclick: () => { this.activeId = chat.id; this.editingMsgId = null; this.view = 'detail'; this.renderBody(); },
      },
      el('div', { className: 'ft-card-meta' },
        el('span', { className: 'ft-tag-pill', textContent: `${chat.charName} × ${chat.userName}` }),
        el('span', { className: 'ft-muted', textContent: `${chat.messages?.length || 0} 条消息` }),
      ),
      el('h3', { className: 'ft-card-title', textContent: chat.title }),
      el('p', { className: 'ft-card-excerpt', textContent: chat.premise || chat.messages?.[0]?.content || '点击进入查看与编辑气泡…' }),
      ));
    }
    this.bodyEl.append(list);
  }

  renderFoundCreate() {
    const d = this.draft.foundPhone;
    const titleInput = el('input', { className: 'ft-input', type: 'text', value: d.title, placeholder: '标题（可选，AI 会自动起）' });
    titleInput.addEventListener('input', () => { d.title = titleInput.value; });
    const charInput = el('input', { className: 'ft-input', type: 'text', value: d.charName, placeholder: '角色名' });
    charInput.addEventListener('input', () => { d.charName = charInput.value; });
    const userInput = el('input', { className: 'ft-input', type: 'text', value: d.userName, placeholder: '你的名字' });
    userInput.addEventListener('input', () => { d.userName = userInput.value; });
    const otherInput = el('input', { className: 'ft-input', type: 'text', value: d.otherName, placeholder: '第三人/好友名（可选）' });
    otherInput.addEventListener('input', () => { d.otherName = otherInput.value; });
    const countInput = el('input', { className: 'ft-input', type: 'number', min: 4, max: 24, value: d.msgCount });
    countInput.addEventListener('input', () => { d.msgCount = Number(countInput.value) || 12; });

    this.bodyEl.append(
      el('div', { className: 'ft-section-head' },
        el('button', { type: 'button', className: 'ft-chip-btn', textContent: '← 返回列表', onclick: () => { this.view = 'list'; this.renderBody(); } }),
        el('div', { className: 'ft-section-title', textContent: '新建捡手机聊天体' }),
      ),
      el('div', { className: 'ft-form' },
        el('div', { className: 'ft-field' }, el('label', { className: 'ft-label', textContent: '标题' }), titleInput),
        el('div', { className: 'ft-grid-2' },
          el('div', { className: 'ft-field' }, el('label', { className: 'ft-label', textContent: '角色名' }), charInput),
          el('div', { className: 'ft-field' }, el('label', { className: 'ft-label', textContent: '我的名字' }), userInput),
        ),
        el('div', { className: 'ft-grid-2' },
          el('div', { className: 'ft-field' }, el('label', { className: 'ft-label', textContent: '第三方联系人' }), otherInput),
          el('div', { className: 'ft-field' }, el('label', { className: 'ft-label', textContent: '生成条数' }), countInput),
        ),
        this.buildPresetField({
          kind: 'setting',
          label: '前提剧情与关系',
          placeholder: '写清楚两人现在的关系与正在发生的事（不会强行写成“捡到丢失手机”）。',
          value: d.premise,
          onChange: v => { d.premise = v; },
        }),
        this.buildPresetField({
          kind: 'style',
          label: '聊天语气 / 文风（可选）',
          placeholder: '例如：嘴硬心软、深夜微醺、微信口语短句…',
          value: d.style,
          onChange: v => { d.style = v; },
        }),
        el('div', { className: 'ft-wrap-btns' },
          el('button', {
            type: 'button',
            className: 'ft-primary-btn',
            textContent: 'AI 生成聊天记录',
            onclick: () => this.runWithBusy('正在生成聊天体气泡…', async () => {
              const apiConfig = await resolveTheaterApiConfig({ account: this.account, scopeKey: this.scopeKey, storage: this.storage, preference: this.apiPreference });
              const raw = await generateFoundPhoneChat({
                apiConfig,
                title: d.title,
                userName: d.userName || '我',
                charName: d.charName || 'TA',
                otherName: d.otherName || '路人',
                charDesc: this.hostCtx?.charDesc || '',
                premise: d.premise,
                style: d.style,
                msgCount: d.msgCount,
                fetchImpl: this.fetchImpl,
              });
              const res = addFoundChat(this.state, {
                title: raw.title || d.title || `${d.charName} 的聊天体`,
                userName: d.userName || '我',
                charName: d.charName || 'TA',
                otherName: d.otherName || '路人',
                premise: d.premise,
                style: d.style,
                messages: raw.messages,
              });
              this.state = res.state;
              this.persistState();
              this.activeId = res.chat.id;
              this.view = 'detail';
              this.notify('聊天体已生成，点击任意气泡可编辑！', 'success');
            }),
          }),
          el('button', {
            type: 'button',
            className: 'ft-chip-btn',
            textContent: '建空白页手写',
            onclick: () => {
              const res = addFoundChat(this.state, {
                title: d.title || `${d.charName || 'TA'} 的聊天体`,
                userName: d.userName || '我',
                charName: d.charName || 'TA',
                otherName: d.otherName || '路人',
                premise: d.premise,
                style: d.style,
                messages: [],
              });
              this.state = res.state;
              this.persistState();
              this.activeId = res.chat.id;
              this.view = 'detail';
              this.render();
            },
          }),
        ),
      ),
    );
  }

  renderFoundBubbleContent(m) {
    if (m.type === 'photo') {
      return el('div', { className: 'ft-bubble-card' },
        el('div', { className: 'ft-bubble-card-title', textContent: '🖼 照片' }),
        el('div', { textContent: m.content || '一张照片' }),
      );
    }
    if (m.type === 'voice') {
      return el('div', { className: 'ft-bubble-voice' },
        el('div', { className: 'ft-voice-bar', textContent: `((•)) ${m.duration || '5"'}` }),
        m.content ? el('div', { className: 'ft-voice-text', textContent: m.content }) : null,
      );
    }
    if (m.type === 'location') {
      return el('div', { className: 'ft-bubble-card' },
        el('div', { className: 'ft-bubble-card-title', textContent: `📍 ${m.content || '定位'}` }),
        m.note ? el('div', { className: 'ft-muted', textContent: m.note }) : null,
      );
    }
    if (m.type === 'redpacket') {
      return el('div', { className: 'ft-bubble-redpacket' },
        el('div', { className: 'ft-rp-title', textContent: `🧧 红包 ¥${m.amount || '0.00'}` }),
        el('div', { className: 'ft-rp-note', textContent: m.note || '恭喜发财，大吉大利' }),
      );
    }
    if (m.type === 'transfer') {
      return el('div', { className: 'ft-bubble-transfer' },
        el('div', { className: 'ft-rp-title', textContent: `💸 转账 ¥${m.amount || '0.00'}` }),
        el('div', { className: 'ft-rp-note', textContent: m.note || '转账备注' }),
      );
    }
    if (m.type === 'call') {
      return el('div', { className: 'ft-bubble-call', textContent: `📞 ${m.note || '通话时长'} ${m.duration || '00:30'}` });
    }
    return el('div', { className: 'ft-bubble-text', textContent: m.content });
  }

  renderFoundDetail() {
    const chat = this.state.foundPhone.find(x => x.id === this.activeId);
    if (!chat) { this.view = 'list'; return this.renderFoundList(); }

    const stream = el('div', { className: 'ft-chat-stream' });
    if (!(chat.messages || []).length) {
      stream.append(el('div', { className: 'ft-empty', textContent: '还没有消息气泡，在下方切换身份手写一条，或点「AI 续聊」吧！' }));
    }
    for (const m of (chat.messages || [])) {
      const isRight = m.senderRole === 'user';
      const row = el('div', { className: `ft-msg-row ${isRight ? 'is-right' : 'is-left'} role-${m.senderRole}` },
        el('div', { className: 'ft-msg-sender', textContent: `${m.senderName}${m.time ? ` · ${m.time}` : ''}` }),
        el('button', {
          type: 'button',
          className: `ft-bubble type-${m.type} ${isRight ? 'is-user' : (m.senderRole === 'other' ? 'is-other' : 'is-char')}`,
          title: '点击编辑这条气泡',
          onclick: () => {
            this.editingMsgId = this.editingMsgId === m.id ? null : m.id;
            this.renderBody();
          },
        }, this.renderFoundBubbleContent(m)),
      );
      stream.append(row);

      if (this.editingMsgId === m.id) {
        const draft = { ...m };
        const roleSel = el('select', { className: 'ft-select-sm' },
          el('option', { value: 'user', textContent: `我 (${chat.userName})` }),
          el('option', { value: 'char', textContent: `角色 (${chat.charName})` }),
          el('option', { value: 'other', textContent: `其他 (${chat.otherName})` }),
        );
        setSelectValue(roleSel, draft.senderRole);
        roleSel.addEventListener('change', () => {
          draft.senderRole = roleSel.value;
          draft.senderName = draft.senderRole === 'user' ? chat.userName : (draft.senderRole === 'char' ? chat.charName : chat.otherName);
        });

        const typeSel = el('select', { className: 'ft-select-sm' },
          ...Object.entries(MSG_TYPE_LABELS).map(([k, lbl]) => el('option', { value: k, textContent: lbl })),
        );
        setSelectValue(typeSel, draft.type);
        typeSel.addEventListener('change', () => { draft.type = typeSel.value; });

        const contentIn = el('textarea', { className: 'ft-textarea', rows: 2, placeholder: '文字/照片描述/语音转写/地点' });
        contentIn.value = draft.content || '';
        contentIn.addEventListener('input', () => { draft.content = contentIn.value; });

        const amountIn = el('input', { className: 'ft-input', type: 'text', value: draft.amount || '', placeholder: '金额（红包/转账）' });
        amountIn.addEventListener('input', () => { draft.amount = amountIn.value; });

        const noteIn = el('input', { className: 'ft-input', type: 'text', value: draft.note || '', placeholder: '备注/祝福语/通话状态' });
        noteIn.addEventListener('input', () => { draft.note = noteIn.value; });

        const durIn = el('input', { className: 'ft-input', type: 'text', value: draft.duration || '', placeholder: '时长（语音如 6" / 通话 03:12）' });
        durIn.addEventListener('input', () => { draft.duration = durIn.value; });

        stream.append(el('div', { className: 'ft-inline-editor' },
          el('div', { className: 'ft-field-tools' }, roleSel, typeSel),
          contentIn,
          el('div', { className: 'ft-grid-2' }, amountIn, durIn),
          noteIn,
          el('div', { className: 'ft-wrap-btns' },
            el('button', {
              type: 'button',
              className: 'ft-primary-btn',
              textContent: '保存修改',
              onclick: () => {
                this.state = updateFoundMessage(this.state, chat.id, m.id, draft);
                this.persistState();
                this.editingMsgId = null;
                this.notify('气泡已更新', 'success');
                this.renderBody();
              },
            }),
            el('button', {
              type: 'button',
              className: 'ft-chip-btn ft-danger',
              textContent: '删除气泡',
              onclick: () => {
                this.state = deleteFoundMessage(this.state, chat.id, m.id);
                this.persistState();
                this.editingMsgId = null;
                this.renderBody();
              },
            }),
            el('button', { type: 'button', className: 'ft-chip-btn', textContent: '取消', onclick: () => { this.editingMsgId = null; this.renderBody(); } }),
          ),
        ));
      }
    }

    const roleBar = el('div', { className: 'ft-wrap-btns' });
    const renderRoleBar = () => {
      roleBar.innerHTML = '';
      for (const [r, lbl] of [['user', `以「${chat.userName}」发送`], ['char', `以「${chat.charName}」发送`], ['other', `以「${chat.otherName}」发送`]]) {
        roleBar.append(el('button', {
          type: 'button',
          className: `ft-seg-btn ${this.composeRole === r ? 'is-active' : ''}`,
          textContent: lbl,
          onclick: () => { this.composeRole = r; renderRoleBar(); },
        }));
      }
    };
    renderRoleBar();

    const typeSel = el('select', { className: 'ft-select-sm' },
      ...Object.entries(MSG_TYPE_LABELS).map(([k, lbl]) => el('option', { value: k, textContent: lbl })),
    );
    setSelectValue(typeSel, this.composeType);
    typeSel.addEventListener('change', () => { this.composeType = typeSel.value; });

    const textIn = el('input', { className: 'ft-input', type: 'text', placeholder: '输入内容（红包/转账填金额，如 88.00）…' });
    const addBubble = () => {
      const val = textIn.value.trim();
      if (!val) return;
      const isMoney = this.composeType === 'redpacket' || this.composeType === 'transfer';
      const isCall = this.composeType === 'call';
      const senderName = this.composeRole === 'user' ? chat.userName : (this.composeRole === 'char' ? chat.charName : chat.otherName);
      this.state = appendFoundMessages(this.state, chat.id, [{
        senderRole: this.composeRole,
        senderName,
        type: this.composeType,
        content: isMoney || isCall ? '' : val,
        amount: isMoney ? val : '',
        duration: isCall ? val : (this.composeType === 'voice' ? '5"' : ''),
        note: isCall ? '通话时长' : (isMoney ? '心意' : ''),
        time: formatTimeShort(Date.now()).slice(-5),
      }]).state;
      this.persistState();
      textIn.value = '';
      this.renderBody();
    };

    this.bodyEl.append(
      el('div', { className: 'ft-section-head' },
        el('button', { type: 'button', className: 'ft-chip-btn', textContent: '← 返回列表', onclick: () => { this.view = 'list'; this.editingMsgId = null; this.renderBody(); } }),
        el('div', { className: 'ft-section-title', textContent: chat.title }),
        el('button', {
          type: 'button',
          className: 'ft-chip-btn ft-danger',
          textContent: '删除',
          onclick: () => {
            this.state = deleteTheaterItem(this.state, 'foundPhone', chat.id);
            this.persistState();
            this.view = 'list';
            this.render();
          },
        }),
      ),
      el('div', { className: 'ft-tip', textContent: '💡 点击任意气泡即可编辑文字 / 金额 / 备注 / 语音时长或切换发言身份' }),
      stream,
      el('div', { className: 'ft-composer' },
        roleBar,
        el('div', { className: 'ft-continue-bar' },
          typeSel,
          textIn,
          el('button', { type: 'button', className: 'ft-chip-btn', textContent: '添加', onclick: addBubble }),
          el('button', {
            type: 'button',
            className: 'ft-primary-btn',
            textContent: 'AI 续聊',
            onclick: () => this.runWithBusy('正在续写聊天体…', async () => {
              const apiConfig = await resolveTheaterApiConfig({ account: this.account, scopeKey: this.scopeKey, storage: this.storage, preference: this.apiPreference });
              const raw = await generateFoundPhoneChat({
                apiConfig,
                title: chat.title,
                userName: chat.userName,
                charName: chat.charName,
                otherName: chat.otherName,
                charDesc: this.hostCtx?.charDesc || '',
                premise: chat.premise,
                style: chat.style,
                msgCount: 8,
                existingMessages: chat.messages || [],
                fetchImpl: this.fetchImpl,
              });
              this.state = appendFoundMessages(this.state, chat.id, raw.messages).state;
              this.persistState();
              this.notify(`已续写 ${raw.messages.length} 条气泡`, 'success');
            }),
          }),
        ),
      ),
    );
  }

  // ==================== BACKUP ====================

  exportBackup() {
    const json = exportTheaterBundle(this.state, this.presets, this.scopeKey);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = el('a', { href: url, download: `csy-fanfic-theater-${new Date().toISOString().slice(0, 10)}.json` });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    this.notify('已导出同人剧场备份 JSON', 'success');
  }

  triggerImport() {
    const input = el('input', { type: 'file', accept: 'application/json,.json' });
    input.addEventListener('change', async () => {
      const file = input.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const res = importTheaterBundle(text);
        this.state = {
          version: 1,
          forum: [...res.data.forum, ...(this.state.forum || [])],
          ao3: [...res.data.ao3, ...(this.state.ao3 || [])],
          foundPhone: [...res.data.foundPhone, ...(this.state.foundPhone || [])],
        };
        this.persistState();
        if (res.presets) {
          this.presets = {
            version: 1,
            setting: [...(res.presets.setting || []), ...(this.presets.setting || [])],
            style: [...(res.presets.style || []), ...(this.presets.style || [])],
          };
          this.persistPresets();
        }
        this.notify(`导入成功：论坛 ${res.counts.forum} / AO3 ${res.counts.ao3} / 捡手机 ${res.counts.foundPhone}`, 'success');
        this.render();
      } catch (err) {
        this.notify(err.message || '导入失败', 'error');
      }
    });
    input.click();
  }
}
