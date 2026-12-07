// ========================================
// TASKS & REMINDERS
// To-do tasks with due date/time, priority, repeat and persistent
// browser notifications (nags until completed or deleted).
// ========================================

import { appData } from './config.js';
import { saveData } from './data.js';
import { SUBJECTS } from './syllabus.js';
import { getChapter, getSubject, getChapters } from './syllabusUser.js';
import { vibrateTabChange } from './haptics.js';
import { customAlert, customConfirm } from './modals.js';

let editingTaskId = null;

export function ensureTasks(userData) {
    if (!Array.isArray(userData.tasks)) userData.tasks = [];
    return userData.tasks;
}

export function currentTasks() {
    return ensureTasks(appData.users[appData.currentUser]);
}

export function getTask(id) {
    return currentTasks().find(t => t.id === id);
}

// ---- CRUD ---------------------------------------------------------------

export function addTask({ title, subjectId, chapterId, due, priority, repeat, notes }) {
    const task = {
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        title: title.trim(),
        subjectId: subjectId || null,
        chapterId: chapterId || null,
        due: due || null,                 // 'YYYY-MM-DDTHH:MM' (local)
        priority: priority || 'med',
        repeat: repeat || 'none',
        notes: notes || '',
        done: false,
        createdAt: Date.now(),
        completedAt: null,
        snoozeUntil: null
    };
    currentTasks().push(task);
    saveData();
    notifyTaskScheduled(task);
    emitTasksUpdated();
    return task;
}

export function updateTask(id, patch) {
    const task = getTask(id);
    if (!task) return null;
    Object.assign(task, patch);
    saveData();
    notifyTaskScheduled(task);
    emitTasksUpdated();
    return task;
}

export async function deleteTask(id) {
    const confirmation = await customConfirm('Delete this task permanently? Its reminder will stop.', 'Delete Task');
    if (!confirmation) return;
    const tasks = currentTasks();
    const idx = tasks.findIndex(t => t.id === id);
    if (idx !== -1) tasks.splice(idx, 1);
    notifyTaskCancelled(id);
    saveData();
    renderTasks();
    emitTasksUpdated();
}

export function completeTask(id) {
    const task = getTask(id);
    if (!task) return;
    task.done = true;
    task.completedAt = Date.now();
    notifyTaskCancelled(id);
    saveData();
    renderTasks();
    emitTasksUpdated();
}

export function uncompleteTask(id) {
    const task = getTask(id);
    if (!task) return;
    task.done = false;
    task.completedAt = null;
    saveData();
    notifyTaskScheduled(task);
    renderTasks();
    emitTasksUpdated();
}

export function snoozeTask(id, minutes) {
    const task = getTask(id);
    if (!task) return;
    task.snoozeUntil = Date.now() + minutes * 60000;
    saveData();
    notifyTaskScheduled(task);
    renderTasks();
    emitTasksUpdated();
}

// Repeating tasks: when a repeating task is completed, spawn the next occurrence
function spawnNextOccurrence(task) {
    if (task.repeat === 'none') return;
    const due = task.due ? new Date(task.due) : null;
    if (!due) return;
    const step = task.repeat === 'daily' ? 1 : 7;
    due.setDate(due.getDate() + step);
    addTask({
        title: task.title,
        subjectId: task.subjectId,
        chapterId: task.chapterId,
        due: toLocalInputValue(due),
        priority: task.priority,
        repeat: task.repeat,
        notes: task.notes
    });
}

export function completeTaskWithRepeat(id) {
    const task = getTask(id);
    if (!task) return;
    completeTask(id);
    if (task.repeat !== 'none') spawnNextOccurrence(task);
}

// ---- notification bridge (implemented in notifications.js) --------------
// Kept as indirection so tasks.js never imports notifications.js (avoids cycles).

export function notifyTaskScheduled(task) {
    window.dispatchEvent(new CustomEvent('routlin:task-scheduled', { detail: { task } }));
}

export function notifyTaskCancelled(taskId) {
    window.dispatchEvent(new CustomEvent('routlin:task-cancelled', { detail: { id: taskId } }));
}

// Let other modules (nav badge, reminder pill, task list) react to task changes
export function emitTasksUpdated() {
    window.dispatchEvent(new CustomEvent('routlin:tasks-updated'));
}

// ---- queries ------------------------------------------------------------

export function isOverdue(task) {
    return !task.done && task.due && new Date(task.due).getTime() < Date.now();
}

export function isDueSoon(task, withinMs = 30 * 60000) {
    if (task.done || !task.due) return false;
    const t = new Date(task.due).getTime();
    return t <= Date.now() + withinMs && t >= Date.now() - withinMs;
}

export function isSnoozed(task) {
    return task.snoozeUntil && task.snoozeUntil > Date.now();
}

export function pendingTasks() {
    return currentTasks()
        .filter(t => !t.done)
        .sort((a, b) => (a.due ? new Date(a.due).getTime() : Infinity) - (b.due ? new Date(b.due).getTime() : Infinity));
}

export function completedTasks() {
    return currentTasks()
        .filter(t => t.done)
        .sort((a, b) => (b.completedAt || 0) - (a.completedAt || 0));
}

export function tasksDueNow() {
    return pendingTasks().filter(t => t.due && new Date(t.due).getTime() <= Date.now() && !isSnoozed(t));
}

// ---- formatting helpers -------------------------------------------------

export function toLocalInputValue(date) {
    const d = date instanceof Date ? date : new Date(date);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function formatDue(task) {
    if (!task.due) return 'No due time';
    const due = new Date(task.due);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const dueDay = new Date(due.getFullYear(), due.getMonth(), due.getDate()).getTime();
    const time = due.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    if (dueDay === today) return task.done ? `Today ${time}` : `Today ${time}`;
    if (dueDay === today + 86400000) return `Tomorrow ${time}`;
    if (dueDay === today - 86400000) return `Yesterday ${time}`;
    const date = due.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    return `${date}, ${time}`;
}

export function dueState(task) {
    if (task.done) return 'done';
    if (isOverdue(task)) return 'overdue';
    if (task.due && new Date(task.due).getTime() - Date.now() < 3600000) return 'soon';
    return 'upcoming';
}

const PRIORITY = {
    high: { label: 'High', color: '#ef4444' },
    med:  { label: 'Med',  color: '#f59e0b' },
    low:  { label: 'Low',  color: '#9ca3af' }
};

// ---- rendering ----------------------------------------------------------

export function renderTasks() {
    const list = document.getElementById('tasksList');
    if (!list) return;
    const tasks = currentTasks();

    if (tasks.length === 0) {
        list.innerHTML = `
            <div class="stats-card text-center text-gray-500 py-8">
                <div class="text-4xl mb-2">📝</div>
                <p>No tasks yet.</p>
                <p class="text-sm mt-1">Add a task with a due time and Routlin will keep reminding you until it's done.</p>
            </div>`;
        renderTasksSummary();
        return;
    }

    const pending = pendingTasks();
    const completed = completedTasks();
    const now = Date.now();

    list.innerHTML = '';

    if (pending.length === 0) {
        list.innerHTML += `<div class="stats-card text-center text-green-600 py-6 mb-4">✅ All tasks completed. Great work!</div>`;
    }

    pending.forEach(task => list.appendChild(taskCard(task, now)));
    if (completed.length > 0) {
        const doneHeader = document.createElement('div');
        doneHeader.className = 'text-sm font-semibold text-gray-500 mt-6 mb-2';
        doneHeader.textContent = `Completed (${completed.length})`;
        list.appendChild(doneHeader);
        completed.slice(0, 20).forEach(task => list.appendChild(taskCard(task, now)));
    }

    renderTasksSummary();
}

function taskCard(task, now) {
    const card = document.createElement('div');
    card.className = `task-card stats-card ${dueState(task)}`;
    card.dataset.taskId = task.id;

    const subject = task.subjectId ? getSubject(task.subjectId) : null;
    const chapter = task.chapterId ? getChapter(task.chapterId) : null;
    const p = PRIORITY[task.priority] || PRIORITY.med;
    const snoozed = isSnoozed(task);
    const overdue = isOverdue(task) && !task.done;

    card.innerHTML = `
        <div class="flex items-start gap-3">
            <button class="task-check ${task.done ? 'checked' : ''}" title="${task.done ? 'Mark as pending' : 'Mark complete'}">
                ${task.done ? '✓' : ''}
            </button>
            <div class="flex-1 min-w-0">
                <div class="flex items-center gap-2 flex-wrap">
                    <span class="task-title ${task.done ? 'line-through text-gray-400' : ''}">${escapeHtml(task.title)}</span>
                    <span class="task-priority" style="background:${p.color}">${p.label}</span>
                    ${task.repeat !== 'none' ? `<span class="task-repeat" title="Repeats ${task.repeat}">🔁 ${task.repeat}</span>` : ''}
                    ${overdue ? '<span class="task-overdue-badge">OVERDUE</span>' : ''}
                    ${snoozed ? `<span class="task-snoozed-badge">💤 ${new Date(task.snoozeUntil).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}</span>` : ''}
                </div>
                <div class="task-meta">
                    ${subject ? `<span class="task-chip" style="background:${subject.color}20;color:${subject.color}">${subject.icon} ${subject.short}</span>` : ''}
                    ${chapter ? `<span class="task-chapter">${escapeHtml(chapter.name)}</span>` : ''}
                    <span class="${overdue ? 'text-red-500 font-semibold' : ''}">🕐 ${formatDue(task)}</span>
                </div>
                ${task.notes ? `<div class="task-notes">${escapeHtml(task.notes)}</div>` : ''}
            </div>
        </div>
        <div class="task-actions">
            ${task.done
                ? `<button class="task-action undo">↩ Undo</button>`
                : `<button class="task-action done">✓ Done</button>
                   <button class="task-action snooze">💤 Snooze 1h</button>`}
            <button class="task-action edit">✏️ Edit</button>
            <button class="task-action delete">🗑 Delete</button>
        </div>
    `;

    card.querySelector('.task-check').onclick = () => task.done ? uncompleteTask(task.id) : completeTaskWithRepeat(task.id);
    const doneBtn = card.querySelector('.task-action.done');
    if (doneBtn) doneBtn.onclick = () => completeTaskWithRepeat(task.id);
    const undoBtn = card.querySelector('.task-action.undo');
    if (undoBtn) undoBtn.onclick = () => uncompleteTask(task.id);
    const snoozeBtn = card.querySelector('.task-action.snooze');
    if (snoozeBtn) snoozeBtn.onclick = () => snoozeTask(task.id, 60);
    card.querySelector('.task-action.edit').onclick = () => openEditTaskModal(task.id);
    card.querySelector('.task-action.delete').onclick = () => deleteTask(task.id);

    return card;
}

function renderTasksSummary() {
    const el = document.getElementById('tasksSummary');
    if (!el) return;
    const pending = pendingTasks();
    const overdue = pending.filter(isOverdue).length;
    const dueToday = pending.filter(t => t.due && formatDue(t).startsWith('Today')).length;
    const doneToday = currentTasks().filter(t => t.done && t.completedAt && new Date(t.completedAt).toDateString() === new Date().toDateString()).length;

    el.innerHTML = `
        <div class="task-summary-grid">
            <div class="task-summary-item"><div class="task-summary-num ${overdue ? 'text-red-500' : ''}">${overdue}</div><div class="task-summary-label">Overdue</div></div>
            <div class="task-summary-item"><div class="task-summary-num">${dueToday}</div><div class="task-summary-label">Due today</div></div>
            <div class="task-summary-item"><div class="task-summary-num">${pending.length - dueToday}</div><div class="task-summary-label">Upcoming</div></div>
            <div class="task-summary-item"><div class="task-summary-num text-green-600">${doneToday}</div><div class="task-summary-label">Done today</div></div>
        </div>`;
}

// ---- modals -------------------------------------------------------------

export function openAddTaskModal(preset = {}) {
    editingTaskId = null;
    document.getElementById('taskModalTitle').textContent = 'Add Task';
    document.getElementById('taskTitle').value = preset.title || '';
    document.getElementById('taskDue').value = preset.due || defaultDueValue();
    document.getElementById('taskPriority').value = 'med';
    document.getElementById('taskRepeat').value = 'none';
    document.getElementById('taskNotes').value = '';
    populateSubjectChapter('taskSubject', 'taskChapter', preset.subjectId || '', preset.chapterId || '');
    document.getElementById('taskModal').classList.add('active');
}

export function openEditTaskModal(taskId) {
    const task = getTask(taskId);
    if (!task) return;
    editingTaskId = taskId;
    document.getElementById('taskModalTitle').textContent = 'Edit Task';
    document.getElementById('taskTitle').value = task.title;
    document.getElementById('taskDue').value = task.due || '';
    document.getElementById('taskPriority').value = task.priority;
    document.getElementById('taskRepeat').value = task.repeat;
    document.getElementById('taskNotes').value = task.notes || '';
    populateSubjectChapter('taskSubject', 'taskChapter', task.subjectId, task.chapterId);
    document.getElementById('taskModal').classList.add('active');
}

export function closeTaskModal() {
    document.getElementById('taskModal').classList.remove('active');
}

export function saveTask() {
    const title = document.getElementById('taskTitle').value.trim();
    const due = document.getElementById('taskDue').value;
    const priority = document.getElementById('taskPriority').value;
    const repeat = document.getElementById('taskRepeat').value;
    const notes = document.getElementById('taskNotes').value.trim();
    const subjectId = document.getElementById('taskSubject').value || null;
    const chapterId = document.getElementById('taskChapter').value || null;

    if (!title) {
        customAlert('Please enter a task title.', 'Missing Title');
        return;
    }
    if (!due) {
        customAlert('Please set a due date & time so the reminder can fire.', 'Missing Due Time');
        return;
    }

    if (editingTaskId) {
        updateTask(editingTaskId, { title, due, priority, repeat, notes, subjectId, chapterId });
    } else {
        addTask({ title, subjectId, chapterId, due, priority, repeat, notes });
    }

    closeTaskModal();
    renderTasks();
}

function populateSubjectChapter(subjectSelId, chapterSelId, selectedSubject, selectedChapter) {
    const subjectSel = document.getElementById(subjectSelId);
    const chapterSel = document.getElementById(chapterSelId);
    subjectSel.innerHTML = '<option value="">No subject</option>';
    SUBJECTS.forEach(s => {
        const opt = document.createElement('option');
        opt.value = s.id;
        opt.textContent = `${s.icon} ${s.name}`;
        subjectSel.appendChild(opt);
    });
    subjectSel.value = selectedSubject || '';

    chapterSel.innerHTML = '<option value="">No chapter</option>';
    const subjectId = subjectSel.value;
    if (subjectId) {
        [...getChapters(subjectId, 11), ...getChapters(subjectId, 12)].forEach(c => {
            const opt = document.createElement('option');
            opt.value = c.id;
            opt.textContent = `Class ${c.class} • ${c.name}`;
            chapterSel.appendChild(opt);
        });
    }
    chapterSel.value = selectedChapter || '';

    subjectSel.onchange = () => populateSubjectChapter(subjectSelId, chapterSelId, subjectSel.value, '');
}

function defaultDueValue() {
    const d = new Date();
    d.setHours(d.getHours() + 1, 0, 0, 0);
    return toLocalInputValue(d);
}

function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// Re-render when notifications.js mutates task state
window.addEventListener('routlin:tasks-updated', () => renderTasks());
