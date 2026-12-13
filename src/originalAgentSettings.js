import { o as toEsm } from '../original/assets/rolldown-runtime-CMxvf4Kt.js';
import { t as reactMod } from '../original/assets/react-ICqv4BO6.js';
import { t as jsxMod } from '../original/assets/jsx-runtime-DDrWIXeu.js';

const React = toEsm(reactMod(), 1);
const { jsx, jsxs } = toEsm(jsxMod(), 1);

function resolveAgentBridge() {
    const direct = globalThis.__csyStAgentSettings;
    if (direct && typeof direct.get === 'function' && typeof direct.save === 'function') {
        return direct;
    }
    try {
        const env = globalThis.window?.frameElement?.__csyStEnvironment;
        if (env && typeof env.getAgentSettings === 'function' && typeof env.saveAgentSettings === 'function') {
            return { get: env.getAgentSettings, save: env.saveAgentSettings };
        }
    } catch {
        // ignore cross-frame access errors
    }
    return null;
}

export default function TavernAgentSettings() {
    const [data, setData] = React.useState(null);
    const [saving, setSaving] = React.useState(false);
    const [notice, setNotice] = React.useState('');
    const [errorText, setErrorText] = React.useState('');

    const load = React.useCallback(() => {
        let active = true;
        setErrorText('');
        setNotice('');
        const api = resolveAgentBridge();
        if (!api) {
            setErrorText('检测到浏览器缓存了旧版扩展脚本，请刷新酒馆页面后再打开小手机。');
            return () => { active = false; };
        }
        Promise.resolve().then(() => api.get())
            .then(res => {
                if (active && res && typeof res === 'object') setData(res);
            })
            .catch(err => {
                if (active) setErrorText(err?.message || '读取自律代理设置失败');
            });
        return () => { active = false; };
    }, []);

    React.useEffect(() => load(), [load]);

    const update = async patch => {
        const api = resolveAgentBridge();
        if (!api) return;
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
                jsx('div', { children: errorText || '正在读取自律代理设置…' }),
                errorText
                    ? jsx('button', {
                        type: 'button',
                        onClick: () => load(),
                        className: 'px-4 py-1.5 rounded-xl bg-teal-600 text-white text-xs font-medium active:scale-95 transition-transform',
                        children: '重新加载',
                    })
                    : null,
            ],
        });
    }

    const characters = Array.isArray(data.characters) ? data.characters : [];

    const toggleRow = (title, desc, checked, onChange) => jsxs('label', {
        className: 'flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1 cursor-pointer',
        children: [
            jsxs('div', {
                className: 'min-w-0',
                children: [
                    jsx('div', { className: 'text-sm font-medium text-slate-700', children: title }),
                    jsx('div', { className: 'text-xs text-slate-400 mt-0.5 leading-relaxed', children: desc }),
                ],
            }),
            jsx('input', {
                type: 'checkbox',
                checked: Boolean(checked),
                disabled: saving,
                onChange: e => onChange(e.target.checked),
                className: 'w-4 h-4 accent-teal-600 shrink-0',
            }),
        ],
    });

    const modeOption = (value, title, desc) => {
        const active = data.mode === value;
        return jsxs('button', {
            type: 'button',
            disabled: saving || !data.enabled,
            onClick: () => update({ mode: value }),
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

    const numberRow = (title, desc, value, key, unit, min = 0, max = 999) => jsxs('div', {
        className: 'flex items-center justify-between gap-3 py-3',
        children: [
            jsxs('div', {
                className: 'min-w-0',
                children: [
                    jsx('div', { className: 'text-sm font-medium text-slate-700', children: title }),
                    jsx('div', { className: 'text-xs text-slate-400 mt-0.5', children: desc }),
                ],
            }),
            jsxs('div', {
                className: 'flex items-center gap-1.5 shrink-0',
                children: [
                    jsx('input', {
                        type: 'number',
                        min,
                        max,
                        value,
                        disabled: saving || !data.enabled,
                        onChange: e => {
                            const n = Math.min(max, Math.max(min, Math.floor(Number(e.target.value) || 0)));
                            setData(prev => ({ ...prev, [key]: n }));
                            update({ [key]: n });
                        },
                        className: 'w-16 text-center rounded-xl border border-slate-200 bg-white px-2 py-1 text-sm text-slate-700',
                    }),
                    jsx('span', { className: 'text-xs text-slate-500', children: unit }),
                ],
            }),
        ],
    });

    return jsxs('div', {
        className: 'space-y-4',
        children: [
            // 1. Master Switches
            jsxs('div', {
                className: 'bg-white/70 backdrop-blur-sm rounded-2xl px-4 py-3 shadow-sm border border-white/60 divide-y divide-slate-100',
                children: [
                    toggleRow(
                        '启用自律代理',
                        '开启后允许角色在手机上主动找你发消息（使用小手机自己的 API）',
                        data.enabled,
                        v => update({ enabled: v }),
                    ),
                    toggleRow(
                        '酒馆每层楼出完字后主动联系',
                        '酒馆新楼层生成完毕后，即使小手机收起在后台，也会自动生成一条手机消息并在蝴蝶图标亮起未读提醒',
                        data.triggerOnFloorRendered,
                        v => update({ triggerOnFloorRendered: v }),
                    ),
                    toggleRow(
                        '优先使用副 API 生成主动消息',
                        '关闭则默认使用主 API（未配置时自动回退另一个已配置的手机 API）',
                        data.preferSubApi,
                        v => update({ preferSubApi: v }),
                    ),
                ],
            }),

            // 2. Allowed Characters List (Clean, no broken cloud/FCM UI)
            jsxs('div', {
                className: 'bg-white/70 backdrop-blur-sm rounded-2xl px-4 py-3 shadow-sm border border-white/60 space-y-2.5',
                children: [
                    jsxs('div', {
                        className: 'flex items-center justify-between',
                        children: [
                            jsx('div', { className: 'text-sm font-medium text-slate-700', children: '允许主动找你的角色' }),
                            jsx('div', {
                                className: 'text-xs text-slate-400',
                                children: `已开启 ${characters.filter(c => c.enabled).length} / ${characters.length}`,
                            }),
                        ],
                    }),
                    characters.length === 0
                        ? jsx('div', { className: 'text-xs text-slate-400 py-3 text-center', children: '请先在酒馆打开一个角色或添加手机联系人。' })
                        : jsxs('div', {
                            className: 'space-y-2',
                            children: characters.map(c => jsxs('div', {
                                className: `flex items-center justify-between gap-3 rounded-xl border p-3 transition-colors ${
                                    c.enabled && data.enabled
                                        ? 'border-teal-300/70 bg-teal-50/40'
                                        : 'border-slate-100 bg-white/80'
                                }`,
                                children: [
                                    jsxs('div', {
                                        className: 'min-w-0 flex-1',
                                        children: [
                                            jsxs('div', {
                                                className: 'flex items-center gap-2',
                                                children: [
                                                    jsx('span', { className: 'text-sm font-medium text-slate-800 truncate', children: c.name }),
                                                    jsx('span', {
                                                        className: `text-[10px] px-1.5 py-0.5 rounded shrink-0 ${
                                                            c.enabled && data.enabled
                                                                ? 'bg-teal-100/80 text-teal-700'
                                                                : 'bg-slate-100 text-slate-400'
                                                        }`,
                                                        children: c.enabled && data.enabled ? '酒馆楼层联动中' : '已关闭',
                                                    }),
                                                    c.lastTruncated
                                                        ? jsx('span', {
                                                            className: 'text-[10px] px-1.5 py-0.5 rounded shrink-0 bg-amber-100/90 text-amber-700',
                                                            title: `接口返回 finish_reason=${c.lastFinishReason || 'length'}，可能是中转站限制了单次输出上限`,
                                                            children: '上次回复被接口截断',
                                                        })
                                                        : null,
                                                ],
                                            }),
                                            c.lastPreview
                                                ? jsx('div', {
                                                    className: 'text-xs text-slate-400 truncate mt-1',
                                                    children: `最近主动：${c.lastPreview}`,
                                                })
                                                : jsx('div', {
                                                    className: 'text-xs text-slate-400 mt-0.5',
                                                    children: `今日已主动联系 ${c.todayCount || 0} 次`,
                                                }),
                                        ],
                                    }),
                                    jsx('input', {
                                        type: 'checkbox',
                                        checked: Boolean(c.enabled),
                                        disabled: saving || !data.enabled,
                                        onChange: e => update({ toggleChar: { id: c.id, enabled: e.target.checked } }),
                                        className: 'w-4 h-4 accent-teal-600 shrink-0 cursor-pointer',
                                    }),
                                ],
                            }, c.id)),
                        }),
                ],
            }),

            // 3. Trigger Mode Selector
            jsxs('div', {
                className: 'space-y-2',
                children: [
                    jsx('div', { className: 'text-xs font-medium text-slate-500 px-1', children: '主动联系触发方式' }),
                    modeOption(
                        'always',
                        '每层必联系（100% 触发）',
                        '酒馆每一层 AI 回复出完字后，开启的角色都会立即给你发一条手机消息。',
                    ),
                    modeOption(
                        'strategy',
                        '按冷却与概率策略联系',
                        '在每层楼出完字时检查下方冷却时间、每日上限、触发概率与连续未回复容忍。',
                    ),
                ],
            }),

            // 4. Strategy parameters (shown when mode === 'strategy')
            data.mode === 'strategy'
                ? jsxs('div', {
                    className: 'bg-white/70 backdrop-blur-sm rounded-2xl px-4 py-2 shadow-sm border border-white/60 divide-y divide-slate-100',
                    children: [
                        numberRow('冷却时间', '两次主动发消息之间至少间隔多久', data.cooldownMinutes, 'cooldownMinutes', '分钟', 0, 1440),
                        numberRow('每日上限', '每个角色每天最多主动找你几次', data.dailyLimit, 'dailyLimit', '次', 1, 200),
                        numberRow('触发概率', '每层楼出完字时触发主动消息的概率', data.triggerProbability, 'triggerProbability', '%', 1, 100),
                        numberRow('连续未回复容忍', '你连续几条没回后暂停主动发消息', data.maxUnrepliedCount, 'maxUnrepliedCount', '条', 1, 50),
                    ],
                })
                : null,

            notice ? jsx('div', { className: 'text-center text-xs text-teal-600', children: notice }) : null,
        ],
    });
}
