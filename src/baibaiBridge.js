/**
 * BaiBaiBook (柏宝书) Read-Only Bridge (ST-BaiBai-Book API v1)
 * Connects strictly via globalThis.STBaiBaiBook public read-only API.
 * Never mutates BaiBaiBook internal data and never writes offline data to online memory.
 */

function normalizeId(value) {
    if (value === null || value === undefined) return '';
    return String(value).trim();
}

function normalizeCoverage(rawCoverage) {
    if (!rawCoverage || typeof rawCoverage !== 'object') {
        return {
            valid: false,
            complete: false,
            missingAiFloors: [],
        };
    }
    const missingAiFloors = Array.isArray(rawCoverage.missingAiFloors)
        ? Array.from(new Set(rawCoverage.missingAiFloors.filter(n => Number.isInteger(n) && n >= 0))).sort((a, b) => a - b)
        : [];
    const complete = rawCoverage.complete === true && missingAiFloors.length === 0;
    return {
        valid: typeof rawCoverage.complete === 'boolean',
        complete,
        missingAiFloors,
    };
}

function makeEmptyResult(overrides = {}) {
    return {
        available: false,
        apiVersion: null,
        pluginVersion: null,
        chatMatched: false,
        stale: false,
        partial: false,
        reason: '',
        revision: null,
        coverage: { complete: false, missingAiFloors: [] },
        snapshot: null,
        historyText: '',
        historyNodesCount: 0,
        formattedContext: '',
        ...overrides,
    };
}

export function getBaiBaiApi() {
    const api = globalThis.STBaiBaiBook;
    if (api && typeof api === 'object' && typeof api.getSnapshot === 'function') {
        return api;
    }
    return null;
}

/**
 * Safely reads current offline snapshot & injected history from BaiBaiBook API v1.
 * Requires nonempty matching chat IDs before trusting any snapshot or history,
 * and degrades safely on missing, partial, or stale responses.
 */
export function readBaiBaiOfflineContext(expectedChatId = '', options = {}) {
    const api = getBaiBaiApi();
    if (!api) {
        return makeEmptyResult({ reason: 'unavailable' });
    }

    const apiVersion = api.apiVersion ?? 1;
    const pluginVersion = api.pluginVersion ?? 'unknown';

    if (apiVersion !== 1) {
        return makeEmptyResult({
            available: true,
            apiVersion,
            pluginVersion,
            reason: 'unsupported_api_version',
        });
    }

    const expected = normalizeId(expectedChatId);
    if (!expected) {
        return makeEmptyResult({
            available: true,
            apiVersion,
            pluginVersion,
            reason: 'missing_expected_chat_id',
        });
    }

    let snapshot = null;
    try {
        snapshot = api.getSnapshot();
    } catch (err) {
        console.warn('[csy-st] Failed to read BaiBaiBook snapshot:', err);
        return makeEmptyResult({
            available: true,
            apiVersion,
            pluginVersion,
            reason: 'snapshot_error',
            error: err?.message || String(err),
        });
    }

    if (!snapshot || typeof snapshot !== 'object') {
        return makeEmptyResult({
            available: true,
            apiVersion,
            pluginVersion,
            reason: 'missing_snapshot',
        });
    }

    const snapshotApiVersion = snapshot.apiVersion ?? apiVersion;
    if (snapshotApiVersion !== 1) {
        return makeEmptyResult({
            available: true,
            apiVersion: snapshotApiVersion,
            pluginVersion: snapshot.pluginVersion ?? pluginVersion,
            reason: 'unsupported_api_version',
        });
    }

    const revision = Number.isInteger(snapshot.revision) ? snapshot.revision : null;
    const bbsChatId = normalizeId(snapshot.chat?.id);
    const snapshotCoverage = normalizeCoverage(snapshot.coverage);

    if (!bbsChatId) {
        return makeEmptyResult({
            available: true,
            apiVersion: snapshotApiVersion,
            pluginVersion: snapshot.pluginVersion ?? pluginVersion,
            revision,
            coverage: {
                complete: false,
                missingAiFloors: snapshotCoverage.missingAiFloors,
            },
            reason: 'missing_snapshot_chat_id',
        });
    }

    if (bbsChatId !== expected) {
        return makeEmptyResult({
            available: true,
            apiVersion: snapshotApiVersion,
            pluginVersion: snapshot.pluginVersion ?? pluginVersion,
            revision,
            coverage: {
                complete: snapshotCoverage.complete,
                missingAiFloors: snapshotCoverage.missingAiFloors,
            },
            reason: 'chat_mismatch',
        });
    }

    const opts = options && typeof options === 'object' ? options : {};

    // Optional group identity check
    if (opts.expectedGroupId !== undefined) {
        const expectedGroupId = normalizeId(opts.expectedGroupId);
        const snapshotGroupId = normalizeId(snapshot.chat?.groupId);
        if (expectedGroupId !== snapshotGroupId) {
            return makeEmptyResult({
                available: true,
                apiVersion: snapshotApiVersion,
                pluginVersion: snapshot.pluginVersion ?? pluginVersion,
                stale: true,
                revision,
                reason: 'group_mismatch',
            });
        }
    }

    const expectedName = normalizeId(opts.expectedCharacterName);
    if (expectedName && normalizeId(snapshot.chat?.characterName) !== expectedName) {
        return makeEmptyResult({ available: true, apiVersion: snapshotApiVersion, pluginVersion, stale: true, revision, reason: 'character_mismatch' });
    }

    // Optional minimum revision check
    if (Number.isInteger(opts.minRevision) && revision !== null && revision < opts.minRevision) {
        return makeEmptyResult({
            available: true,
            apiVersion: snapshotApiVersion,
            pluginVersion: snapshot.pluginVersion ?? pluginVersion,
            stale: true,
            revision,
            reason: 'stale_revision',
        });
    }

    let stale = false;
    let partial = !snapshotCoverage.valid;
    let reason = snapshotCoverage.valid ? 'ok' : 'partial_snapshot';

    // Optional chat length staleness check
    if (Number.isInteger(opts.expectedChatLength) && Number.isInteger(snapshot.chat?.length)) {
        if (snapshot.chat.length > opts.expectedChatLength) {
            return makeEmptyResult({
                available: true,
                apiVersion: snapshotApiVersion,
                pluginVersion: snapshot.pluginVersion ?? pluginVersion,
                stale: true,
                revision,
                reason: 'stale_snapshot_length',
            });
        }
        if (snapshot.chat.length < opts.expectedChatLength) {
            stale = true;
            partial = true;
            reason = 'behind_chat_length';
        }
    }

    // Read injected history (API v1 preferred); degrade safely if missing/throws/mismatched
    let validHistory = null;
    if (typeof api.getInjectedHistory === 'function') {
        try {
            const hist = api.getInjectedHistory();
            if (hist && typeof hist === 'object') {
                const histChatId = normalizeId(hist.chat?.id);
                const histRevision = Number.isInteger(hist.revision) ? hist.revision : null;
                // v1 promises a complete chat identity on histories. An unlabelled or
                // differently owned history cannot be safely used, even if the filename matches.
                const histChatMismatch = histChatId !== expected
                    || (opts.expectedGroupId !== undefined && normalizeId(hist.chat?.groupId) !== normalizeId(opts.expectedGroupId))
                    || (expectedName && normalizeId(hist.chat?.characterName) !== expectedName);
                const histRevMismatch = revision !== null && histRevision !== null && histRevision !== revision;
                if (histChatMismatch || histRevMismatch) {
                    stale = true;
                    partial = true;
                    reason = histChatMismatch ? 'stale_history_chat' : 'stale_history_revision';
                } else {
                    validHistory = hist;
                }
            } else {
                partial = true;
                if (reason === 'ok') reason = 'missing_history';
            }
        } catch (err) {
            console.warn('[csy-st] Failed to read BaiBaiBook injected history:', err);
            partial = true;
            if (reason === 'ok') reason = 'history_error';
        }
    } else {
        partial = true;
        if (reason === 'ok') reason = 'missing_history_api';
    }

    const histCoverage = validHistory?.coverage ? normalizeCoverage(validHistory.coverage) : null;
    const mergedMissingFloors = Array.from(new Set([
        ...snapshotCoverage.missingAiFloors,
        ...(histCoverage ? histCoverage.missingAiFloors : []),
    ])).sort((a, b) => a - b);

    const complete = (
        snapshotCoverage.valid
        && snapshotCoverage.complete
        && (!histCoverage || histCoverage.complete)
        && mergedMissingFloors.length === 0
        && !stale
        && !partial
    );

    const maxSummaryFloors = Number.isInteger(opts.maxSummaryFloors) && opts.maxSummaryFloors >= 0
        ? opts.maxSummaryFloors
        : null;
    const rawHistoryText = String(validHistory?.relativeText || validHistory?.text || '').trim();
    const rawNodes = Array.isArray(validHistory?.nodes) ? validHistory.nodes : [];
    const historyText = trimBaiBaiHistoryText(rawHistoryText, maxSummaryFloors, rawNodes);
    const historyNodesCount = rawNodes.length;
    const formattedContext = formatBaiBaiContext(snapshot, historyText);

    return {
        available: true,
        apiVersion: snapshotApiVersion,
        pluginVersion: snapshot.pluginVersion ?? pluginVersion,
        chatMatched: true,
        stale,
        partial,
        reason,
        revision,
        coverage: {
            complete,
            missingAiFloors: mergedMissingFloors,
        },
        snapshot,
        historyText,
        historyNodesCount,
        formattedContext,
    };
}

export function trimBaiBaiHistoryText(historyText, maxSummaryFloors = null, nodes = []) {
    if (maxSummaryFloors === null || maxSummaryFloors === undefined) {
        return String(historyText || '').trim();
    }
    const limit = Math.max(0, Math.floor(Number(maxSummaryFloors) || 0));
    if (limit === 0) return '';

    if (Array.isArray(nodes) && nodes.length > 0) {
        const nodeTexts = nodes
            .map(n => {
                if (typeof n === 'string') return n.trim();
                if (!n || typeof n !== 'object') return '';
                return String(n.summary || n.text || n.content || '').trim();
            })
            .filter(Boolean);
        if (nodeTexts.length > 0) {
            return nodeTexts.slice(-limit).join('\n\n');
        }
    }

    const clean = String(historyText || '').replace(/\r\n/g, '\n').trim();
    if (!clean) return '';

    const paragraphs = clean.split(/\n\s*\n+/).map(p => p.trim()).filter(Boolean);
    if (paragraphs.length > 1) {
        return paragraphs.slice(-limit).join('\n\n');
    }

    const lines = clean.split('\n').map(l => l.trim()).filter(Boolean);
    if (lines.length > 1) {
        return lines.slice(-limit).join('\n');
    }

    return clean;
}

export function formatBaiBaiContext(snapshot, historyText = '') {
    const parts = [];
    const safeSnapshot = snapshot && typeof snapshot === 'object' ? snapshot : null;

    if (safeSnapshot?.state && typeof safeSnapshot.state === 'object') {
        const st = safeSnapshot.state;
        const line = [
            st.time ? `当前故事时间：${String(st.time).trim()}` : '',
            st.location ? `当前线下地点：${String(st.location).trim()}` : '',
        ].filter(Boolean).join('；');
        if (line) parts.push(line);

        if (st.sceneFocus && typeof st.sceneFocus === 'object') {
            const sf = st.sceneFocus;
            const sfParts = [
                sf.situation ? `局面：${String(sf.situation).trim()}` : '',
                Array.isArray(sf.participants) && sf.participants.length > 0
                    ? `在场：${sf.participants.map(p => String(p || '').trim()).filter(Boolean).join('、')}`
                    : '',
                sf.tension ? `张力：${String(sf.tension).trim()}` : '',
                sf.pendingBeat ? `待发生：${String(sf.pendingBeat).trim()}` : '',
            ].filter(Boolean);
            if (sfParts.length > 0) {
                parts.push(`当前互动局势：${sfParts.join('；')}`);
            }
        }
    }

    if (safeSnapshot?.protagonist && typeof safeSnapshot.protagonist === 'object') {
        const p = safeSnapshot.protagonist;
        const pDesc = [p.gender, p.age, p.identity, p.appearance, p.outfit, p.condition]
            .map(v => String(v || '').trim())
            .filter(Boolean)
            .join(' / ');
        if (pDesc) parts.push(`主角线下状态：${pDesc}`);
    }

    if (Array.isArray(safeSnapshot?.items) && safeSnapshot.items.length > 0) {
        const itemLines = safeSnapshot.items.slice(0, 15).map(it => {
            if (typeof it === 'string') return it.trim();
            if (!it || typeof it !== 'object') return '';
            const name = normalizeId(it.name || it.id) || '物品';
            const qty = typeof it.qty === 'number' && Number.isFinite(it.qty) ? `×${it.qty}` : '';
            const owner = it.owner ? `(${String(it.owner).trim()})` : '';
            const loc = (it.carried === false && it.location)
                ? `@${String(it.location).trim()}`
                : (it.location && it.carried === undefined ? `@${String(it.location).trim()}` : '');
            return `${name}${qty}${owner}${loc}`;
        }).filter(Boolean);
        if (itemLines.length > 0) {
            parts.push(`关键物品：${itemLines.join('、')}`);
        }
    }

    if (Array.isArray(safeSnapshot?.plans) && safeSnapshot.plans.length > 0) {
        const openPlans = safeSnapshot.plans
            .filter(pl => {
                if (typeof pl === 'string') return Boolean(pl.trim());
                return pl && typeof pl === 'object' && pl.status !== 'resolved';
            })
            .slice(0, 10)
            .map(pl => {
                if (typeof pl === 'string') return pl.trim();
                const prefix = pl.kind === 'suspense' ? '[悬念]' : '';
                const body = normalizeId(pl.content || pl.title || pl.text);
                if (!body) return '';
                const target = pl.targetTime ? `（期限：${String(pl.targetTime).trim()}）` : '';
                return `${prefix}${body}${target}`;
            })
            .filter(Boolean);
        if (openPlans.length > 0) {
            parts.push(`未完约定与悬念：${openPlans.join('；')}`);
        }
    }

    if (Array.isArray(safeSnapshot?.npcs) && safeSnapshot.npcs.length > 0) {
        const npcLines = safeSnapshot.npcs.slice(0, 10).map(n => {
            if (!n || typeof n !== 'object') return '';
            const name = normalizeId(n.name) || 'NPC';
            const extra = [
                n.relation || n.title,
                n.status || n.condition,
                n.outfit,
                n.affinityNote,
            ].map(v => String(v || '').trim()).filter(Boolean).join('，');
            return extra ? `${name}（${extra}）` : name;
        }).filter(Boolean);
        if (npcLines.length > 0) {
            parts.push(`线下相关人物：${npcLines.join('；')}`);
        }
    }

    if (Array.isArray(safeSnapshot?.lifeDetails) && safeSnapshot.lifeDetails.length > 0) {
        // Respect API v1 tiers: omit archived details by default, and never emit private topics/anchors
        const details = safeSnapshot.lifeDetails
            .filter(d => d && typeof d === 'object' && d.tier !== 'archive' && normalizeId(d.text))
            .slice(0, 12)
            .map(d => {
                const subj = normalizeId(d.subject);
                const who = (!subj || subj === 'user') ? '用户' : subj;
                return `[${who}] ${String(d.text).trim()}`;
            });
        if (details.length > 0) {
            parts.push(`生活小档案：\n${details.join('\n')}`);
        }
    }

    const cleanHistory = String(historyText || '').trim();
    if (cleanHistory) {
        parts.push(`线下历史剧情摘要（来自柏宝书，只读参考）：\n${cleanHistory}`);
    }

    return parts.join('\n\n');
}

/**
 * Subscribe to BaiBaiBook ready & changed notifications (strictly read-only).
 * Avoids duplicate notifications when api.subscribe is already attached.
 */
export function subscribeBaiBaiBook(onUpdate) {
    if (typeof onUpdate !== 'function') return () => {};

    const cleanups = [];
    let apiUnsub = null;
    let cleaned = false;

    const safeInvoke = payload => {
        if (cleaned) return;
        try {
            onUpdate(payload);
        } catch (err) {
            console.warn('[csy-st] BaiBaiBook subscriber callback error:', err);
        }
    };

    const attachApiSub = () => {
        if (cleaned || apiUnsub) return;
        const api = getBaiBaiApi();
        if (api && typeof api.subscribe === 'function') {
            try {
                apiUnsub = api.subscribe(notice => {
                    safeInvoke({ source: 'api', notice });
                });
                cleanups.push(() => {
                    try { apiUnsub?.(); } catch {}
                    apiUnsub = null;
                });
            } catch (err) {
                console.warn('[csy-st] Failed to subscribe to BaiBaiBook API:', err);
            }
        }
    };

    attachApiSub();

    const eventTarget = (typeof window !== 'undefined' && typeof window.addEventListener === 'function')
        ? window
        : (typeof globalThis.addEventListener === 'function' ? globalThis : null);

    if (eventTarget) {
        const onReady = event => {
            attachApiSub();
            safeInvoke({ source: 'ready', detail: event?.detail });
        };
        const onChanged = event => {
            // Avoid double-firing when api.subscribe already handles changed notices
            if (apiUnsub) return;
            safeInvoke({ source: 'changed', detail: event?.detail });
        };
        eventTarget.addEventListener('st-baibai-book:ready', onReady);
        eventTarget.addEventListener('st-baibai-book:changed', onChanged);
        cleanups.push(() => {
            eventTarget.removeEventListener('st-baibai-book:ready', onReady);
            eventTarget.removeEventListener('st-baibai-book:changed', onChanged);
        });
    }

    return () => {
        if (cleaned) return;
        cleaned = true;
        for (const fn of cleanups) {
            try { fn(); } catch {}
        }
        cleanups.length = 0;
    };
}
