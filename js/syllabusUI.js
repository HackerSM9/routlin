// ========================================
// SYLLABUS TAB UI
// Renders the JEE syllabus tree, coverage, chapter expansion,
// study-session logging modal and study analytics.
// ========================================

import { appData } from './config.js';
import { saveData } from './data.js';
import { SUBJECTS, CHAPTERS, SYLLABUS, getChapters, getChapter, getSubject, searchSyllabus, groupByChapter, ADV_PRIORITY, TOTAL_SUBTOPICS } from './syllabus.js';
import {
    STATUS, SOURCES, ensureStudy, currentStudy, effectiveStatus, getProgress,
    setManualStatus, logSession, formatMinutes, coverage, subjectStats,
    chapterProgress, dailyMinutes, studySummary, forecast, recommendedNext, todayStr
} from './study.js';
import { renderCalendar, renderDayStudyList } from './calendar.js';
import { updateStats } from './stats.js';
import { customAlert } from './modals.js';

// ---- overview -----------------------------------------------------------

export function renderSyllabus() {
    renderSyllabusOverview();
    renderChapterList();
    updateNavBadge();
}

export function renderSyllabusOverview() {
    const el = document.getElementById('syllabusOverview');
    if (!el) return;
    const st = currentStudy();
    const cov = coverage();
    const subjects = subjectStats();
    const sum = studySummary();
    const fc = forecast();

    const examLine = [];
    if (st.settings.examDateMain) {
        const days = Math.ceil((new Date(st.settings.examDateMain) - new Date()) / 86400000);
        examLine.push(`🗓 <strong>JEE Main</strong> in ${days} day${days === 1 ? '' : 's'} (${st.settings.examDateMain})`);
    }
    if (st.settings.examDateAdv) {
        const days = Math.ceil((new Date(st.settings.examDateAdv) - new Date()) / 86400000);
        examLine.push(`🗓 <strong>JEE Advanced</strong> in ${days} day${days === 1 ? '' : 's'} (${st.settings.examDateAdv})`);
    }

    const recs = recommendedNext(4);

    el.innerHTML = `
        <div class="stats-card mb-4">
            <div class="flex justify-between items-center mb-2">
                <h3 class="font-semibold">📈 Syllabus coverage</h3>
                <span class="text-xs text-gray-500">${cov.done}/${TOTAL_SUBTOPICS} sub-topics touched</span>
            </div>
            <div class="progress-bar mb-1" style="height:16px;">
                <div class="progress-fill" style="width:${cov.pct}%; background: linear-gradient(90deg,#6366f1,#a855f7);"></div>
            </div>
            <div class="text-sm mb-3">${cov.pct.toFixed(1)}% touched • <strong>${cov.masteredPct.toFixed(1)}%</strong> mastered • weighted <strong>${cov.weightedPct.toFixed(1)}%</strong></div>
            <div class="grid grid-cols-3 gap-2 mb-3">
                ${subjects.map(s => `
                    <div class="subject-mini">
                        <div class="flex justify-between text-xs mb-1">
                            <span>${s.icon} ${s.short}</span>
                            <span class="text-gray-500">${formatMinutes(s.minutes)}</span>
                        </div>
                        <div class="progress-bar" style="height:8px;">
                            <div class="progress-fill" style="width:${s.coveragePct}%; background:${s.color};"></div>
                        </div>
                        <div class="text-xs text-gray-500 mt-1">${s.masteredPct.toFixed(0)}% mastered</div>
                    </div>
                `).join('')}
            </div>
            <div class="grid grid-cols-3 gap-2 text-center">
                <div><div class="text-lg font-bold">${formatMinutes(sum.today)}</div><div class="text-xs text-gray-500">Today (goal ${formatMinutes(sum.goalMin)})</div></div>
                <div><div class="text-lg font-bold">${formatMinutes(sum.thisWeek)}</div><div class="text-xs text-gray-500">This week</div></div>
                <div><div class="text-lg font-bold">${sum.streak}🔥</div><div class="text-xs text-gray-500">Day streak</div></div>
            </div>
            ${examLine.length ? `<div class="mt-3 text-sm text-gray-600 dark:text-gray-300">${examLine.join(' &nbsp;•&nbsp; ')}</div>` : ''}
            ${fc.daysNeeded ? `<div class="mt-1 text-xs text-gray-500">⏳ At ~${formatMinutes(fc.avgPerDay)}/day, remaining syllabus ≈ <strong>${Math.ceil(fc.daysNeeded)} days</strong>${fc.completionDate ? ` (around ${fc.completionDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })})` : ''}</div>` : ''}
            ${recs.length ? `
                <div class="mt-3 pt-3 border-t dark:border-gray-700">
                    <div class="text-xs font-semibold text-gray-500 mb-2">🎯 Suggested next (high-weight, not mastered)</div>
                    <div class="flex flex-wrap gap-2">
                        ${recs.map(r => `
                            <button class="rec-chip" onclick="openStudyModal({subjectId:'${r.sub.subjectId}', chapterId:'${r.sub.chapterId}', topicId:'${r.sub.topicId}'})">
                                <span class="status-dot-sm" style="background:${STATUS[r.status].color}"></span>
                                ${escapeHtml(r.sub.name)}
                                <span class="text-gray-400">· ${escapeHtml(r.chapter.name.slice(0, 24))}${r.chapter.name.length > 24 ? '…' : ''}</span>
                            </button>
                        `).join('')}
                    </div>
                </div>` : ''}
        </div>`;
}

// ---- chapter list -------------------------------------------------------

export function renderChapterList() {
    const listEl = document.getElementById('chapterList');
    if (!listEl) return;

    const subjectFilter = document.getElementById('syllabusSubjectFilter').value;
    const classFilter = document.getElementById('syllabusClassFilter').value;
    const statusFilter = document.getElementById('syllabusStatusFilter').value;
    const query = document.getElementById('syllabusSearch').value.trim().toLowerCase();

    listEl.innerHTML = '';

    // Search mode
    if (query) {
        const results = searchSyllabus(query);
        const groups = groupByChapter(results);
        const filtered = groups.filter(g =>
            (!subjectFilter || g.chapter.subjectId === subjectFilter) &&
            (!classFilter || String(g.chapter.class) === classFilter)
        );
        if (filtered.length === 0) {
            listEl.innerHTML = '<div class="stats-card text-center text-gray-500 py-8">No topics match your search.</div>';
            return;
        }
        filtered.forEach(({ chapter, hits }) => {
            const matchedSubs = hits.map(h => h.sub.id);
            listEl.appendChild(chapterCard(chapter, { statusFilter, highlightSubs: matchedSubs, search: query }));
        });
        return;
    }

    const chapters = CHAPTERS.filter(c =>
        (!subjectFilter || c.subjectId === subjectFilter) &&
        (!classFilter || String(c.class) === classFilter)
    );

    if (chapters.length === 0) {
        listEl.innerHTML = '<div class="stats-card text-center text-gray-500 py-8">No chapters match the filters.</div>';
        return;
    }

    // group by subject + class for readability
    const groups = [];
    chapters.forEach(c => {
        const key = `${c.subjectId}-${c.class}`;
        let g = groups.find(x => x.key === key);
        if (!g) { g = { key, subjectId: c.subjectId, class: c.class, chapters: [] }; groups.push(g); }
        g.chapters.push(c);
    });

    groups.forEach(g => {
        const subject = getSubject(g.subjectId);
        const header = document.createElement('div');
        header.className = 'syllabus-group-header';
        header.innerHTML = `<span class="subject-pill" style="background:${subject.color}">${subject.icon} ${subject.name}</span><span class="text-gray-500 text-sm font-medium">Class ${g.class}</span>`;
        listEl.appendChild(header);
        g.chapters.forEach(chapter => listEl.appendChild(chapterCard(chapter, { statusFilter })));
    });
}

function chapterCard(chapter, { statusFilter = '', highlightSubs = null, search = '' } = {}) {
    const subject = getSubject(chapter.subjectId);
    const prog = chapterProgress(chapter);

    // status filter: skip chapters with no subtopic in that status
    if (statusFilter) {
        const has = chapter.topics.some(t => t.subs.some(sub => effectiveStatus(sub.id) === statusFilter));
        if (!has) return document.createElement('div');
    }

    const card = document.createElement('div');
    card.className = 'chapter-card stats-card';
    card.dataset.chapterId = chapter.id;

    const statusCounts = {};
    chapter.topics.forEach(t => t.subs.forEach(sub => {
        const s = effectiveStatus(sub.id);
        statusCounts[s] = (statusCounts[s] || 0) + 1;
    }));

    card.innerHTML = `
        <div class="chapter-head" onclick="toggleChapter('${chapter.id}')">
            <div class="flex justify-between items-start gap-2">
                <div class="min-w-0">
                    <div class="text-xs text-gray-500 mb-1">Class ${chapter.class} • Chapter ${chapter.index}</div>
                    <div class="font-semibold text-base leading-snug">${escapeHtml(chapter.name)}</div>
                </div>
                <div class="chapter-chevron">▾</div>
            </div>
            <div class="flex gap-2 mt-2 flex-wrap">
                <span class="chapter-badge">⚖️ ${chapter.weight}%</span>
                <span class="chapter-badge">${ADV_PRIORITY[chapter.adv] || ''}</span>
                ${Object.entries(statusCounts).filter(([k]) => k !== 'not-started').map(([k, n]) =>
                    `<span class="chapter-badge" style="background:${STATUS[k].color}20;color:${STATUS[k].color}">${STATUS[k].label} ${n}</span>`).join('')}
            </div>
            <div class="progress-bar mt-2" style="height:8px;">
                <div class="progress-fill" style="width:${prog.pct}%; background:${subject.color};"></div>
            </div>
            <div class="text-xs text-gray-500 mt-1">${prog.touched}/${prog.total} sub-topics • ${formatMinutes(prog.minutes)} studied • ${prog.sessions} session${prog.sessions === 1 ? '' : 's'}</div>
        </div>
        <div class="chapter-body" id="chapter-body-${chapter.id}" style="display:none;">
            <div class="flex gap-2 mb-3">
                <button class="btn btn-primary text-sm py-1 px-3" onclick="openStudyModal({subjectId:'${chapter.subjectId}', chapterId:'${chapter.id}'})">＋ Log study session</button>
                <button class="btn btn-secondary text-sm py-1 px-3" onclick="expandAllSubtopics('${chapter.id}', true)">Expand</button>
                <button class="btn btn-secondary text-sm py-1 px-3" onclick="expandAllSubtopics('${chapter.id}', false)">Collapse</button>
            </div>
            ${chapter.topics.map(t => `
                <div class="topic-block">
                    <div class="topic-name">${escapeHtml(t.name)}</div>
                    ${t.subs.map(sub => subRow(sub, highlightSubs, search)).join('')}
                </div>
            `).join('')}
        </div>
    `;

    card.querySelectorAll('.subtopic-row').forEach(row => {
        const subId = row.dataset.sub;
        row.querySelector('.status-dot-btn').onclick = (e) => { e.stopPropagation(); cycleSubtopicStatus(subId); };
        row.querySelector('.sub-log-btn').onclick = (e) => {
            e.stopPropagation();
            openStudyModal({ subjectId: chapter.subjectId, chapterId: chapter.id, topicId: row.dataset.topic, subIds: [subId] });
        };
    });

    return card;
}

function subRow(sub, highlightSubs, search) {
    const status = effectiveStatus(sub.id);
    const p = getProgress(sub.id);
    const dim = highlightSubs && !highlightSubs.includes(sub.id);
    const nameHtml = search ? highlightText(sub.name, search) : escapeHtml(sub.name);
    return `
        <div class="subtopic-row ${dim ? 'dimmed' : ''}" data-sub="${sub.id}" data-topic="${sub.topicId}">
            <button class="status-dot-btn" style="background:${STATUS[status].color}" title="${STATUS[status].label} — click to change"></button>
            <span class="sub-name">${nameHtml}</span>
            ${p.min ? `<span class="sub-min">${formatMinutes(p.min)}</span>` : ''}
            <button class="sub-log-btn" title="Log study for this sub-topic">＋</button>
        </div>
    `;
}

export function toggleChapter(chapterId) {
    const body = document.getElementById(`chapter-body-${chapterId}`);
    if (!body) return;
    const isHidden = body.style.display === 'none';
    body.style.display = isHidden ? 'block' : 'none';
    const card = body.closest('.chapter-card');
    if (card) card.classList.toggle('open', isHidden);
}

export function expandAllSubtopics(chapterId, expand) {
    const body = document.getElementById(`chapter-body-${chapterId}`);
    if (!body) return;
    body.style.display = expand ? 'block' : 'none';
}

export function cycleSubtopicStatus(subId) {
    const current = effectiveStatus(subId);
    const order = ['not-started', 'learning', 'practicing', 'revising', 'mastered'];
    const next = order[(order.indexOf(current) + 1) % order.length];
    setManualStatus(subId, next);
    renderSyllabus();
    updateStats();
}

// ---- study session modal ------------------------------------------------

let studyPreset = {};

export function openStudyModal(preset = {}) {
    studyPreset = { ...preset };
    document.getElementById('studyDate').value = preset.date || todayStr();

    populateStudySubjects(preset.subjectId || '');
    populateStudyChapters(preset.subjectId || '', preset.chapterId || '');
    populateStudyTopics(preset.chapterId || '', preset.topicId || '');
    renderStudySubtopics(preset.chapterId || '', preset.topicId || '', preset.subIds || []);

    document.getElementById('studyMinutes').value = preset.minutes || 60;
    document.getElementById('studyQuestions').value = preset.questions || 0;
    document.getElementById('studyConfidence').value = '3';
    document.getElementById('studyNote').value = '';

    const sourceSel = document.getElementById('studySource');
    if (!sourceSel.dataset.ready) {
        sourceSel.innerHTML = '';
        SOURCES.forEach(src => {
            const opt = document.createElement('option');
            opt.value = src;
            opt.textContent = src;
            sourceSel.appendChild(opt);
        });
        sourceSel.dataset.ready = '1';
    }
    sourceSel.value = 'Reference book';

    document.getElementById('studyModal').classList.add('active');
}

export function openStudyModalForSelectedDate() {
    const date = document.getElementById('selectedDate').dataset.date;
    closeTagSelectionModal();
    openStudyModal({ date });
}

export function closeStudyModal() {
    document.getElementById('studyModal').classList.remove('active');
}

export function saveStudySession() {
    const date = document.getElementById('studyDate').value;
    const subjectId = document.getElementById('studySubject').value;
    const chapterId = document.getElementById('studyChapter').value;
    const topicId = document.getElementById('studyTopic').value;
    const minutes = parseInt(document.getElementById('studyMinutes').value, 10);
    const questions = parseInt(document.getElementById('studyQuestions').value, 10) || 0;
    const confidence = parseInt(document.getElementById('studyConfidence').value, 10);
    const source = document.getElementById('studySource').value;
    const note = document.getElementById('studyNote').value.trim();

    const subIds = Array.from(document.querySelectorAll('#studySubtopics input[type="checkbox"]:checked')).map(cb => cb.value);

    if (!date) { customAlert('Please pick a date.', 'Missing Date'); return; }
    if (!subjectId || !chapterId) { customAlert('Please choose a subject and chapter.', 'Missing Selection'); return; }
    if (!minutes || minutes <= 0) { customAlert('Please enter how many minutes you studied.', 'Missing Minutes'); return; }
    if (subIds.length === 0) { customAlert('Select at least one sub-topic so your progress is tracked accurately.', 'Select Sub-topics'); return; }

    logSession({ date, subjectId, chapterId, topicId: topicId || null, subIds, minutes, questions, confidence, note, source });
    closeStudyModal();
    renderSyllabus();
    renderCalendar();
    renderDayStudyList();
    updateStats();
    renderStudyStats();
    updateNavBadge();
}

// ---- study modal selector helpers --------------------------------------

function populateStudySubjects(selected) {
    const sel = document.getElementById('studySubject');
    sel.innerHTML = '<option value="">Select subject…</option>';
    SUBJECTS.forEach(s => {
        const opt = document.createElement('option');
        opt.value = s.id;
        opt.textContent = `${s.icon} ${s.name}`;
        sel.appendChild(opt);
    });
    sel.value = selected || '';
    sel.onchange = () => {
        populateStudyChapters(sel.value, '');
        populateStudyTopics('', '');
        renderStudySubtopics('', '', []);
    };
}

function populateStudyChapters(subjectId, selected) {
    const sel = document.getElementById('studyChapter');
    sel.innerHTML = '<option value="">Select chapter…</option>';
    if (!subjectId) { sel.value = ''; return; }
    [...getChapters(subjectId, 11), ...getChapters(subjectId, 12)].forEach(c => {
        const opt = document.createElement('option');
        opt.value = c.id;
        opt.textContent = `Class ${c.class} • ${c.name}`;
        sel.appendChild(opt);
    });
    sel.value = selected || '';
    sel.onchange = () => {
        populateStudyTopics(sel.value, '');
        renderStudySubtopics(sel.value, '', []);
    };
}

function populateStudyTopics(chapterId, selected) {
    const sel = document.getElementById('studyTopic');
    sel.innerHTML = '<option value="">All topics in chapter</option>';
    const chapter = getChapter(chapterId);
    if (!chapter) { sel.value = ''; return; }
    chapter.topics.forEach(t => {
        const opt = document.createElement('option');
        opt.value = t.id;
        opt.textContent = t.name;
        sel.appendChild(opt);
    });
    sel.value = selected || '';
    sel.onchange = () => renderStudySubtopics(chapterId, sel.value, []);
}

function renderStudySubtopics(chapterId, topicId, selectedSubIds) {
    const box = document.getElementById('studySubtopics');
    const chapter = getChapter(chapterId);
    if (!chapter) { box.innerHTML = '<p class="text-sm text-gray-500">Pick a chapter first.</p>'; return; }

    const topics = topicId ? chapter.topics.filter(t => t.id === topicId) : chapter.topics;
    if (topics.length === 0) { box.innerHTML = '<p class="text-sm text-gray-500">No topics.</p>'; return; }

    box.innerHTML = topics.map(t => `
        <div class="topic-name" style="margin-top:6px;">${escapeHtml(t.name)}</div>
        ${t.subs.map(sub => {
            const status = effectiveStatus(sub.id);
            const checked = selectedSubIds.includes(sub.id) ? 'checked' : '';
            return `
                <label class="study-sub-row">
                    <input type="checkbox" value="${sub.id}" ${checked}>
                    <span class="status-dot-sm" style="background:${STATUS[status].color}"></span>
                    <span class="flex-1">${escapeHtml(sub.name)}</span>
                </label>
            `;
        }).join('')}
    `).join('');
}

export function saveStudySettings() {
    const st = currentStudy();
    st.settings.examDateMain = document.getElementById('examDateMain').value || '';
    st.settings.examDateAdv = document.getElementById('examDateAdv').value || '';
    const goal = parseInt(document.getElementById('dailyGoalMin').value, 10);
    st.settings.dailyGoalMin = goal > 0 ? goal : 240;
    saveData();
    renderSyllabusOverview();
    updateNavBadge();
    customAlert('Settings saved.', '✅ Saved');
}

export function loadStudySettings() {
    const st = currentStudy();
    document.getElementById('examDateMain').value = st.settings.examDateMain || '';
    document.getElementById('examDateAdv').value = st.settings.examDateAdv || '';
    document.getElementById('dailyGoalMin').value = st.settings.dailyGoalMin || 240;
}

// ---- study analytics (Stats tab) ---------------------------------------

export function renderStudyStats() {
    const el = document.getElementById('studyStatsSection');
    if (!el) return;
    const subjects = subjectStats();
    const sum = studySummary();
    const days = dailyMinutes(14);
    const max = Math.max(60, ...days.map(d => d.minutes));

    el.innerHTML = `
        <div class="stats-card">
            <h3 class="font-semibold mb-3">📚 JEE Study Analytics</h3>
            <div class="grid grid-cols-3 gap-2 text-center mb-4">
                <div><div class="text-lg font-bold">${formatMinutes(sum.total)}</div><div class="text-xs text-gray-500">Total studied</div></div>
                <div><div class="text-lg font-bold">${sum.streak}🔥</div><div class="text-xs text-gray-500">Day streak</div></div>
                <div><div class="text-lg font-bold">${sum.sessions}</div><div class="text-xs text-gray-500">Sessions</div></div>
            </div>
            <div class="text-xs font-semibold text-gray-500 mb-2">Study minutes — last 14 days</div>
            <div class="mini-bars">
                ${days.map(d => `
                    <div class="mini-bar-wrap" title="${d.date}: ${formatMinutes(d.minutes)}">
                        <div class="mini-bar" style="height:${Math.max(2, (d.minutes / max) * 72)}px; background:${d.minutes >= sum.goalMin ? '#10b981' : '#6366f1'};"></div>
                        <div class="mini-bar-label">${d.label.slice(0, 2)}</div>
                    </div>
                `).join('')}
            </div>
            <div class="text-xs font-semibold text-gray-500 mt-4 mb-2">Hours by subject</div>
            ${subjects.map(s => {
                const total = subjects.reduce((n, x) => n + x.minutes, 0) || 1;
                const pct = (s.minutes / total) * 100;
                return `
                    <div class="mb-2">
                        <div class="flex justify-between text-xs mb-1"><span>${s.icon} ${s.name}</span><span>${formatMinutes(s.minutes)} (${pct.toFixed(0)}%)</span></div>
                        <div class="progress-bar" style="height:8px;"><div class="progress-fill" style="width:${pct}%; background:${s.color};"></div></div>
                    </div>
                `;
            }).join('')}
        </div>`;
}

// ---- shared -------------------------------------------------------------

export function updateNavBadge() {
    const badge = document.getElementById('navTaskBadge');
    if (!badge) return;
    const due = window.__routlinDueCount ? window.__routlinDueCount() : 0;
    if (due > 0) {
        badge.style.display = 'inline-flex';
        badge.textContent = due;
    } else {
        badge.style.display = 'none';
    }
}

function highlightText(text, query) {
    if (!query) return escapeHtml(text);
    const idx = text.toLowerCase().indexOf(query.toLowerCase());
    if (idx === -1) return escapeHtml(text);
    return escapeHtml(text.slice(0, idx)) + '<mark>' + escapeHtml(text.slice(idx, idx + query.length)) + '</mark>' + escapeHtml(text.slice(idx + query.length));
}

function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// populate subject filter once
export function initSyllabusFilters() {
    const sel = document.getElementById('syllabusSubjectFilter');
    if (!sel || sel.dataset.ready) return;
    sel.innerHTML = '<option value="">All subjects</option>';
    SUBJECTS.forEach(s => {
        const opt = document.createElement('option');
        opt.value = s.id;
        opt.textContent = `${s.icon} ${s.name}`;
        sel.appendChild(opt);
    });
    sel.dataset.ready = '1';
}
