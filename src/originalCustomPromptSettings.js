import { o as toEsm } from '../original/assets/rolldown-runtime-CMxvf4Kt.js';
import { t as reactMod } from '../original/assets/react-ICqv4BO6.js';
import { t as jsxMod } from '../original/assets/jsx-runtime-DDrWIXeu.js';

const React = toEsm(reactMod(), 1);
const { jsx, jsxs } = toEsm(jsxMod(), 1);

const MODES = [
    { id: 'system_append', label: '系统尾注（推荐）', hint: '追加到系统提示词末尾，保留原版记忆与互动格式' },
    { id: 'system_prepend', label: '系统开头', hint: '插在系统提示词最前，最高优先级定调' },
    { id: 'depth0_post', label: '破甲后置 (Depth 0)', hint: '紧贴最新对话末尾注入，强力压制拒答与 AI 味' },
    { id: 'system_override', label: '强力覆写', hint: '替换原版默认规则，仅保留你的 Prompt 与线下剧情参考' },
];

function resolvePromptBridge() {
    const direct = globalThis.__csyStCustomPromptSettings;
    if (direct && typeof direct.get === 'function' && typeof direct.save === 'function') {
        return direct;
    }
    try {
        const env = globalThis.window?.frameElement?.__csyStEnvironment;
        if (env && typeof env.getCustomPromptSettings === 'function' && typeof env.saveCustomPromptSettings === 'function') {
            return { get: env.getCustomPromptSettings, save: env.saveCustomPromptSettings };
        }
    } catch {
        // ignore cross-frame access errors
    }
    return null;
}

function downloadJson(filename, obj) {
    const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function copyText(text) {
    if (!text) return false;
    try {
        if (navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(text);
            return true;
        }
    } catch {}
    try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', 'true');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
        return true;
    } catch {
        return false;
    }
}

function NativePromptViewer({ nativePrompt, nativeChar, onLoadToEditor, onNotice }) {
    const [open, setOpen] = React.useState(false);
    const hasNative = Boolean(nativePrompt && nativePrompt.trim());

    return jsxs('div', {
        className: 'rounded-xl border border-slate-200/80 bg-slate-50/90 p-3 space-y-2',
        children: [
            jsxs('div', {
                className: 'flex items-center justify-between gap-2',
                children: [
                    jsxs('div', {
                        className: 'min-w-0',
                        children: [
                            jsx('div', { className: 'text-xs font-bold text-slate-700', children: '查看小手机原生 Prompt' }),
                            jsx('div', {
                                className: 'text-[10px] text-slate-400 truncate',
                                children: hasNative
                                    ? `已自动抓取${nativeChar ? `「${nativeChar}」的` : ''}真实原生 Prompt（共 ${nativePrompt.length} 字）`
                                    : '发一条聊天消息后会自动抓取当前真实原生 Prompt',
                            }),
                        ],
                    }),
                    jsx('button', {
                        type: 'button',
                        onClick: () => setOpen(v => !v),
                        className: 'px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-medium text-slate-600 shrink-0',
                        children: open ? '收起 ▲' : '查看 ▼',
                    }),
                ],
            }),
            open ? (hasNative
                ? jsxs('div', {
                    className: 'space-y-2 pt-1',
                    children: [
                        jsx('textarea', {
                            readOnly: true,
                            value: nativePrompt,
                            rows: 8,
                            className: 'w-full rounded-xl border border-slate-200 bg-white p-2.5 text-[11px] font-mono text-slate-600 leading-relaxed outline-none resize-y',
                        }),
                        jsxs('div', {
                            className: 'flex items-center gap-2 flex-wrap',
                            children: [
                                jsx('button', {
                                    type: 'button',
                                    onClick: async () => {
                                        const ok = await copyText(nativePrompt);
                                        onNotice?.(ok ? '已复制原生 Prompt 全文' : '复制失败，请手动全选复制');
                                    },
                                    className: 'px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-600 text-[11px] font-medium',
                                    children: '复制原文',
                                }),
                                jsx('button', {
                                    type: 'button',
                                    onClick: () => {
                                        onLoadToEditor?.(nativePrompt);
                                        setOpen(false);
                                    },
                                    className: 'px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-[11px] font-bold',
                                    children: '一键载入编辑器直接修改（强力覆写）',
                                }),
                            ],
                        }),
                    ],
                })
                : jsx('div', {
                    className: 'text-[11px] text-slate-400 leading-relaxed bg-white/80 rounded-xl p-2.5 border border-slate-100',
                    children: '还没有抓到原生 Prompt 哦~ 回到聊天界面随便给角色发一句消息（让小手机发一次真实请求），再点回这里就能看到 100% 真实的原生 System Prompt 全文，并一键载入直接修改！',
                })) : null,
        ],
    });
}

function PromptPresetEditor({ initial, nativePrompt = '', saving, onCancel, onSave }) {
    const [name, setName] = React.useState(initial?.name || '');
    const [mode, setMode] = React.useState(initial?.mode || 'system_append');
    const [content, setContent] = React.useState(initial?.content || '');

    return jsxs('div', {
        className: 'rounded-2xl border border-indigo-200/70 bg-white/90 p-3.5 space-y-3 shadow-sm',
        children: [
            jsxs('div', {
                className: 'flex items-center justify-between',
                children: [
                    jsx('div', {
                        className: 'text-xs font-bold text-slate-700',
                        children: initial?.id ? '编辑 Prompt 预设' : '新建 Prompt 预设',
                    }),
                    jsxs('div', {
                        className: 'flex items-center gap-1.5',
                        children: [
                            nativePrompt ? jsx('button', {
                                type: 'button',
                                onClick: () => {
                                    setContent(nativePrompt);
                                    setMode('system_override');
                                    if (!name.trim()) setName('魔改原生 Prompt');
                                },
                                className: 'text-[11px] font-medium text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-lg',
                                children: '载入原生全文',
                            }) : null,
                            jsx('button', {
                                type: 'button',
                                onClick: onCancel,
                                className: 'text-xs text-slate-400 px-2 py-0.5',
                                children: '取消',
                            }),
                        ],
                    }),
                ],
            }),
            jsx('input', {
                type: 'text',
                value: name,
                maxLength: 60,
                placeholder: '预设名称（例如：活人破甲 · 强口语）',
                onChange: e => setName(e.target.value),
                className: 'w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 outline-none focus:border-indigo-400',
            }),
            jsxs('div', {
                className: 'space-y-1',
                children: [
                    jsx('div', { className: 'text-[11px] font-medium text-slate-500', children: '注入位置与模式' }),
                    jsx('select', {
                        value: mode,
                        onChange: e => setMode(e.target.value),
                        className: 'w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 outline-none focus:border-indigo-400',
                        children: MODES.map(m => jsx('option', { value: m.id, children: m.label }, m.id)),
                    }),
                    jsx('div', {
                        className: 'text-[10px] text-slate-400 leading-relaxed',
                        children: MODES.find(m => m.id === mode)?.hint || '',
                    }),
                ],
            }),
            jsxs('div', {
                className: 'space-y-1',
                children: [
                    jsxs('div', {
                        className: 'flex items-center justify-between text-[11px] text-slate-500',
                        children: [
                            jsx('span', { children: 'Prompt 正文' }),
                            jsx('span', { className: 'text-[10px] text-slate-400', children: '支持 {{char}} / {{user}}' }),
                        ],
                    }),
                    jsx('textarea', {
                        value: content,
                        rows: 6,
                        placeholder: '在这里写入你的自定义聊天 Prompt / 破甲词 / 活人语气要求…',
                        onChange: e => setContent(e.target.value),
                        className: 'w-full rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-700 leading-relaxed outline-none focus:border-indigo-400 resize-y',
                    }),
                ],
            }),
            jsxs('div', {
                className: 'flex gap-2 justify-end',
                children: [
                    jsx('button', {
                        type: 'button',
                        onClick: onCancel,
                        className: 'px-3 py-1.5 rounded-xl bg-slate-100 text-slate-600 text-xs font-medium',
                        children: '取消',
                    }),
                    jsx('button', {
                        type: 'button',
                        disabled: saving || !name.trim() || !content.trim(),
                        onClick: () => onSave({ id: initial?.id || '', name: name.trim(), mode, content }),
                        className: 'px-4 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-bold disabled:opacity-40',
                        children: saving ? '保存中…' : '保存预设',
                    }),
                ],
            }),
        ],
    });
}

/**
 * Full settings panel (Settings → 自定义聊天 Prompt)
 */
export default function TavernCustomPromptSettings() {
    const [data, setData] = React.useState(null);
    const [saving, setSaving] = React.useState(false);
    const [notice, setNotice] = React.useState('');
    const [errorText, setErrorText] = React.useState('');
    const [editing, setEditing] = React.useState(null);
    const fileInputRef = React.useRef(null);

    const load = React.useCallback(() => {
        let active = true;
        setErrorText('');
        const api = resolvePromptBridge();
        if (!api) {
            setErrorText('检测到浏览器缓存了旧版扩展脚本，请刷新酒馆页面后再打开小手机。');
            return () => { active = false; };
        }
        Promise.resolve().then(() => api.get())
            .then(res => { if (active && res && typeof res === 'object') setData(res); })
            .catch(err => { if (active) setErrorText(err?.message || '读取自定义 Prompt 设置失败'); });
        return () => { active = false; };
    }, []);

    React.useEffect(() => load(), [load]);

    const update = async (patch, successMsg = '已保存') => {
        const api = resolvePromptBridge();
        if (!api) return;
        setSaving(true);
        setNotice('');
        try {
            const next = await Promise.resolve().then(() => api.save(patch));
            if (next && typeof next === 'object') setData(next);
            setNotice(successMsg);
        } catch (err) {
            setNotice(err?.message || '保存失败');
        } finally {
            setSaving(false);
        }
    };

    const handleImportFile = async e => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
            const parsed = JSON.parse(await file.text());
            const list = Array.isArray(parsed)
                ? parsed
                : (Array.isArray(parsed?.presets) ? parsed.presets : (parsed?.content ? [parsed] : []));
            if (!list.length) throw new Error('JSON 里没有找到可用的 Prompt 预设');
            await update({ importPresets: list }, `已导入 ${list.length} 套预设`);
        } catch (err) {
            setNotice(err?.message || '导入失败：请检查 JSON 格式');
        } finally {
            e.target.value = '';
        }
    };

    if (!data) {
        return jsxs('div', {
            className: 'bg-white/70 backdrop-blur-sm rounded-2xl p-5 text-center text-sm text-slate-500 border border-white/50 space-y-3',
            children: [
                jsx('div', { children: errorText || '正在读取自定义 Prompt 设置…' }),
                errorText ? jsx('button', {
                    type: 'button',
                    onClick: load,
                    className: 'px-4 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-medium',
                    children: '重新加载',
                }) : null,
            ],
        });
    }

    const presets = Array.isArray(data.presets) ? data.presets : [];

    return jsxs('div', {
        className: 'space-y-4 pb-6',
        children: [
            // Global settings
            jsxs('div', {
                className: 'bg-white/75 backdrop-blur-sm rounded-2xl px-4 py-3.5 shadow-sm border border-white/60 space-y-3',
                children: [
                    jsxs('div', {
                        className: 'space-y-1.5',
                        children: [
                            jsx('div', { className: 'text-sm font-semibold text-slate-700', children: '全局默认聊天 Prompt' }),
                            jsx('div', { className: 'text-xs text-slate-400', children: '未单独指定的角色都会使用这里的预设；单个角色可在「聊天设置」中独立覆盖或关闭。' }),
                            jsx('select', {
                                value: data.globalPresetId || '',
                                disabled: saving,
                                onChange: e => update({ globalPresetId: e.target.value }, '已切换全局默认 Prompt'),
                                className: 'w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700',
                                children: [
                                    jsx('option', { value: '', children: '不使用（保留小手机原生 Prompt）' }, '__none__'),
                                    ...presets.map(p => jsx('option', { value: p.id, children: `${p.name}（${MODES.find(m => m.id === p.mode)?.label || p.mode}）` }, p.id)),
                                ],
                            }),
                        ],
                    }),
                    jsxs('label', {
                        className: 'flex items-center justify-between gap-3 pt-2 border-t border-slate-100 cursor-pointer',
                        children: [
                            jsxs('div', {
                                children: [
                                    jsx('div', { className: 'text-sm font-medium text-slate-700', children: '同步应用到楼层主动发消息' }),
                                    jsx('div', { className: 'text-xs text-slate-400 mt-0.5', children: '开启后，角色在酒馆楼层结束后主动发消息也会套用同一套 Prompt' }),
                                ],
                            }),
                            jsx('input', {
                                type: 'checkbox',
                                checked: data.applyToProactive !== false,
                                disabled: saving,
                                onChange: e => update({ applyToProactive: e.target.checked }),
                                className: 'w-4 h-4 accent-indigo-600 shrink-0',
                            }),
                        ],
                    }),
                ],
            }),

            // Native Prompt Inspector
            jsx(NativePromptViewer, {
                nativePrompt: data.lastNativePrompt || '',
                nativeChar: data.lastNativePromptChar || '',
                onNotice: setNotice,
                onLoadToEditor: raw => setEditing({ id: '', name: '魔改原生 Prompt', mode: 'system_override', content: raw }),
            }),

            // Presets library header + actions
            jsxs('div', {
                className: 'bg-white/75 backdrop-blur-sm rounded-2xl px-4 py-3.5 shadow-sm border border-white/60 space-y-3',
                children: [
                    jsxs('div', {
                        className: 'flex items-center justify-between gap-2 flex-wrap',
                        children: [
                            jsx('div', { className: 'text-sm font-semibold text-slate-700', children: `我的 Prompt 预设库（${presets.length}）` }),
                            jsxs('div', {
                                className: 'flex items-center gap-1.5',
                                children: [
                                    jsx('input', { ref: fileInputRef, type: 'file', accept: '.json,application/json', className: 'hidden', onChange: handleImportFile }),
                                    jsx('button', {
                                        type: 'button',
                                        onClick: () => fileInputRef.current?.click(),
                                        className: 'px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 text-[11px] font-medium',
                                        children: '导入',
                                    }),
                                    presets.length > 0 ? jsx('button', {
                                        type: 'button',
                                        onClick: () => downloadJson('csy-st-custom-prompts.json', { version: 1, presets }),
                                        className: 'px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 text-[11px] font-medium',
                                        children: '导出',
                                    }) : null,
                                    jsx('button', {
                                        type: 'button',
                                        onClick: () => setEditing({ id: '', name: '', mode: 'system_append', content: '' }),
                                        className: 'px-3 py-1 rounded-lg bg-indigo-600 text-white text-[11px] font-bold',
                                        children: '+ 新建',
                                    }),
                                ],
                            }),
                        ],
                    }),
                    editing ? jsx(PromptPresetEditor, {
                        initial: editing,
                        nativePrompt: data.lastNativePrompt || '',
                        saving,
                        onCancel: () => setEditing(null),
                        onSave: async preset => {
                            await update({ upsertPreset: preset }, '预设已保存');
                            setEditing(null);
                        },
                    }) : null,
                    presets.length === 0 && !editing
                        ? jsx('div', { className: 'text-xs text-slate-400 py-4 text-center', children: '还没有保存自定义 Prompt，点右上角「+ 新建」写一套属于你的破甲/活人提示词吧~' })
                        : jsxs('div', {
                            className: 'space-y-2',
                            children: presets.map(p => jsxs('div', {
                                className: `rounded-xl border p-3 space-y-1.5 ${data.globalPresetId === p.id ? 'border-indigo-300 bg-indigo-50/40' : 'border-slate-100 bg-white/85'}`,
                                children: [
                                    jsxs('div', {
                                        className: 'flex items-center justify-between gap-2',
                                        children: [
                                            jsxs('div', {
                                                className: 'flex items-center gap-1.5 min-w-0',
                                                children: [
                                                    jsx('span', { className: 'text-xs font-bold text-slate-800 truncate', children: p.name }),
                                                    jsx('span', { className: 'text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 shrink-0', children: MODES.find(m => m.id === p.mode)?.label || p.mode }),
                                                    data.globalPresetId === p.id ? jsx('span', { className: 'text-[10px] px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-700 shrink-0', children: '全局生效中' }) : null,
                                                ],
                                            }),
                                            jsxs('div', {
                                                className: 'flex items-center gap-1 shrink-0',
                                                children: [
                                                    jsx('button', {
                                                        type: 'button',
                                                        onClick: () => setEditing(p),
                                                        className: 'px-2 py-0.5 rounded-lg bg-slate-100 text-slate-600 text-[11px]',
                                                        children: '编辑',
                                                    }),
                                                    jsx('button', {
                                                        type: 'button',
                                                        disabled: saving,
                                                        onClick: () => update({ deletePresetId: p.id }, '预设已删除'),
                                                        className: 'px-2 py-0.5 rounded-lg bg-rose-50 text-rose-600 text-[11px]',
                                                        children: '删除',
                                                    }),
                                                ],
                                            }),
                                        ],
                                    }),
                                    jsx('div', {
                                        className: 'text-[11px] text-slate-400 line-clamp-2 whitespace-pre-wrap break-words',
                                        children: p.content,
                                    }),
                                ],
                            }, p.id)),
                        }),
                ],
            }),

            notice ? jsx('div', { className: 'text-center text-xs text-indigo-600 font-medium', children: notice }) : null,
        ],
    });
}

/**
 * Compact per-character selector + inline preset creator/editor embedded directly inside Chat Settings modal.
 */
export function ChatSettingsPromptSection({ charId = '', charName = '' } = {}) {
    const [data, setData] = React.useState(null);
    const [saving, setSaving] = React.useState(false);
    const [notice, setNotice] = React.useState('');
    const [managing, setManaging] = React.useState(false);
    const [editing, setEditing] = React.useState(null);

    const [loadErr, setLoadErr] = React.useState('');

    const load = React.useCallback(() => {
        let active = true;
        setLoadErr('');
        const api = resolvePromptBridge();
        if (!api) {
            setLoadErr('检测到旧版缓存脚本，请刷新酒馆页面后重试。');
            return () => { active = false; };
        }
        Promise.resolve().then(() => api.get(charId))
            .then(res => { if (active && res && typeof res === 'object') setData(res); })
            .catch(err => { if (active) setLoadErr(err?.message || '读取自定义 Prompt 失败'); });
        return () => { active = false; };
    }, [charId]);

    React.useEffect(() => load(), [load]);

    const update = async (patch, msg = '已生效') => {
        const api = resolvePromptBridge();
        if (!api) return;
        setSaving(true);
        setNotice('');
        try {
            const next = await Promise.resolve().then(() => api.save({ ...patch, charId }));
            if (next && typeof next === 'object') setData(next);
            setNotice(msg);
        } catch (err) {
            setNotice(err?.message || '保存失败');
        } finally {
            setSaving(false);
        }
    };

    if (!data) {
        return jsxs('div', {
            className: 'pt-2 border-t border-slate-100 space-y-1',
            children: [
                jsx('label', { className: 'text-xs font-bold text-slate-400 uppercase block', children: '自定义聊天 Prompt' }),
                jsx('p', { className: 'text-[10px] text-slate-400', children: loadErr || '正在读取自定义 Prompt 设置…' }),
            ],
        });
    }

    const presets = Array.isArray(data.presets) ? data.presets : [];
    const currentBinding = data.charBinding || '__inherit__';
    const globalPreset = presets.find(p => p.id === data.globalPresetId);

    return jsxs('div', {
        className: 'pt-2 border-t border-slate-100 space-y-2.5',
        children: [
            jsxs('div', {
                className: 'flex items-center justify-between gap-2',
                children: [
                    jsx('label', { className: 'text-xs font-bold text-slate-400 uppercase', children: '自定义聊天 Prompt' }),
                    jsx('button', {
                        type: 'button',
                        onClick: () => { setManaging(v => !v); setEditing(null); },
                        className: 'text-[11px] font-bold text-indigo-500 px-2 py-0.5 rounded-lg bg-slate-100',
                        children: managing ? '收起管理' : `管理预设 (${presets.length})`,
                    }),
                ],
            }),
            jsx('select', {
                value: currentBinding,
                disabled: saving,
                onChange: e => update({ setCharBinding: { charId, value: e.target.value } }, '已更新当前角色 Prompt'),
                className: 'w-full rounded-xl border border-slate-200 bg-slate-100 px-3 py-2 text-xs text-slate-700 outline-none',
                children: [
                    jsx('option', {
                        value: '__inherit__',
                        children: globalPreset ? `跟随全局（${globalPreset.name}）` : '跟随全局（当前未设置，用原生）',
                    }, '__inherit__'),
                    jsx('option', { value: '__off__', children: '本角色禁用自定义（强制原生）' }, '__off__'),
                    ...presets.map(p => jsx('option', {
                        value: p.id,
                        children: `专属：${p.name}（${MODES.find(m => m.id === p.mode)?.label || p.mode}）`,
                    }, p.id)),
                ],
            }),
            jsx('p', {
                className: 'text-[10px] text-slate-400 leading-relaxed',
                children: `可为 ${charName || '当前角色'} 单独指定破甲/文风 Prompt，或跟随全局设置。`,
            }),
            managing ? jsxs('div', {
                className: 'space-y-2 pt-1',
                children: [
                    jsx(NativePromptViewer, {
                        nativePrompt: data.lastNativePrompt || '',
                        nativeChar: data.lastNativePromptChar || '',
                        onNotice: setNotice,
                        onLoadToEditor: raw => setEditing({ id: '', name: `${charName || '原生'}魔改 Prompt`, mode: 'system_override', content: raw }),
                    }),
                    jsxs('div', {
                        className: 'flex items-center justify-between gap-2',
                        children: [
                            jsx('span', { className: 'text-[11px] font-medium text-slate-400', children: '预设列表（全局共享）' }),
                            jsx('button', {
                                type: 'button',
                                onClick: () => setEditing({ id: '', name: '', mode: 'system_append', content: '' }),
                                className: 'px-2.5 py-1 rounded-lg bg-primary text-white text-[11px] font-bold',
                                children: '+ 新建预设',
                            }),
                        ],
                    }),
                    editing ? jsx(PromptPresetEditor, {
                        initial: editing,
                        nativePrompt: data.lastNativePrompt || '',
                        saving,
                        onCancel: () => setEditing(null),
                        onSave: async preset => {
                            await update({ upsertPreset: preset, bindNewToCharId: !preset.id && charId ? charId : '' }, '已保存并应用');
                            setEditing(null);
                        },
                    }) : null,
                    presets.length === 0 && !editing
                        ? jsx('div', { className: 'text-[11px] text-slate-400 py-2 text-center', children: '暂无预设，点「+ 新建预设」写一套吧~' })
                        : presets.map(p => jsxs('div', {
                            className: 'rounded-xl border border-slate-200 bg-slate-100 p-2.5 flex items-center justify-between gap-2',
                            children: [
                                jsxs('div', {
                                    className: 'min-w-0 flex-1',
                                    children: [
                                        jsx('div', { className: 'text-xs font-bold text-slate-700 truncate', children: p.name }),
                                        jsx('div', { className: 'text-[10px] text-slate-400 truncate', children: `${MODES.find(m => m.id === p.mode)?.label || p.mode} · ${p.content.slice(0, 32)}` }),
                                    ],
                                }),
                                jsxs('div', {
                                    className: 'flex items-center gap-1 shrink-0',
                                    children: [
                                        jsx('button', {
                                            type: 'button',
                                            onClick: () => update({ globalPresetId: data.globalPresetId === p.id ? '' : p.id }, data.globalPresetId === p.id ? '已取消全局默认' : '已设为全局默认'),
                                            className: 'px-2 py-0.5 rounded bg-slate-200 text-slate-600 text-[10px]',
                                            children: data.globalPresetId === p.id ? '全局中' : '设全局',
                                        }),
                                        jsx('button', {
                                            type: 'button',
                                            onClick: () => setEditing(p),
                                            className: 'px-2 py-0.5 rounded bg-slate-200 text-slate-600 text-[10px]',
                                            children: '改',
                                        }),
                                        jsx('button', {
                                            type: 'button',
                                            disabled: saving,
                                            onClick: () => update({ deletePresetId: p.id }, '已删除'),
                                            className: 'px-2 py-0.5 rounded bg-rose-100 text-rose-600 text-[10px]',
                                            children: '删',
                                        }),
                                    ],
                                }),
                            ],
                        }, p.id)),
                ],
            }) : null,
            notice ? jsx('div', { className: 'text-[11px] text-indigo-500 font-medium', children: notice }) : null,
        ],
    });
}
