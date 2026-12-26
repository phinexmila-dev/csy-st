import { o as toEsm } from '../original/assets/rolldown-runtime-CMxvf4Kt.js';
import { t as reactMod } from '../original/assets/react-ICqv4BO6.js';
import { t as jsxMod } from '../original/assets/jsx-runtime-DDrWIXeu.js';

const React = toEsm(reactMod(), 1);
const { jsx, jsxs } = toEsm(jsxMod(), 1);

const SCOPE_LABELS = {
    global: '全局',
    character: '角色卡',
    preset: '预设',
};

function resolveBridge() {
    const direct = globalThis.__csyStMemorySettings;
    if (direct && typeof direct.get === 'function' && typeof direct.save === 'function') {
        let fallbackContext = direct.context;
        if (typeof fallbackContext !== 'function') {
            try {
                fallbackContext = globalThis.window?.frameElement?.__csyStEnvironment?.context;
            } catch {}
        }
        return { ...direct, context: fallbackContext };
    }
    try {
        const env = globalThis.window?.frameElement?.__csyStEnvironment;
        if (env && typeof env.getMemorySettings === 'function' && typeof env.saveMemorySettings === 'function') {
            return {
                get: env.getMemorySettings,
                save: env.saveMemorySettings,
                preview: env.previewOfflineContext,
                context: env.context,
                label: () => env.memoryLabel?.() || '自动检测',
            };
        }
    } catch {
        // ignore cross-frame access errors
    }
    return null;
}

function withTimeout(promise, ms, label) {
    let timer;
    return Promise.race([
        promise,
        new Promise((_, reject) => {
            timer = setTimeout(() => reject(new Error(label)), ms);
        }),
    ]).finally(() => clearTimeout(timer));
}

export default function TavernMemorySettings() {
    const [data, setData] = React.useState(null);
    const [saving, setSaving] = React.useState(false);
    const [notice, setNotice] = React.useState('');
    const [errorText, setErrorText] = React.useState('');
    const [showRegex, setShowRegex] = React.useState(false);
    const [showHidden, setShowHidden] = React.useState(false);
    const [showPreview, setShowPreview] = React.useState(false);
    const [previewData, setPreviewData] = React.useState(null);
    const [previewLoading, setPreviewLoading] = React.useState(false);

    const loadPreview = React.useCallback(async () => {
        const api = resolveBridge();
        if (!api || (typeof api.preview !== 'function' && typeof api.context !== 'function')) {
            setPreviewData({ text: '', error: '当前环境暂不支持预览，请彻底刷新酒馆页面。' });
            return;
        }
        setPreviewLoading(true);
        try {
            if (typeof api.preview === 'function') {
                const res = await Promise.resolve().then(() => api.preview());
                setPreviewData(res || { text: '', floorCount: 0, worldInfoCount: 0, bookUsed: false, charLength: 0 });
            } else {
                const rawText = String(await Promise.resolve().then(() => api.context()) || '');
                const floorMatches = rawText.match(/\[第\d+楼\]/g) || [];
                setPreviewData({
                    text: rawText,
                    bookUsed: rawText.includes('柏宝书') || rawText.includes('千千结') || rawText.includes('OFFLINE-book'),
                    memoryLabel: rawText.includes('千千结') ? '千千结' : rawText.includes('柏宝书') ? '柏宝书' : '酒馆楼层',
                    floorCount: floorMatches.length,
                    worldInfoCount: rawText.includes('相关世界书：') ? 1 : 0,
                    charLength: rawText.length,
                    cachedHostFallback: true,
                });
            }
        } catch (err) {
            setPreviewData({ text: '', error: err?.message || '读取预览失败' });
        } finally {
            setPreviewLoading(false);
        }
    }, []);

    const load = React.useCallback(() => {
        let active = true;
        setErrorText('');
        setNotice('');
        const api = resolveBridge();
        if (!api) {
            setErrorText('检测到浏览器缓存了旧版扩展脚本，请彻底刷新酒馆页面后再重新打开小手机。');
            return () => { active = false; };
        }
        Promise.resolve().then(() => api.get())
            .then(res => {
                if (!active) return;
                if (!res || typeof res !== 'object') {
                    setErrorText('酒馆联动返回为空，请刷新酒馆页面后重试。');
                    return;
                }
                setData(res);
            })
            .catch(err => {
                if (active) setErrorText(err?.message || '读取酒馆联动状态失败');
            });
        return () => { active = false; };
    }, []);

    React.useEffect(() => load(), [load]);

    const update = async patch => {
        const api = resolveBridge();
        if (!api) {
            setNotice('联动桥接未就绪，请刷新酒馆页面后重试');
            return;
        }
        setSaving(true);
        setNotice('');
        try {
            const next = await Promise.resolve().then(() => api.save(patch));
            if (next && typeof next === 'object') setData(next);
            setNotice('已保存');
        } catch (err) {
            setNotice(err?.message || '保存失败');
        } finally {
            setSaving(false);
        }
    };

    if (!data) {
        return jsxs('div', {
            className: 'bg-white/70 backdrop-blur-sm rounded-2xl p-5 text-center text-sm text-slate-500 border border-white/50 space-y-3',
            children: [
                jsx('div', { children: errorText || '正在读取酒馆联动状态…' }),
                errorText
                    ? jsx('button', {
                        type: 'button',
                        onClick: () => load(),
                        className: 'px-4 py-1.5 rounded-xl bg-teal-600 text-white text-xs font-medium active:scale-95 transition-transform',
                        children: '重新检测',
                    })
                    : null,
            ],
        });
    }

    const floorLabel = data.sendAllStFloors
        ? '全部可见楼层'
        : `最近 ${data.stRecentFloorsCount || 0} 楼`;
    const regexLabel = data.applyStRegex ? '已启用小手机 Regex 过滤' : '已关闭小手机 Regex 过滤';
    const mkDetailParts = [];
    if (data.myriadFloorCount > 0) mkDetailParts.push(`${data.myriadFloorCount} 楼摘要`);
    if (data.myriadCseCount > 0) mkDetailParts.push(`${data.myriadCseCount} 人物状态`);
    if (data.myriadPeopleCount > 0) mkDetailParts.push(`${data.myriadPeopleCount} 人物档案`);
    const mkDetail = mkDetailParts.length ? ` · ${mkDetailParts.join(' / ')}` : '';
    const effectiveText = data.offlineSource === 'st_native'
        ? `当前生效：酒馆原生上下文（${floorLabel}，${regexLabel}）`
        : data.baibaiHasSummary
            ? '当前生效：柏宝书（已自动检测并匹配当前存档）'
            : data.myriadHasSummary
                ? `当前生效：千千结（已自动检测并匹配当前存档${mkDetail}）`
                : data.baibaiAvailable || data.myriadAvailable
                    ? `当前生效：已检测到记忆插件（${[data.baibaiAvailable ? '柏宝书' : '', data.myriadAvailable ? '千千结' : ''].filter(Boolean).join(' / ')}），但当前存档暂无可用记忆，已自动兜底酒馆可见楼层（${data.sendAllStFloors ? '全部可见楼层' : `最近 ${data.stRecentFloorsCount || 6} 楼`}）`
                    : `当前生效：未检测到柏宝书或千千结，已自动改发酒馆可见楼层（${data.sendAllStFloors ? '全部可见楼层' : `最近 ${data.stRecentFloorsCount || 6} 楼`}）`;

    const regexScripts = Array.isArray(data.regexScripts) ? data.regexScripts : [];
    const hiddenFloors = Array.isArray(data.hiddenFloors) ? data.hiddenFloors : [];
    const hasRegexOverrides = regexScripts.some(r => r.overridden);
    const unhiddenCount = hiddenFloors.filter(h => h.unhiddenInPhone).length;

    const modeOption = (value, title, desc) => {
        const active = data.offlineSource === value;
        return jsxs('button', {
            type: 'button',
            disabled: saving,
            onClick: () => update({ offlineSource: value }),
            className: `w-full text-left rounded-2xl p-4 border transition-all active:scale-[0.99] ${
                active
                    ? 'bg-teal-50/80 border-teal-400/70 shadow-sm'
                    : 'bg-white/60 border-white/60 hover:bg-white/80'
            }`,
            children: [
                jsxs('div', {
                    className: 'flex items-center justify-between gap-3',
                    children: [
                        jsx('span', { className: 'text-sm font-medium text-slate-800', children: title }),
                        jsx('span', {
                            className: `w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                                active ? 'border-teal-500 bg-teal-500' : 'border-slate-300 bg-white'
                            }`,
                            children: active ? jsx('span', { className: 'w-1.5 h-1.5 rounded-full bg-white' }) : null,
                        }),
                    ],
                }),
                jsx('div', { className: 'text-xs text-slate-500 mt-1 leading-relaxed', children: desc }),
            ],
        });
    };

    const toggleRow = (title, desc, checked, onChange) => jsxs('label', {
        className: 'flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1 cursor-pointer',
        children: [
            jsxs('div', {
                className: 'min-w-0',
                children: [
                    jsx('div', { className: 'text-sm font-medium text-slate-700', children: title }),
                    jsx('div', { className: 'text-xs text-slate-400 mt-0.5', children: desc }),
                ],
            }),
            jsx('input', {
                type: 'checkbox',
                checked,
                disabled: saving,
                onChange: e => onChange(e.target.checked),
                className: 'w-4 h-4 accent-teal-600 shrink-0',
            }),
        ],
    });

    return jsxs('div', {
        className: 'space-y-4',
        children: [
            // Live status card
            jsxs('div', {
                className: 'bg-white/70 backdrop-blur-sm rounded-2xl p-4 shadow-sm border border-white/60 space-y-1.5',
                children: [
                    jsxs('div', {
                        className: 'flex items-center justify-between gap-2',
                        children: [
                            jsx('span', { className: 'text-xs font-medium text-slate-400', children: '当前酒馆会话' }),
                            jsx('span', { className: 'text-xs font-medium text-teal-600 truncate', children: data.charName }),
                        ],
                    }),
                    jsx('div', { className: 'text-xs text-slate-600 leading-relaxed', children: effectiveText }),
                ],
            }),

            // Source selector (Two-way choice)
            jsxs('div', {
                className: 'space-y-2',
                children: [
                    jsx('div', { className: 'text-xs font-medium text-slate-500 px-1', children: '线下记忆来源（二选一）' }),
                    modeOption(
                        'baibai',
                        '自动检测记忆插件（柏宝书 / 千千结）+ 实时楼层',
                        '自动识别当前酒馆已启用并匹配本存档的记忆插件（优先柏宝书，其次千千结），均未启用时自动兜底可见楼层（楼层数填 0 则仅发记忆插件）。',
                    ),
                    modeOption(
                        'st_native',
                        '酒馆楼层（原生上下文 + Regex）',
                        '直接发送酒馆当前可见楼层，支持下方独立管理小手机 Regex 与隐藏楼层。',
                    ),
                ],
            }),

            // Floor count (unlimited) & basic toggles
            jsxs('div', {
                className: 'bg-white/70 backdrop-blur-sm rounded-2xl px-4 py-3 shadow-sm border border-white/60 divide-y divide-slate-100',
                children: [
                    toggleRow(
                        '发送全部可见楼层（不限楼层数）',
                        '开启后直接附带当前存档全部可见楼层',
                        Boolean(data.sendAllStFloors),
                        v => update({ sendAllStFloors: v }),
                    ),
                    !data.sendAllStFloors
                        ? jsxs('div', {
                            className: 'flex items-center justify-between gap-3 py-3',
                            children: [
                                jsxs('div', {
                                    children: [
                                        jsx('div', { className: 'text-sm font-medium text-slate-700', children: '附带最近可见楼层数' }),
                                        jsx('div', { className: 'text-xs text-slate-400 mt-0.5', children: '自动检测记忆插件与原生模式均生效，单楼支持 20 万字；填 0 表示不附带楼层' }),
                                    ],
                                }),
                                jsx('input', {
                                    type: 'number',
                                    min: 0,
                                    step: 1,
                                    value: data.stRecentFloorsCount,
                                    disabled: saving,
                                    onChange: e => {
                                        const raw = e.target.value;
                                        if (raw === '') {
                                            setData(prev => ({ ...prev, stRecentFloorsCount: '' }));
                                            return;
                                        }
                                        const n = Math.max(0, Math.floor(Number(raw) || 0));
                                        setData(prev => ({ ...prev, stRecentFloorsCount: n }));
                                        update({ stRecentFloorsCount: n });
                                    },
                                    onBlur: () => {
                                        if (data.stRecentFloorsCount === '') {
                                            setData(prev => ({ ...prev, stRecentFloorsCount: 0 }));
                                            update({ stRecentFloorsCount: 0 });
                                        }
                                    },
                                    className: 'w-20 text-center rounded-xl border border-slate-200 bg-white px-2 py-1 text-sm text-slate-700',
                                }),
                            ],
                        })
                        : null,
                    jsxs('div', {
                        className: 'flex items-center justify-between gap-3 py-3',
                        children: [
                            jsxs('div', {
                                children: [
                                    jsx('div', { className: 'text-sm font-medium text-slate-700', children: '最近记忆摘要楼层数' }),
                                    jsx('div', { className: 'text-xs text-slate-400 mt-0.5', children: '对柏宝书与千千结均生效（默认 20；填 0 表示不附带逐楼摘要段落）' }),
                                ],
                            }),
                            jsx('input', {
                                type: 'number',
                                min: 0,
                                step: 1,
                                value: data.memorySummaryFloorsCount ?? 20,
                                disabled: saving,
                                onChange: e => {
                                    const raw = e.target.value;
                                    if (raw === '') {
                                        setData(prev => ({ ...prev, memorySummaryFloorsCount: '' }));
                                        return;
                                    }
                                    const n = Math.max(0, Math.floor(Number(raw) || 0));
                                    setData(prev => ({ ...prev, memorySummaryFloorsCount: n }));
                                    update({ memorySummaryFloorsCount: n });
                                },
                                onBlur: () => {
                                    if (data.memorySummaryFloorsCount === '') {
                                        setData(prev => ({ ...prev, memorySummaryFloorsCount: 0 }));
                                        update({ memorySummaryFloorsCount: 0 });
                                    }
                                },
                                className: 'w-20 text-center rounded-xl border border-slate-200 bg-white px-2 py-1 text-sm text-slate-700',
                            }),
                        ],
                    }),
                    toggleRow(
                        '附带酒馆世界书',
                        '读取当前生效的角色书、全局书与聊天世界书条目',
                        data.includeStWorldInfo,
                        v => update({ includeStWorldInfo: v }),
                    ),
                    toggleRow(
                        '隐藏回复中的思维链',
                        '开启则彻底剥离思维链；关闭则将思维链自动折叠收纳到 Thinking 面板，不污染正文',
                        data.stripChainOfThought,
                        v => update({ stripChainOfThought: v }),
                    ),
                ],
            }),

            // Live preview of actual injected Tavern offline context
            jsxs('div', {
                className: 'bg-white/70 backdrop-blur-sm rounded-2xl px-4 py-3 shadow-sm border border-white/60 space-y-2',
                children: [
                    jsxs('div', {
                        className: 'flex items-center justify-between gap-2',
                        children: [
                            jsxs('div', {
                                className: 'min-w-0',
                                children: [
                                    jsx('div', { className: 'text-sm font-medium text-slate-700', children: '预览实际读到的酒馆正文' }),
                                    jsx('div', { className: 'text-xs text-slate-400 mt-0.5', children: '直接查看小手机发给 AI 的真实线下剧情与字数，排查是否被正则切空' }),
                                ],
                            }),
                            jsxs('div', {
                                className: 'flex items-center gap-1.5 shrink-0',
                                children: [
                                    showPreview ? jsx('button', {
                                        type: 'button',
                                        disabled: previewLoading,
                                        onClick: () => loadPreview(),
                                        className: 'px-2.5 py-1 rounded-lg bg-teal-50 text-teal-700 text-xs font-medium',
                                        children: previewLoading ? '刷新中…' : '刷新',
                                    }) : null,
                                    jsx('button', {
                                        type: 'button',
                                        onClick: () => {
                                            const next = !showPreview;
                                            setShowPreview(next);
                                            if (next) loadPreview();
                                        },
                                        className: 'px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 text-xs font-medium',
                                        children: showPreview ? '收起 ▲' : '预览 ▼',
                                    }),
                                ],
                            }),
                        ],
                    }),
                    showPreview ? jsxs('div', {
                        className: 'space-y-2 pt-1',
                        children: [
                            previewData ? jsxs('div', {
                                className: 'flex flex-wrap gap-1.5 text-[11px]',
                                children: [
                                    jsx('span', {
                                        className: `px-2 py-0.5 rounded-full ${previewData.bookUsed ? 'bg-teal-100 text-teal-700' : 'bg-slate-100 text-slate-500'}`,
                                        children: previewData.bookUsed ? `${previewData.memoryLabel || '记忆插件'}已接入` : '仅楼层上下文',
                                    }),
                                    jsx('span', {
                                        className: 'px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700',
                                        children: `实时楼层 ${previewData.floorCount ?? 0} 楼`,
                                    }),
                                    jsx('span', {
                                        className: 'px-2 py-0.5 rounded-full bg-amber-50 text-amber-700',
                                        children: `世界书 ${previewData.worldInfoCount ?? 0} 条`,
                                    }),
                                    jsx('span', {
                                        className: 'px-2 py-0.5 rounded-full bg-slate-100 text-slate-600',
                                        children: `共 ${previewData.charLength ?? 0} 字`,
                                    }),
                                ],
                            }) : null,
                            previewData?.error
                                ? jsx('div', { className: 'text-xs text-rose-500', children: previewData.error })
                                : jsx('textarea', {
                                    readOnly: true,
                                    rows: 9,
                                    value: previewLoading
                                        ? '正在读取当前酒馆上下文…'
                                        : (previewData?.text || '（当前没有读到任何酒馆线下正文：请检查是否打开了酒馆聊天、楼层数是否大于 0，或上方 Regex 规则是否把正文过滤空了）'),
                                    className: 'w-full rounded-xl border border-slate-200 bg-slate-50/90 p-2.5 text-[11px] font-mono text-slate-600 leading-relaxed outline-none resize-y',
                                }),
                        ],
                    }) : null,
                ],
            }),

            // Phone-independent Regex viewer & per-script toggles
            jsxs('div', {
                className: 'bg-white/70 backdrop-blur-sm rounded-2xl px-4 py-3 shadow-sm border border-white/60 space-y-2',
                children: [
                    toggleRow(
                        '小手机内启用 Regex 过滤',
                        '仅同步影响提示词的规则（已自动忽略「仅显示不修改」美化规则），不改动酒馆原开关',
                        data.applyStRegex,
                        v => update({ applyStRegex: v }),
                    ),
                    jsxs('button', {
                        type: 'button',
                        onClick: () => setShowRegex(v => !v),
                        className: 'w-full flex items-center justify-between pt-2 border-t border-slate-100 text-xs font-medium text-teal-600',
                        children: [
                            jsx('span', { children: `查看当前提示词 Regex 规则（共 ${regexScripts.length} 条）` }),
                            jsx('span', { children: showRegex ? '收起 ▲' : '展开 ▼' }),
                        ],
                    }),
                    showRegex
                        ? jsxs('div', {
                            className: 'space-y-2 pt-1',
                            children: [
                                hasRegexOverrides
                                    ? jsxs('div', {
                                        className: 'flex items-center justify-between text-xs text-slate-500 bg-slate-50/90 rounded-xl px-3 py-2',
                                        children: [
                                            jsx('span', { children: '已为小手机自定义部分规则开关（酒馆原开关未变）' }),
                                            jsx('button', {
                                                type: 'button',
                                                disabled: saving,
                                                onClick: () => update({ resetRegexOverrides: true }),
                                                className: 'text-teal-600 font-medium shrink-0 ml-2',
                                                children: '恢复跟随酒馆',
                                            }),
                                        ],
                                    })
                                    : null,
                                regexScripts.length === 0
                                    ? jsx('div', { className: 'text-xs text-slate-400 py-2 text-center', children: '当前酒馆未检测到 Regex 规则。' })
                                    : regexScripts.map(r => jsxs('div', {
                                        className: 'rounded-xl border border-slate-100 bg-white/80 p-3 space-y-1.5',
                                        children: [
                                            jsxs('div', {
                                                className: 'flex items-center justify-between gap-2',
                                                children: [
                                                    jsxs('div', {
                                                        className: 'flex items-center gap-1.5 min-w-0',
                                                        children: [
                                                            jsx('span', { className: 'text-xs font-medium text-slate-800 truncate', children: r.scriptName }),
                                                            jsx('span', {
                                                                className: 'text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 shrink-0',
                                                                children: SCOPE_LABELS[r.scope] || r.scope,
                                                            }),
                                                            jsx('span', {
                                                                className: `text-[10px] px-1.5 py-0.5 rounded shrink-0 ${r.tavernEnabled ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-400'}`,
                                                                children: r.tavernEnabled ? '酒馆开' : '酒馆关',
                                                            }),
                                                        ],
                                                    }),
                                                    jsxs('label', {
                                                        className: 'flex items-center gap-1.5 text-[11px] text-slate-600 shrink-0 cursor-pointer',
                                                        children: [
                                                            jsx('span', { children: r.phoneEnabled ? '小手机开' : '小手机关' }),
                                                            jsx('input', {
                                                                type: 'checkbox',
                                                                checked: Boolean(r.phoneEnabled),
                                                                disabled: saving || !data.applyStRegex,
                                                                onChange: e => update({ toggleRegex: { id: r.id, enabled: e.target.checked } }),
                                                                className: 'w-4 h-4 accent-teal-600',
                                                            }),
                                                        ],
                                                    }),
                                                ],
                                            }),
                                            r.findRegex
                                                ? jsx('div', {
                                                    className: 'text-[11px] font-mono text-slate-400 break-all bg-slate-50 rounded-lg px-2 py-1',
                                                    children: r.findRegex.slice(0, 140),
                                                })
                                                : null,
                                        ],
                                    }, r.id)),
                            ],
                        })
                        : null,
                ],
            }),

            // Hidden floors inspector & phone-only unhide toggles
            jsxs('div', {
                className: 'bg-white/70 backdrop-blur-sm rounded-2xl px-4 py-3 shadow-sm border border-white/60 space-y-2',
                children: [
                    jsxs('button', {
                        type: 'button',
                        onClick: () => setShowHidden(v => !v),
                        className: 'w-full flex items-center justify-between text-left',
                        children: [
                            jsxs('div', {
                                children: [
                                    jsx('div', { className: 'text-sm font-medium text-slate-700', children: `查看隐藏楼层（共 ${hiddenFloors.length} 楼）` }),
                                    jsx('div', {
                                        className: 'text-xs text-slate-400 mt-0.5',
                                        children: unhiddenCount > 0
                                            ? `已在小手机内取消隐藏 ${unhiddenCount} 楼（不影响酒馆隐藏状态）`
                                            : '查看酒馆中隐藏的楼层，可单独在小手机内取消隐藏',
                                    }),
                                ],
                            }),
                            jsx('span', { className: 'text-xs font-medium text-teal-600 shrink-0 ml-2', children: showHidden ? '收起 ▲' : '展开 ▼' }),
                        ],
                    }),
                    showHidden
                        ? jsxs('div', {
                            className: 'space-y-2 pt-2 border-t border-slate-100',
                            children: [
                                hiddenFloors.length > 0
                                    ? jsxs('div', {
                                        className: 'flex items-center justify-end gap-2 text-xs',
                                        children: [
                                            jsx('button', {
                                                type: 'button',
                                                disabled: saving,
                                                onClick: () => update({ setUnhiddenFloors: hiddenFloors.map(h => h.floor) }),
                                                className: 'px-2.5 py-1 rounded-lg bg-teal-50 text-teal-700 font-medium',
                                                children: '小手机全部取消隐藏',
                                            }),
                                            jsx('button', {
                                                type: 'button',
                                                disabled: saving,
                                                onClick: () => update({ setUnhiddenFloors: [] }),
                                                className: 'px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 font-medium',
                                                children: '全部恢复隐藏',
                                            }),
                                        ],
                                    })
                                    : null,
                                hiddenFloors.length === 0
                                    ? jsx('div', { className: 'text-xs text-slate-400 py-2 text-center', children: '当前存档没有隐藏的楼层。' })
                                    : hiddenFloors.map(h => jsxs('div', {
                                        className: `rounded-xl border p-3 space-y-1.5 ${
                                            h.unhiddenInPhone ? 'border-teal-300/70 bg-teal-50/40' : 'border-slate-100 bg-white/80'
                                        }`,
                                        children: [
                                            jsxs('div', {
                                                className: 'flex items-center justify-between gap-2',
                                                children: [
                                                    jsxs('div', {
                                                        className: 'flex items-center gap-1.5 min-w-0',
                                                        children: [
                                                            jsx('span', { className: 'text-xs font-semibold text-slate-700 shrink-0', children: `#${h.floor} 楼` }),
                                                            jsx('span', { className: 'text-xs text-slate-500 truncate', children: h.name }),
                                                        ],
                                                    }),
                                                    jsxs('label', {
                                                        className: 'flex items-center gap-1.5 text-[11px] shrink-0 cursor-pointer',
                                                        children: [
                                                            jsx('span', {
                                                                className: h.unhiddenInPhone ? 'text-teal-700 font-medium' : 'text-slate-500',
                                                                children: h.unhiddenInPhone ? '小手机已取消隐藏' : '小手机内取消隐藏',
                                                            }),
                                                            jsx('input', {
                                                                type: 'checkbox',
                                                                checked: Boolean(h.unhiddenInPhone),
                                                                disabled: saving,
                                                                onChange: e => update({ toggleUnhiddenFloor: { floor: h.floor, unhide: e.target.checked } }),
                                                                className: 'w-4 h-4 accent-teal-600',
                                                            }),
                                                        ],
                                                    }),
                                                ],
                                            }),
                                            jsx('div', {
                                                className: 'text-xs text-slate-500 leading-relaxed break-words',
                                                children: h.preview || '（空白楼层）',
                                            }),
                                        ],
                                    }, h.floor)),
                            ],
                        })
                        : null,
                ],
            }),

            notice ? jsx('div', { className: 'text-center text-xs text-teal-600', children: notice }) : null,
        ],
    });
}
