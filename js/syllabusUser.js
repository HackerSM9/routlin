// ========================================
// USER SYLLABUS — editable layer over the base JEE syllabus
// Stores only the user's changes (add / rename / delete / reset) so the
// shared base data stays untouched and every edit survives sync.
// ========================================

import { SUBJECTS, CHAPTERS as BASE_CHAPTERS, ADV_PRIORITY } from './syllabus.js';
import { appData } from './config.js';
import { saveData } from './data.js';

const uid = (prefix) => `${prefix}x-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

export function defaultSyllabusState() {
    return {
        removedChapters: [],   // base chapter ids hidden by the user
        removedTopics: [],     // base topic ids hidden by the user
        removedSubtopics: [],  // base sub-topic ids hidden by the user
        chapters: {},          // id -> { name, weight, adv, custom, subjectId, class }
        topics: {},            // id -> { name, custom, chapterId }
        subtopics: {}          // id -> { name, custom, topicId }
    };
}

export function ensureSyllabus(userData) {
    if (!userData.syllabus) userData.syllabus = defaultSyllabusState();
    const s = userData.syllabus;
    if (!Array.isArray(s.removedChapters)) s.removedChapters = [];
    if (!Array.isArray(s.removedTopics)) s.removedTopics = [];
    if (!Array.isArray(s.removedSubtopics)) s.removedSubtopics = [];
    if (!s.chapters || typeof s.chapters !== 'object') s.chapters = {};
    if (!s.topics || typeof s.topics !== 'object') s.topics = {};
    if (!s.subtopics || typeof s.subtopics !== 'object') s.subtopics = {};
    return s;
}

export function currentSyllabusState() {
    return ensureSyllabus(appData.users[appData.currentUser]);
}

// ---- cache --------------------------------------------------------------

let cache = { dirty: true, chapters: [], topics: [], subtopics: [] };

export function invalidateSyllabusCache() {
    cache.dirty = true;
}

function subsForTopic(state, topicId) {
    return Object.entries(state.subtopics)
        .filter(([, s]) => s.custom && s.topicId === topicId)
        .map(([id, s]) => ({
            id,
            topicId,
            chapterId: null,
            subjectId: null,
            class: null,
            chapterName: null,
            topicName: null,
            name: s.name,
            custom: true
        }));
}

function build() {
    const state = currentSyllabusState();
    const chapters = [];

    const pushSubs = (subs, topic) => {
        // custom sub-topics added to a (possibly base) topic
        subsForTopic(state, topic.id).forEach(s => {
            s.chapterId = topic.chapterId;
            s.subjectId = topic.subjectId;
            s.class = topic.class;
            s.chapterName = topic.chapterName || null;
            s.topicName = topic.name;
            subs.push(s);
        });
    };

    for (const subject of SUBJECTS) {
        for (const cls of [11, 12]) {
            for (const base of BASE_CHAPTERS.filter(c => c.subjectId === subject.id && c.class === cls)) {
                if (state.removedChapters.includes(base.id)) continue;

                const chapter = {
                    id: base.id,
                    subjectId: subject.id,
                    subject: subject.name,
                    class: cls,
                    name: base.name,
                    weight: base.weight,
                    adv: base.adv,
                    index: base.index,
                    custom: false,
                    topics: []
                };

                const override = state.chapters[base.id];
                if (override) {
                    if (override.name) chapter.name = override.name;
                    if (override.weight != null && override.weight !== '') chapter.weight = Number(override.weight) || 0;
                    if (override.adv) chapter.adv = override.adv;
                }

                base.topics.forEach(t => {
                    if (state.removedTopics.includes(t.id)) return;
                    const topic = {
                        id: t.id,
                        chapterId: chapter.id,
                        subjectId: subject.id,
                        class: cls,
                        name: t.name,
                        chapterName: chapter.name,
                        subs: []
                    };
                    const tOverride = state.topics[t.id];
                    if (tOverride && tOverride.name) topic.name = tOverride.name;

                    t.subs.forEach(s => {
                        if (state.removedSubtopics.includes(s.id)) return;
                        const sub = { ...s };
                        const sOverride = state.subtopics[s.id];
                        if (sOverride && sOverride.name) sub.name = sOverride.name;
                        sub.custom = false;
                        topic.subs.push(sub);
                    });

                    pushSubs(topic.subs, topic);
                    chapter.topics.push(topic);
                });

                // custom topics added to this (base) chapter
                Object.entries(state.topics)
                    .filter(([, t]) => t.custom && t.chapterId === chapter.id)
                    .forEach(([id, t]) => {
                        const topic = {
                            id,
                            chapterId: chapter.id,
                            subjectId: subject.id,
                            class: cls,
                            name: t.name,
                            chapterName: chapter.name,
                            subs: []
                        };
                        pushSubs(topic.subs, topic);
                        chapter.topics.push(topic);
                    });

                chapter.subtopicCount = chapter.topics.reduce((n, t) => n + t.subs.length, 0);
                chapters.push(chapter);
            }

            // fully custom chapters
            Object.entries(state.chapters)
                .filter(([, c]) => c.custom && c.subjectId === subject.id && c.class === cls)
                .forEach(([id, c]) => {
                    const chapter = {
                        id,
                        subjectId: subject.id,
                        subject: subject.name,
                        class: cls,
                        name: c.name,
                        weight: Number(c.weight) || 0,
                        adv: c.adv || 'med',
                        index: 0,
                        custom: true,
                        topics: []
                    };
                    Object.entries(state.topics)
                        .filter(([, t]) => t.custom && t.chapterId === id)
                        .forEach(([tid, t]) => {
                            const topic = {
                                id: tid,
                                chapterId: id,
                                subjectId: subject.id,
                                class: cls,
                                name: t.name,
                                chapterName: chapter.name,
                                subs: []
                            };
                            pushSubs(topic.subs, topic);
                            chapter.topics.push(topic);
                        });
                    chapter.subtopicCount = chapter.topics.reduce((n, t) => n + t.subs.length, 0);
                    chapters.push(chapter);
                });
        }
    }

    // stable ordering: base chapters first (by subject/class/index), custom last
    chapters.sort((a, b) => {
        const sa = SUBJECTS.findIndex(s => s.id === a.subjectId);
        const sb = SUBJECTS.findIndex(s => s.id === b.subjectId);
        if (sa !== sb) return sa - sb;
        if (a.class !== b.class) return a.class - b.class;
        if (a.custom !== b.custom) return a.custom ? 1 : -1;
        return (a.index || 0) - (b.index || 0);
    });

    const topics = [];
    const subtopics = [];
    chapters.forEach(c => c.topics.forEach(t => {
        t.chapterName = c.name;
        topics.push(t);
        t.subs.forEach(s => {
            s.chapterId = c.id;
            s.subjectId = c.subjectId;
            s.class = c.class;
            s.chapterName = c.name;
            s.topicName = t.name;
            subtopics.push(s);
        });
    }));

    cache = { dirty: false, chapters, topics, subtopics };
    return cache;
}

function effective() {
    return cache.dirty ? build() : cache;
}

// ---- read API (all dynamic) --------------------------------------------

export function getAllChapters() { return effective().chapters; }
export function getAllTopics() { return effective().topics; }
export function getAllSubtopics() { return effective().subtopics; }
export function totalSubtopics() { return effective().subtopics.length; }
export function getChapters(subjectId, cls) { return effective().chapters.filter(c => c.subjectId === subjectId && c.class === cls); }
export function getChapter(chapterId) { return effective().chapters.find(c => c.id === chapterId) || null; }
export function getTopic(topicId) { return effective().topics.find(t => t.id === topicId) || null; }
export function getSubtopic(subtopicId) { return effective().subtopics.find(s => s.id === subtopicId) || null; }
export function getSubject(subjectId) { return SUBJECTS.find(s => s.id === subjectId); }
export { ADV_PRIORITY };

export function searchSyllabus(query) {
    const q = String(query || '').trim().toLowerCase();
    if (!q) return [];
    const results = [];
    for (const c of effective().chapters) {
        const chapterHit = c.name.toLowerCase().includes(q);
        for (const t of c.topics) {
            const topicHit = t.name.toLowerCase().includes(q);
            for (const s of t.subs) {
                if (chapterHit || topicHit || s.name.toLowerCase().includes(q)) {
                    results.push({ chapter: c, topic: t, sub: s });
                }
            }
        }
    }
    return results;
}

export function groupByChapter(results) {
    const map = new Map();
    results.forEach(r => {
        if (!map.has(r.chapter.id)) map.set(r.chapter.id, { chapter: r.chapter, hits: [] });
        map.get(r.chapter.id).hits.push(r);
    });
    return Array.from(map.values());
}

// ---- mutations ---------------------------------------------------------

function persist() {
    invalidateSyllabusCache();
    saveData();
}

export function addChapter({ subjectId, class: classNo, name, weight, adv }) {
    const state = currentSyllabusState();
    const id = uid('c');
    state.chapters[id] = {
        custom: true,
        subjectId,
        class: classNo,
        name: name.trim(),
        weight: Number(weight) || 0,
        adv: adv || 'med'
    };
    persist();
    return id;
}

export function updateChapter(id, { name, weight, adv }) {
    const state = currentSyllabusState();
    const base = BASE_CHAPTERS.find(c => c.id === id);
    if (base) {
        if (!state.chapters[id]) state.chapters[id] = { custom: false };
        if (name != null) state.chapters[id].name = name.trim();
        if (weight != null) state.chapters[id].weight = Number(weight) || 0;
        if (adv != null) state.chapters[id].adv = adv;
    } else if (state.chapters[id]) {
        if (name != null) state.chapters[id].name = name.trim();
        if (weight != null) state.chapters[id].weight = Number(weight) || 0;
        if (adv != null) state.chapters[id].adv = adv;
    }
    persist();
}

export function deleteChapter(id) {
    const state = currentSyllabusState();
    if (state.chapters[id] && state.chapters[id].custom) {
        delete state.chapters[id];
        Object.keys(state.topics).forEach(tid => {
            if (state.topics[tid].chapterId === id) delete state.topics[tid];
        });
        // remove custom sub-topics that belonged to those topics
        Object.keys(state.subtopics).forEach(sid => {
            const s = state.subtopics[sid];
            if (!state.topics[s.topicId]) delete state.subtopics[sid];
        });
    } else if (!state.removedChapters.includes(id)) {
        state.removedChapters.push(id);
    }
    persist();
}

export function addTopic(chapterId, name) {
    const state = currentSyllabusState();
    const id = uid('t');
    state.topics[id] = { custom: true, chapterId, name: name.trim() };
    persist();
    return id;
}

export function updateTopic(id, name) {
    const state = currentSyllabusState();
    const base = BASE_CHAPTERS.flatMap(c => c.topics).find(t => t.id === id);
    if (base) {
        if (!state.topics[id]) state.topics[id] = { custom: false, chapterId: base.chapterId };
        state.topics[id].name = name.trim();
    } else if (state.topics[id]) {
        state.topics[id].name = name.trim();
    }
    persist();
}

export function deleteTopic(id) {
    const state = currentSyllabusState();
    const base = BASE_CHAPTERS.flatMap(c => c.topics).find(t => t.id === id);
    if (base) {
        if (!state.removedTopics.includes(id)) state.removedTopics.push(id);
    } else {
        delete state.topics[id];
        Object.keys(state.subtopics).forEach(sid => {
            if (state.subtopics[sid].topicId === id) delete state.subtopics[sid];
        });
    }
    persist();
}

export function addSubtopic(topicId, name) {
    const state = currentSyllabusState();
    const id = uid('s');
    state.subtopics[id] = { custom: true, topicId, name: name.trim() };
    persist();
    return id;
}

export function updateSubtopic(id, name) {
    const state = currentSyllabusState();
    const base = BASE_CHAPTERS.flatMap(c => c.topics).flatMap(t => t.subs).find(s => s.id === id);
    if (base) {
        if (!state.subtopics[id]) state.subtopics[id] = { custom: false, topicId: base.topicId };
        state.subtopics[id].name = name.trim();
    } else if (state.subtopics[id]) {
        state.subtopics[id].name = name.trim();
    }
    persist();
}

export function deleteSubtopic(id) {
    const state = currentSyllabusState();
    const base = BASE_CHAPTERS.flatMap(c => c.topics).flatMap(t => t.subs).find(s => s.id === id);
    if (base) {
        if (!state.removedSubtopics.includes(id)) state.removedSubtopics.push(id);
    } else {
        delete state.subtopics[id];
    }
    persist();
}

export function resetSyllabus() {
    const userData = appData.users[appData.currentUser];
    if (!userData) return;
    userData.syllabus = defaultSyllabusState();
    persist();
}

export function isCustomChapter(id) {
    const state = currentSyllabusState();
    return !!(state.chapters[id] && state.chapters[id].custom);
}
