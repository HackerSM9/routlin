// ========================================
// ROUTLIN SERVICE WORKER
// Handles reminder notifications and notification actions so reminders can
// fire while the app page is closed (browser still running / installed PWA).
// ========================================

const VERSION = 'routlin-v1';

self.addEventListener('install', (event) => {
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    event.waitUntil(self.clients.claim());
});

function notificationOptions(body, tag, taskId) {
    return {
        body: body || '',
        tag: tag || 'routlin-reminder',
        requireInteraction: true,
        icon: 'images/fav.ico',
        badge: 'images/fav.ico',
        actions: [
            { action: 'complete', title: '✓ Done' },
            { action: 'snooze', title: '💤 Snooze 10m' }
        ],
        data: { taskId: taskId || null }
    };
}

// ---- scheduling from the page -------------------------------------------

self.addEventListener('message', (event) => {
    const data = event.data || {};

    if (data.type === 'schedule') {
        const { id, title, body, ts, tag } = data.task || {};
        if (!ts || !isFinite(ts)) return;

        const options = notificationOptions(body, tag || `task-${id}`, id);
        const useTrigger = typeof TimestampTrigger !== 'undefined';

        if (useTrigger) {
            // Notification Triggers: fires at the due time even if the page
            // is closed (installed PWA / supported browser).
            event.waitUntil(
                self.registration.showNotification(title || 'Routlin reminder', {
                    ...options,
                    showTrigger: new TimestampTrigger(ts)
                }).catch(() => {})
            );
        } else if (ts - Date.now() < 60000) {
            event.waitUntil(self.registration.showNotification(title || 'Routlin reminder', options).catch(() => {}));
        }
    }

    if (data.type === 'cancel') {
        event.waitUntil(
            self.registration.getNotifications(data.tag ? { tag: data.tag } : undefined)
                .then(notifications => notifications.forEach(n => n.close()))
                .catch(() => {})
        );
    }
});

// ---- notification clicks -------------------------------------------------

self.addEventListener('notificationclick', (event) => {
    const notification = event.notification;
    const taskId = (notification.data && notification.data.taskId) || null;
    const action = event.action || 'open';
    notification.close();

    const handle = async () => {
        const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
        if (clients && clients.length > 0) {
            const msgType = action === 'snooze' ? 'task-snooze' : 'task-complete';
            clients.forEach(client => client.postMessage({ type: msgType, id: taskId, minutes: 10 }));
            await clients[0].focus();
        } else {
            const base = new URL('./', self.location).href;
            const actionParam = action === 'snooze' ? 'snooze' : 'complete';
            const url = `${base}?action=${actionParam}&task=${encodeURIComponent(taskId || '')}&minutes=10`;
            await self.clients.openWindow(url);
        }
    };

    event.waitUntil(handle());
});

// ---- web push (reserved for a future push service) ----------------------

self.addEventListener('push', (event) => {
    let data = {};
    try { data = event.data ? event.data.json() : {}; } catch (e) { data = { title: 'Routlin', body: (event.data && event.data.text()) || '' }; }
    const title = data.title || 'Routlin reminder';
    const options = {
        body: data.body || '',
        tag: data.tag || 'routlin-push',
        icon: 'images/fav.ico',
        badge: 'images/fav.ico'
    };
    event.waitUntil(self.registration.showNotification(title, options));
});
