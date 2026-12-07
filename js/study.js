// ========================================
// STUDY TRACKING ENGINE
// Logs study sessions against syllabus sub-topics and computes
// coverage, subject-wise analytics, streaks and completion forecast.
// ========================================

import { appData } from './config.js';
import { saveData } from './data.js';
import { SUBJECTS } from './syllabus.js';
import { getAllChapters, getAllSubtopics, totalSubtopics, getChapter, getTopic } from './syllabusUser.js';

export const STATUS = {
    'not-started': { label: 'Not started', color: '#9ca3af', order: 0 },
    'learning':    { label: 'Learning',    color: '#f59e0b', order: 1 },
    'practicing':  { label: 'Practicing',  color: '#3b82f6', order: 2 },
    'revising':    { label: 'Revising',    color: '#8b5cf6', order: 3 },
    'mastered':    { label: 'Mastered',    color: '#10b981', order: 4 }
};

export const SOURCES = ['NCERT', 'Reference book', 'Coaching notes', 'Video lecture', 'PYQs', 'Mock test', 'Revision', 'Other'];

const DEFAULT_SETTINGS = {
    dailyGoalMin: 240,          // 4 hours/day default target
    examDateMain: '',           // JEE Main target date (YYYY-MM-DD)
    examDateAdv: '',            // JEE Advanced target date
    targetPercentile: 99
};

// ---- state helpers -------------------------------------------------------

export function ensureStudy(userData) {
    if (!userData.study) userData.study = {};
    const st = userData.study;
    if (!Array.isArray(st.sessions)) st.sessions = [];
    if (!st.progress) st.progress = {};
    if (!st.settings) st.settings = { ...DEFAULT_SETTINGS };
    else st.settings = { ...DEFAULT_SETTINGS, ...st.settings };
    return st;
}

export function todayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function currentStudy() {
    return ensureStudy(appData.users[appData.currentUser]);
}

// ---- auto status derivation ---------------------------------------------

export function autoStatus(min, q, sessions) {
    if (!sessions || sessions === 0) return 'not-started';
    if (min >= 150 && q >= 40) return 'mastered';
    if (min >= 90) return 'revising';
    if (min >= 30) return 'practicing';
    return 'learning';
}

export function effectiveStatus(subId) {
    const st = currentStudy();
    const p = st.progress[subId];
    if (!p) return 'not-started';
    if (p.manual && STATUS[p.manual]) return p.manual;
    return autoStatus(p.min || 0, p.q || 0, p.sessions || 0);
}

export function getProgress(subId) {
    const st = currentStudy();
    return st.progress[subId] || { min: 0, q: 0, sessions: 0, conf: 0, manual: null, lastDate: null };
}

export function setManualStatus(subId, status) {
    const st = currentStudy();
    const p = st.progress[subId] || (st.progress[subId] = { min: 0, q: 0, sessions: 0, conf: 0, manual: null, lastDate: null });
    p.manual = status;
    if (status !== 'not-started') {
        p.min = p.min || 15;   // touching status implies some work
        if (!p.lastDate) p.lastDate = todayStr();
    }
    saveData();
}

// ---- session logging -----------------------------------------------------

export function logSession({ date, subjectId, chapterId, topicId, subIds, minutes, questions, confidence, note, source }) {
    const st = currentStudy();
    const session = {
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        date: date || todayStr(),
        subjectId: subjectId || null,
        chapterId: chapterId || null,
        topicId: topicId || null,
        subIds: (subIds || []).slice(),
        minutes: Number(minutes) || 0,
        questions: Number(questions) || 0,
        confidence: Number(confidence) || 3,
        note: note || '',
        source: source || 'Other',
        createdAt: Date.now()
    };
    st.sessions.push(session);

    // accumulate per subtopic progress
    session.subIds.forEach(subId => {
        const p = st.progress[subId] || (st.progress[subId] = { min: 0, q: 0, sessions: 0, conf: 0, manual: null, lastDate: null });
        p.min = (p.min || 0) + session.minutes;
        p.q = (p.q || 0) + session.questions;
        p.sessions = (p.sessions || 0) + 1;
        p.conf = session.confidence;
        p.lastDate = session.date;
    });

    saveData();
    return session;
}

export function deleteSession(sessionId) {
    const st = currentStudy();
    const idx = st.sessions.findIndex(s => s.id === sessionId);
    if (idx === -1) return;
    const session = st.sessions[idx];
    st.sessions.splice(idx, 1);
    session.subIds.forEach(subId => {
        const p = st.progress[subId];
        if (!p) return;
        p.min = Math.max(0, (p.min || 0) - session.minutes);
        p.q = Math.max(0, (p.q || 0) - session.questions);
        p.sessions = Math.max(0, (p.sessions || 0) - 1);
        if (p.sessions === 0) delete st.progress[subId];
    });
    saveData();
}

export function sessionsForDate(dateStr) {
    return currentStudy().sessions.filter(s => s.date === dateStr);
}

export function sessionsForRange(startDate, endDate) {
    return currentStudy().sessions.filter(s => s.date >= startDate && s.date <= endDate);
}

// ---- analytics -----------------------------------------------------------

export function totalMinutes(sessions) {
    return (sessions || currentStudy().sessions).reduce((n, s) => n + (s.minutes || 0), 0);
}

export function formatMinutes(min) {
    if (!min) return '0m';
    const h = Math.floor(min / 60);
    const m = min % 60;
    if (h === 0) return `${m}m`;
    if (m === 0) return `${h}h`;
    return `${h}h ${m}m`;
}

// Coverage over all subtopics
export function coverage() {
    const st = currentStudy();
    const counts = { 'not-started': 0, 'learning': 0, 'practicing': 0, 'revising': 0, 'mastered': 0 };
    let weightedMastered = 0;
    let weightedTotal = 0;
    const subs = getAllSubtopics();
    subs.forEach(sub => {
        const status = effectiveStatus(sub.id);
        counts[status] = (counts[status] || 0) + 1;
        const chapter = getChapter(sub.chapterId);
        const w = chapter ? chapter.weight : 0;
        weightedTotal += w;
        if (status === 'mastered') weightedMastered += w;
    });
    const total = subs.length;
    const done = counts.learning + counts.practicing + counts.revising + counts.mastered;
    return {
        ...counts,
        done,
        total,
        pct: total ? (done / total) * 100 : 0,
        masteredPct: total ? (counts.mastered / total) * 100 : 0,
        weightedPct: weightedTotal ? (weightedMastered / weightedTotal) * 100 : 0
    };
}

// Per-subject analytics
export function subjectStats() {
    const st = currentStudy();
    const bySubject = {};
    SUBJECTS.forEach(s => {
        bySubject[s.id] = { subject: s, minutes: 0, sessions: 0, questions: 0, touched: new Set(), mastered: 0, total: 0, weight: 0, masteredWeight: 0 };
    });

    st.sessions.forEach(sess => {
        const row = bySubject[sess.subjectId];
        if (!row) return;
        row.minutes += sess.minutes || 0;
        row.sessions += 1;
        row.questions += sess.questions || 0;
        sess.subIds.forEach(id => row.touched.add(id));
    });

    getAllSubtopics().forEach(sub => {
        const row = bySubject[sub.subjectId];
        if (!row) return;
        const chapter = getChapter(sub.chapterId);
        const w = chapter ? chapter.weight : 0;
        row.total += 1;
        row.weight += w;
        if (effectiveStatus(sub.id) === 'mastered') {
            row.mastered += 1;
            row.masteredWeight += w;
        }
    });

    return SUBJECTS.map(s => {
        const r = bySubject[s.id];
        return {
            ...s,
            minutes: r.minutes,
            sessions: r.sessions,
            questions: r.questions,
            touched: r.touched.size,
            total: r.total,
            coveragePct: r.total ? (r.touched.size / r.total) * 100 : 0,
            masteredPct: r.total ? (r.mastered / r.total) * 100 : 0,
            weightedPct: r.weight ? (r.masteredWeight / r.weight) * 100 : 0,
            dailyAvgMin: dailyAverage(s.id, 14)
        };
    });
}

// Chapter-level progress
export function chapterProgress(chapter) {
    let touched = 0;
    let mastered = 0;
    let minutes = 0;
    let sessions = 0;
    chapter.topics.forEach(t => t.subs.forEach(sub => {
        const p = getProgress(sub.id);
        minutes += p.min || 0;
        sessions += p.sessions || 0;
        if ((p.sessions || 0) > 0) touched += 1;
        if (effectiveStatus(sub.id) === 'mastered') mastered += 1;
    }));
    return {
        touched,
        mastered,
        total: chapter.subtopicCount,
        minutes,
        sessions,
        pct: chapter.subtopicCount ? (touched / chapter.subtopicCount) * 100 : 0,
        masteredPct: chapter.subtopicCount ? (mastered / chapter.subtopicCount) * 100 : 0
    };
}

// Minutes per day for the last `days` days (oldest first)
export function dailyMinutes(days = 14, subjectId = null) {
    const st = currentStudy();
    const out = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    for (let i = days - 1; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(today.getDate() - i);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        const min = st.sessions
            .filter(s => s.date === key && (!subjectId || s.subjectId === subjectId))
            .reduce((n, s) => n + (s.minutes || 0), 0);
        out.push({ date: key, label: d.toLocaleDateString('en-US', { weekday: 'short' }), minutes: min });
    }
    return out;
}

export function dailyAverage(subjectId = null, days = 14) {
    const arr = dailyMinutes(days, subjectId);
    const sum = arr.reduce((n, d) => n + d.minutes, 0);
    return sum / days;
}

// Consecutive-day study streak ending today (or yesterday if today has no session yet)
export function studyStreak() {
    const st = currentStudy();
    const days = new Set(st.sessions.map(s => s.date));
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    let streak = 0;
    // if today has no session, start from yesterday (streak still alive)
    const cursor = new Date(today);
    if (!days.has(dateKey(cursor))) cursor.setDate(cursor.getDate() - 1);
    while (days.has(dateKey(cursor))) {
        streak += 1;
        cursor.setDate(cursor.getDate() - 1);
    }
    return streak;
}

function dateKey(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// Forecast: at the recent daily pace, when does the syllabus complete?
export function forecast() {
    const st = currentStudy();
    const avg = dailyAverage(null, 14);              // minutes/day
    const cov = coverage();
    const remainingSubs = cov.total - cov.done;
    const allSubs = getAllSubtopics();
    const touched = allSubs.filter(s => (getProgress(s.id).sessions || 0) > 0).length;
    // estimated minutes needed per untouched subtopic (heuristic)
    const perSubMin = touched ? (allSubs.reduce((n, s) => n + (getProgress(s.id).min || 0), 0) / touched) : 75;
    const remainingMin = remainingSubs * perSubMin;
    const daysNeeded = avg > 0 ? remainingMin / avg : null;
    const completionDate = daysNeeded === null ? null : new Date(Date.now() + daysNeeded * 86400000);
    return {
        avgPerDay: avg,
        remainingSubs,
        remainingMin,
        daysNeeded,
        completionDate,
        examDateMain: st.settings.examDateMain || null,
        examDateAdv: st.settings.examDateAdv || null
    };
}

// Top priority subtopics: high-weight chapters, not yet mastered, sorted by weight
export function recommendedNext(limit = 6) {
    const st = currentStudy();
    const rows = [];
    for (const c of getAllChapters()) {
        if (c.adv !== 'high') continue;
        c.topics.forEach(t => t.subs.forEach(sub => {
            const status = effectiveStatus(sub.id);
            if (status === 'mastered') return;
            rows.push({
                sub,
                chapter: c,
                status,
                minutes: (getProgress(sub.id).min || 0)
            });
        }));
    }
    rows.sort((a, b) => {
        const order = STATUS[a.status].order - STATUS[b.status].order;
        if (order !== 0) return order;
        return b.chapter.weight - a.chapter.weight;
    });
    return rows.slice(0, limit);
}

export function studySummary() {
    const st = currentStudy();
    const today = todayStr();
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    const weekStartKey = dateKey(weekStart);
    const sessions = st.sessions;
    return {
        total: totalMinutes(sessions),
        today: sessions.filter(s => s.date === today).reduce((n, s) => n + s.minutes, 0),
        thisWeek: sessions.filter(s => s.date >= weekStartKey).reduce((n, s) => n + s.minutes, 0),
        sessions: sessions.length,
        streak: studyStreak(),
        coverage: coverage(),
        goalMin: st.settings.dailyGoalMin || 240,
        goalPct: st.settings.dailyGoalMin ? Math.min(100, (sessions.filter(s => s.date === today).reduce((n, s) => n + s.minutes, 0) / st.settings.dailyGoalMin) * 100) : 0
    };
}

// ---- bulk status helpers (mark a whole portion as finished) -------------

export function markChapterMastered(chapterId) {
    const chapter = getChapter(chapterId);
    if (!chapter) return 0;
    let n = 0;
    chapter.topics.forEach(t => t.subs.forEach(sub => {
        const p = currentStudy().progress[sub.id] || (currentStudy().progress[sub.id] = { min: 0, q: 0, sessions: 0, conf: 0, manual: null, lastDate: null });
        p.manual = 'mastered';
        p.sessions = Math.max(p.sessions || 0, 1);
        p.min = Math.max(p.min || 0, 150);
        p.q = Math.max(p.q || 0, 40);
        p.lastDate = todayStr();
        n += 1;
    }));
    saveData();
    return n;
}

export function markTopicMastered(topicId) {
    const topic = getTopic(topicId);
    if (!topic) return 0;
    let n = 0;
    topic.subs.forEach(sub => {
        const p = currentStudy().progress[sub.id] || (currentStudy().progress[sub.id] = { min: 0, q: 0, sessions: 0, conf: 0, manual: null, lastDate: null });
        p.manual = 'mastered';
        p.sessions = Math.max(p.sessions || 0, 1);
        p.min = Math.max(p.min || 0, 150);
        p.q = Math.max(p.q || 0, 40);
        p.lastDate = todayStr();
        n += 1;
    });
    saveData();
    return n;
}
