/**
 * Myriad Knots (千千结 / ST-MyriadKnots) Read-Only Bridge
 * Connects strictly via globalThis.qqj_v3_public_bridge_v1 public read-only API.
 * Never mutates Myriad Knots internal data, never triggers summarization/model calls,
 * and never writes offline memory back into online phone chat history.
 */

const DEFAULT_MAX_SUMMARY_FLOORS = 20;
const DEFAULT_MAX_CSE_SUBJECTS = 16;
const DEFAULT_MAX_PEOPLE = 16;
const DEFAULT_MAX_SECTION_CHARS = 8000;
const DEFAULT_MAX_TOTAL_CHARS = 18000;

function normalizeId(value) {
    if (value === null || value === undefined) return '';
    return String(value).trim();
}

function normalizeText(value) {
    if (typeof value !== 'string') return '';
    return value.replace(/\r\n/g, '\n').trim();
}

function bounded(text, maxChars) {
    const clean = normalizeText(text);
    if (!clean) return '';
    if (!Number.isFinite(maxChars) || maxChars <= 0 || clean.length <= maxChars) return clean;
    return clean.slice(0, maxChars).trimEnd() + '…';
}

function safeChatIdMatch(expectedHostChatId, identityHostChatId) {
    const expected = normalizeId(expectedHostChatId);
    const actual = normalizeId(identityHostChatId);
    if (!expected || !actual) return false;
    return expected === actual;
}

function makeEmptyResult(overrides = {}) {
    return {
        available: false,
        status: 'unavailable',
        chatMatched: false,
        hasSummary: false,
        partial: false,
        reason: 'unavailable',
        hostChatId: '',
        qqjChatId: '',
        memoryStatus: 'unavailable',
        floorCount: 0,
        cseCount: 0,
        peopleCount: 0,
        recallText: '',
        prequelText: '',
        coverage: { complete: false, missingAiFloors: [] },
        snapshot: null,
        formattedContext: '',
        ...overrides,
    };
}

export function getMyriadKnotsApi() {
    const api = globalThis.qqj_v3_public_bridge_v1;
    if (api && typeof api === 'object' && typeof api.getStatus === 'function') {
        return api;
    }
    return null;
}

function formatCseEntries(entries, limit = 6) {
    if (!Array.isArray(entries) || !entries.length) return '';
    return entries
        .slice(-limit)
        .map(item => normalizeText(item?.text))
        .filter(Boolean)
        .join('；');
}

function formatSnapshotPeople(peopleItems, maxPeople = DEFAULT_MAX_PEOPLE) {
    if (!Array.isArray(peopleItems) || !peopleItems.length) return { text: '', count: 0 };
    const selected = peopleItems
        .filter(p => p && (p.selected || p.profiled || p.identityBrief))
        .slice(0, maxPeople);
    const lines = [];
    for (const p of selected) {
        const name = normalizeText(p.displayName || p.entityDisplayName || p.profile?.name);
        if (!name) continue;
        const bits = [];
        if (Array.isArray(p.aliases) && p.aliases.length) {
            bits.push(`别名：${p.aliases.slice(0, 4).join('、')}`);
        }
        const profile = p.profile && typeof p.profile === 'object' ? p.profile : null;
        if (profile) {
            if (normalizeText(profile.socialIdentity)) bits.push(normalizeText(profile.socialIdentity));
            else if (normalizeText(profile.occupation)) bits.push(normalizeText(profile.occupation));
            if (normalizeText(profile.personality)) bits.push(`性格：${bounded(profile.personality, 80)}`);
            if (normalizeText(profile.expression)) bits.push(`表达：${bounded(profile.expression, 60)}`);
        } else if (normalizeText(p.identityBrief)) {
            bits.push(bounded(p.identityBrief, 120));
        }
        if (bits.length) {
            lines.push(`- ${name}（${bits.join('；')}）`);
        }
    }
    return { text: lines.join('\n'), count: lines.length };
}

function formatSnapshotCse(currentSubjects, maxSubjects = DEFAULT_MAX_CSE_SUBJECTS) {
    if (!Array.isArray(currentSubjects) || !currentSubjects.length) return { text: '', count: 0 };
    const lines = [];
    for (const subj of currentSubjects.slice(0, maxSubjects)) {
        const name = normalizeText(subj?.displayName);
        if (!name) continue;
        const parts = [];
        const core = formatCseEntries(subj?.core, 4);
        const adaptive = formatCseEntries(subj?.adaptive, 4);
        const situational = formatCseEntries(subj?.situational, 4);
        if (core) parts.push(`核心：${core}`);
        if (adaptive) parts.push(`关系/变化：${adaptive}`);
        if (situational) parts.push(`当前情境：${situational}`);
        if (parts.length) {
            lines.push(`- ${name}｜${parts.join(' / ')}`);
        }
    }
    return { text: lines.join('\n'), count: lines.length };
}

function formatSnapshotFloors(floors, maxFloors = DEFAULT_MAX_SUMMARY_FLOORS) {
    if (!Array.isArray(floors) || !floors.length) return { text: '', count: 0 };
    if (maxFloors === 0) return { text: '', count: 0 };
    const valid = floors
        .filter(f => f && normalizeText(f.summary))
        .sort((a, b) => {
            const ai = Number.isFinite(a.messageIndex) ? a.messageIndex : -1;
            const bi = Number.isFinite(b.messageIndex) ? b.messageIndex : -1;
            if (ai !== bi) return ai - bi;
            return (Number(a.assistantSeq) || 0) - (Number(b.assistantSeq) || 0);
        });
    const picked = Number.isFinite(maxFloors) && maxFloors > 0 ? valid.slice(-maxFloors) : valid;
    const lines = picked.map(f => {
        const seqLabel = Number.isInteger(f.messageIndex)
            ? `第${f.messageIndex}楼`
            : Number.isInteger(f.assistantSeq)
                ? `AI#${f.assistantSeq}`
                : '摘要';
        return `[${seqLabel}] ${normalizeText(f.summary)}`;
    });
    return { text: lines.join('\n'), count: picked.length };
}

/**
 * Formats already-read Myriad Knots prompt snapshot and structured snapshot into concise prompt text.
 */
export function formatMyriadKnotsContext({
    prequelText = '',
    recallText = '',
    snapshot = null,
    maxFloors = DEFAULT_MAX_SUMMARY_FLOORS,
    maxTotalChars = DEFAULT_MAX_TOTAL_CHARS,
} = {}) {
    const sections = [];

    const cleanPrequel = bounded(prequelText, DEFAULT_MAX_SECTION_CHARS);
    if (cleanPrequel) {
        sections.push(`【前情】\n${cleanPrequel}`);
    }

    const cleanRecall = bounded(recallText, DEFAULT_MAX_SECTION_CHARS);
    if (cleanRecall) {
        sections.push(`【本轮相关召回】\n${cleanRecall}`);
    }

    let floorCount = 0;
    let cseCount = 0;
    let peopleCount = 0;

    if (snapshot && typeof snapshot === 'object') {
        const floorsRes = formatSnapshotFloors(snapshot.memory?.floors, maxFloors);
        floorCount = floorsRes.count;
        if (floorsRes.text) {
            sections.push(`【近期楼层摘要】\n${bounded(floorsRes.text, DEFAULT_MAX_SECTION_CHARS)}`);
        }

        const cseRes = formatSnapshotCse(snapshot.cse?.currentSubjects);
        cseCount = cseRes.count;
        if (cseRes.text) {
            sections.push(`【人物当前状态（双丝网）】\n${bounded(cseRes.text, 4000)}`);
        }

        const peopleRes = formatSnapshotPeople(snapshot.people?.items);
        peopleCount = peopleRes.count;
        if (peopleRes.text) {
            sections.push(`【相关人物档案（千人）】\n${bounded(peopleRes.text, 3000)}`);
        }
    }

    const formattedContext = bounded(sections.join('\n\n'), maxTotalChars);
    return {
        formattedContext,
        floorCount,
        cseCount,
        peopleCount,
    };
}

/**
 * Synchronously reads current chat memory from Myriad Knots (ST-MyriadKnots) public read-only bridge.
 * Uses zero network requests and never triggers summarization or mutation.
 */
export function readMyriadKnotsOfflineContext(expectedChatId = '', options = {}) {
    const api = getMyriadKnotsApi();
    if (!api) {
        return makeEmptyResult({ reason: 'unavailable' });
    }

    let statusRes = null;
    try {
        statusRes = api.getStatus();
    } catch (err) {
        console.warn('[csy-st] Failed to read MyriadKnots status:', err);
        return makeEmptyResult({
            available: true,
            status: 'error',
            reason: 'status_error',
            error: err?.message || String(err),
        });
    }

    if (!statusRes || typeof statusRes !== 'object') {
        return makeEmptyResult({
            available: true,
            status: 'not-ready',
            reason: 'missing_status',
        });
    }

    const pluginStatus = normalizeText(statusRes.status) || 'not-ready';
    if (pluginStatus === 'disabled') {
        return makeEmptyResult({
            available: true,
            status: 'disabled',
            reason: 'disabled',
        });
    }
    if (pluginStatus !== 'ready') {
        return makeEmptyResult({
            available: true,
            status: pluginStatus,
            reason: 'not_ready',
        });
    }

    const identity = statusRes.identity && typeof statusRes.identity === 'object' ? statusRes.identity : {};
    const hostChatId = normalizeId(identity.hostChatId);
    const qqjChatId = normalizeId(identity.qqjChatId);
    const expected = normalizeId(expectedChatId);

    if (!expected) {
        return makeEmptyResult({
            available: true,
            status: 'ready',
            hostChatId,
            qqjChatId,
            reason: 'missing_expected_chat_id',
        });
    }

    if (!safeChatIdMatch(expected, hostChatId)) {
        return makeEmptyResult({
            available: true,
            status: 'ready',
            hostChatId,
            qqjChatId,
            reason: hostChatId ? 'chat_mismatch' : 'missing_host_chat_id',
        });
    }

    let prequelText = '';
    let recallText = '';
    let partial = false;
    let promptReadError = false;

    if (typeof api.getPromptSnapshot === 'function') {
        try {
            const promptSnap = api.getPromptSnapshot();
            if (promptSnap && typeof promptSnap === 'object' && promptSnap.status === 'ready') {
                const snapHostId = normalizeId(promptSnap.identity?.hostChatId);
                if (!snapHostId || snapHostId === expected) {
                    prequelText = normalizeText(promptSnap.prequel?.text);
                    recallText = normalizeText(promptSnap.recall?.text);
                }
            }
        } catch (err) {
            console.warn('[csy-st] Failed to read MyriadKnots prompt snapshot:', err);
            partial = true;
            promptReadError = true;
        }
    }

    let snapshot = null;
    let memoryStatus = 'not-ready';
    let snapshotReadError = false;

    if (typeof api.getSnapshot === 'function') {
        try {
            const snap = api.getSnapshot();
            if (snap && typeof snap === 'object' && snap.status === 'ready') {
                const snapHostId = normalizeId(snap.identity?.hostChatId);
                if (!snapHostId || snapHostId === expected) {
                    snapshot = snap;
                    memoryStatus = normalizeText(snap.memory?.status) || 'ready';
                }
            }
        } catch (err) {
            console.warn('[csy-st] Failed to read MyriadKnots snapshot:', err);
            partial = true;
            snapshotReadError = true;
        }
    }

    const opts = options && typeof options === 'object' ? options : {};
    const maxSummaryFloors = Number.isInteger(opts.maxSummaryFloors) && opts.maxSummaryFloors >= 0
        ? opts.maxSummaryFloors
        : Number.isInteger(opts.maxFloors) && opts.maxFloors >= 0
            ? opts.maxFloors
            : DEFAULT_MAX_SUMMARY_FLOORS;
    const formatted = formatMyriadKnotsContext({
        prequelText,
        recallText,
        snapshot,
        maxFloors: maxSummaryFloors,
        maxTotalChars: Number.isInteger(opts.maxTotalChars) ? opts.maxTotalChars : DEFAULT_MAX_TOTAL_CHARS,
    });

    const hasSummary = Boolean(formatted.formattedContext);
    let reason = 'ok';
    if (!hasSummary) {
        if (promptReadError && snapshotReadError) reason = 'snapshot_error';
        else reason = 'empty';
    }

    return {
        available: true,
        status: 'ready',
        chatMatched: true,
        hasSummary,
        partial,
        reason,
        hostChatId,
        qqjChatId,
        memoryStatus,
        floorCount: formatted.floorCount,
        cseCount: formatted.cseCount,
        peopleCount: formatted.peopleCount,
        recallText,
        prequelText,
        coverage: {
            complete: hasSummary && memoryStatus === 'ready' && !partial,
            missingAiFloors: [],
        },
        snapshot,
        formattedContext: formatted.formattedContext,
    };
}
