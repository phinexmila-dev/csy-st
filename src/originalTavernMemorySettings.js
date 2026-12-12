import { o as toEsm } from '../original/assets/rolldown-runtime-CMxvf4Kt.js';
import { t as reactMod } from '../original/assets/react-ICqv4BO6.js';
import { t as jsxMod } from '../original/assets/jsx-runtime-DDrWIXeu.js';

const React = toEsm(reactMod(), 1);
const { jsx, jsxs } = toEsm(jsxMod(), 1);

function resolveBridge() {
    const direct = globalThis.__csyStMemorySettings;
    if (direct && typeof direct.get === 'function' && typeof direct.save === 'function') {
        return direct;
    }
    try {
        const env = globalThis.window?.frameElement?.__csyStEnvironment;
        if (env && typeof env.getMemorySettings === 'function' && typeof env.saveMemorySettings === 'function') {
            return {
                get: env.getMemorySettings,
                save: env.saveMemorySettings,
                label: () => env.memoryLabel?.() || '柏宝书',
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

    const load = React.useCallback(() => {
        let active = true;
        setErrorText('');
        setNotice('');
        const api = resolveBridge();
        if (!api) {
            setErrorText('检测到浏览器缓存了旧版扩展脚本，请彻底刷新酒馆页面后再重新打开小手机。');
            return () => { active = false; };
        }
        withTimeout(Promise.resolve().then(() => api.get()), 4000, '读取酒馆联动状态超时，请返回重试或刷新酒馆页面。')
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
            const next = await withTimeout(Promise.resolve().then(() => api.save(patch)), 4000, '保存超时，请重试');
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

    const effectiveText = data.offlineSource === 'st_native'
        ? `当前生效：酒馆原生可见楼层（最近 ${data.stRecentFloorsCount} 楼，已过滤隐藏楼层与 Regex 裁剪）`
        : data.baibaiHasSummary
            ? '当前生效：柏宝书（已连接并匹配当前存档）'
            : data.baibaiAvailable
                ? `当前生效：柏宝书已开启但本存档暂无摘要，已自动兜底酒馆可见楼层（最近 ${data.stRecentFloorsCount || 6} 楼）`
                : `当前生效：未检测到柏宝书，已自动改发酒馆可见楼层（最近 ${data.stRecentFloorsCount || 6} 楼）`;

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

            jsxs('div', {
                className: 'space-y-2',
                children: [
                    jsx('div', { className: 'text-xs font-medium text-slate-500 px-1', children: '线下记忆来源（二选一）' }),
                    modeOption(
                        'baibai',
                        '柏宝书',
                        '优先读取柏宝书摘要与快照；若未开启柏宝书或当前存档尚无摘要，自动改发酒馆当前可见楼层。',
                    ),
                    modeOption(
                        'st_native',
                        '酒馆楼层（原生上下文 + Regex）',
                        '直接发送酒馆当前可见楼层，自动过滤隐藏楼层与被酒馆 Regex 裁剪掉的内容。',
                    ),
                ],
            }),

            jsxs('div', {
                className: 'bg-white/70 backdrop-blur-sm rounded-2xl px-4 py-3 shadow-sm border border-white/60 divide-y divide-slate-100',
                children: [
                    jsxs('div', {
                        className: 'flex items-center justify-between gap-3 py-2',
                        children: [
                            jsxs('div', {
                                children: [
                                    jsx('div', { className: 'text-sm font-medium text-slate-700', children: '附带最近可见楼层数' }),
                                    jsx('div', { className: 'text-xs text-slate-400 mt-0.5', children: '使用酒馆楼层或柏宝书自动兜底时生效（0 ~ 40）' }),
                                ],
                            }),
                            jsx('input', {
                                type: 'number',
                                min: 0,
                                max: 40,
                                value: data.stRecentFloorsCount,
                                disabled: saving,
                                onChange: e => {
                                    const n = Math.min(40, Math.max(0, Number(e.target.value || 0)));
                                    setData(prev => ({ ...prev, stRecentFloorsCount: n }));
                                    update({ stRecentFloorsCount: n });
                                },
                                className: 'w-16 text-center rounded-xl border border-slate-200 bg-white px-2 py-1 text-sm text-slate-700',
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
                        '自动过滤回复中的思维链',
                        '剥离 <think> / <thought> / reasoning_content 等泄露思考',
                        data.stripChainOfThought,
                        v => update({ stripChainOfThought: v }),
                    ),
                ],
            }),

            notice ? jsx('div', { className: 'text-center text-xs text-teal-600', children: notice }) : null,
        ],
    });
}
