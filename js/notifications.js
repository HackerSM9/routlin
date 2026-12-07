// ========================================
// NOTIFICATIONS & REMINDER ENGINE
// Browser-only reminders:
//  • in-page nagging loop (works while the app is open)
//  • service worker + Notification Triggers (works while the browser
//    is running, even if the app tab is closed, on installed PWAs)
//  • requireInteraction notifications stay on screen until dismissed
// ========================================

import { appData } from './config.js';
import { saveData } from './data.js';
import { tasksDueNow, pendingTasks, snoozeTask, completeTask, ensureTasks } from './tasks.js';

const NAG_INTERVAL_MIN = 15;          // re-notify interval for still-pending tasks
const CHECK_INTERVAL_MS = 15000;      // how often the in-page engine checks
const lastNotified = {};              // taskId -> timestamp
let swRegistration = null;
let engineStarted = false;
let listenersBound = false;

export function notificationsSupported() {
    return 'Notification' in window;
}

export function notificationStatus() {
    if (!notificationsSupported()) return { supported: false, permission: 'unsupported', sw: false, triggers: false };
    return {
        supported: true,
        permission: Notification.permission,   // 'default' | 'granted' | 'denied'
        sw: !!swRegistration,
        triggers: 'showTrigger' in Notification.prototype
    };
}

// ---- service worker -----------------------------------------------------

export async function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return null;
    try {
        swRegistration = await navigator.serviceWorker.register('sw.js', { scope: './' });
        console.log('✅ Service worker registered:', swRegistration.scope);
        return swRegistration;
    } catch (error) {
        console.warn('⚠️ Service worker registration failed:', error);
        return null;
    }
}

export async function initNotifications() {
    await registerServiceWorker();
    bindListeners();
    startEngine();
    renderNotifStatus();
}

function bindListeners() {
    if (listenersBound) return;
    listenersBound = true;

    // Reminder scheduling requests coming from tasks.js
    window.addEventListener('routlin:task-scheduled', (e) => {
        scheduleWithServiceWorker(e.detail.task);
        renderNotifStatus();
    });
    window.addEventListener('routlin:task-cancelled', (e) => {
        cancelWithServiceWorker(e.detail.id);
    });
    // Any task change refreshes the in-app pill + nav badge immediately
    window.addEventListener('routlin:tasks-updated', () => {
        checkDueTasks();
    });

    // Actions performed inside the notification (service worker)
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.addEventListener('message', (event) => {
            const data = event.data || {};
            if (data.type === 'task-complete') {
                completeTask(data.id);
            } else if (data.type === 'task-snooze') {
                snoozeTask(data.id, data.minutes || 10);
            }
            window.dispatchEvent(new CustomEvent('routlin:tasks-updated'));
        });
    }
}

// ---- scheduling through the service worker ------------------------------

function scheduleWithServiceWorker(task) {
    if (!swRegistration || !task || !task.due || task.done) return;
    if (!('serviceWorker' in navigator)) return;
    const ts = new Date(task.due).getTime();
    if (!isFinite(ts)) return;
    navigator.serviceWorker.ready.then(reg => {
        reg.active && reg.active.postMessage({
            type: 'schedule',
            task: { id: task.id, title: task.title, body: taskBody(task), ts, tag: `task-${task.id}` }
        });
    }).catch(() => {});
}

function cancelWithServiceWorker(taskId) {
    if (!('serviceWorker' in navigator)) return;
    navigator.serviceWorker.ready.then(reg => {
        reg.active && reg.active.postMessage({ type: 'cancel', tag: `task-${taskId}` });
    }).catch(() => {});
}

function taskBody(task) {
    const due = new Date(task.due);
    return `Due ${due.toLocaleString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}`;
}

// ---- the nagging engine -------------------------------------------------

function startEngine() {
    if (engineStarted) return;
    engineStarted = true;
    setInterval(checkDueTasks, CHECK_INTERVAL_MS);
    checkDueTasks();
}

export function checkDueTasks() {
    if (!appData.currentUser) return;
    const status = notificationStatus();
    const due = tasksDueNow();

    // expose due count to other tabs (nav badge, overview)
    window.__routlinDueCount = () => tasksDueNow().length;
    const badge = document.getElementById('navTaskBadge');
    if (badge) {
        if (due.length > 0) {
            badge.style.display = 'inline-flex';
            badge.textContent = due.length;
        } else {
            badge.style.display = 'none';
        }
    }

    // In-app nagging banner always works (even without notification permission)
    renderDuePill(due.length);

    if (status.permission !== 'granted') return;

    const now = Date.now();
    due.forEach(task => {
        const last = lastNotified[task.id] || 0;
        if (now - last < NAG_INTERVAL_MIN * 60000) return;
        lastNotified[task.id] = now;
        showTaskNotification(task);
    });
}

export function showTaskNotification(task) {
    const title = task.title;
    const options = {
        body: taskBody(task),
        tag: `task-${task.id}`,
        requireInteraction: true,     // stays on screen until the user acts
        icon: 'images/fav.ico',
        badge: 'images/fav.ico',
        actions: [
            { action: 'complete', title: '✓ Done' },
            { action: 'snooze', title: '💤 Snooze 10m' }
        ],
        data: { taskId: task.id }
    };
    if (swRegistration) {
        swRegistration.showNotification(title, options).catch(() => {});
    } else {
        try { new Notification(title, options); } catch (e) { /* ignore */ }
    }
}

// ---- UI -----------------------------------------------------------------

export async function enableNotifications() {
    if (!notificationsSupported()) {
        renderNotifStatus();
        return false;
    }
    try {
        const result = await Notification.requestPermission();
        await registerServiceWorker();
        renderNotifStatus();
        if (result === 'granted') {
            // Schedule all pending tasks with the service worker
            pendingTasks().forEach(scheduleWithServiceWorker);
            // Confirm with a test notification
            if (swRegistration) {
                swRegistration.showNotification('Routlin reminders are ON 🔔', {
                    body: 'You will be reminded about tasks until they are completed.',
                    tag: 'routlin-test',
                    icon: 'images/fav.ico'
                }).catch(() => {});
            }
        }
        return result === 'granted';
    } catch (error) {
        console.warn('Notification permission error:', error);
        return false;
    }
}

export function renderNotifStatus() {
    const el = document.getElementById('notifStatus');
    if (!el) return;
    const s = notificationStatus();
    if (!s.supported) {
        el.innerHTML = `<span class="notif-pill notif-off">🔕 Notifications not supported in this browser — in-app reminders still work.</span>`;
        return;
    }
    if (s.permission === 'granted') {
        const extra = s.triggers
            ? ' • background scheduling on'
            : ' • tip: install the app (Add to Home Screen) to get reminders while the tab is closed';
        el.innerHTML = `<span class="notif-pill notif-on">🔔 Reminders ON${extra}</span>`;
    } else if (s.permission === 'denied') {
        el.innerHTML = `<span class="notif-pill notif-off">🔕 Notifications blocked — <button class="link-btn" id="notifHelpBtn">how to enable</button>. In-app reminders still work.</span>`;
        const help = document.getElementById('notifHelpBtn');
        if (help) help.onclick = () => alert('Notifications are blocked for this site.\n\nChrome: tap the ⓘ / lock icon in the address bar → Site settings → Notifications → Allow.\n\nThen reload the app.');
    } else {
        el.innerHTML = `<div class="flex items-center gap-3 flex-wrap">
                <button class="btn btn-primary" id="enableNotifBtn">🔔 Enable reminders</button>
                <span class="text-xs text-gray-500">Get notified even outside the app — reminders repeat until you complete or delete the task.</span>
            </div>`;
        const btn = document.getElementById('enableNotifBtn');
        if (btn) btn.onclick = enableNotifications;
    }
}

function renderDuePill(count) {
    let pill = document.getElementById('dueReminderPill');
    const mainApp = document.getElementById('mainApp');
    if (!mainApp) return;

    if (count === 0) {
        if (pill) pill.remove();
        return;
    }
    if (!pill) {
        pill = document.createElement('button');
        pill.id = 'dueReminderPill';
        pill.className = 'due-pill';
        pill.onclick = () => window.switchTab && window.switchTab('tasks');
        mainApp.prepend(pill);
    }
    const tasks = tasksDueNow();
    const first = tasks[0];
    pill.innerHTML = `🔔 <strong>${count}</strong> task${count > 1 ? 's' : ''} due${first ? ` — <span class="due-pill-title">${escapeHtml(first.title)}</span>` : ''} <span class="due-pill-cta">view →</span>`;
}

function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// Handle notification actions when the app was opened from a notification
export function handleNotificationQueryParams() {
    const params = new URLSearchParams(window.location.search);
    const action = params.get('action');
    const taskId = params.get('task');
    if (!action || !taskId) return;
    const tasks = ensureTasks(appData.users[appData.currentUser] || {});
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        if (action === 'complete') completeTask(taskId);
        else if (action === 'snooze') snoozeTask(taskId, Number(params.get('minutes')) || 10);
    }
    // clean the URL
    const url = window.location.pathname + window.location.hash;
    window.history.replaceState({}, document.title, url);
}
