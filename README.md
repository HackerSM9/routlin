# Routlin — JEE Study Tracker

Routlin is a PWA built for JEE (Main + Advanced) preparation: the full Class 11 +
12 syllabus of Physics, Chemistry and Mathematics broken down to
chapters → topics → **sub-topics**, fully editable, with study-session logging,
coverage analytics and a task reminder system that keeps nagging until the task
is done. Everything is free — there is no premium tier and no locked feature.

## Features

### 📚 Editable JEE syllabus (Class 11 + 12)
- **72 chapters / 629 sub-topics** out of the box across Physics, Chemistry and
  Mathematics (JEE Main units + JEE Advanced extras such as states of matter,
  experimental skills and advanced problems).
- **Fully editable** — tap **✏️ Edit syllabus**:
  - add your own **chapter** (name, weightage, Advanced priority), **topic** or **sub-topic**
  - rename anything, delete anything
  - **↺ Reset syllabus to default JEE** restores the original tree
  - changes are stored per account and synced to the cloud
- Every chapter shows **weightage** (approx. % of JEE Main marks) and an
  **Advanced priority** (🔥 high / 📘 medium / 📗 low) so you know where the
  marks are.
- Per sub-topic status: `Not started → Learning → Practicing → Revising →
  Mastered` — auto-derived from the time and questions you log, and overridable
  with one tap on the status dot. Use **✓ Done** on a topic/chapter to mark a
  whole portion as finished in one step.
- Full-text **search** across chapters, topics and sub-topics, plus filters for
  subject, class and status.

### 📖 Study tracking
- Log a session: date, subject, chapter, topic, **sub-topics**, minutes,
  questions solved, confidence (1–5), source (NCERT / PYQs / coaching / …) and a note.
- Log from the **Syllabus tab** (per sub-topic) or from the **calendar day**.
- Calendar days show total study time; tapping a day lists its sessions.
- Analytics: total hours, today vs daily goal, weekly hours, **study streak**,
  14-day chart, hours per subject, weighted coverage, a **completion forecast**
  from your recent pace, and a "suggested next" list of high-weight,
  not-yet-mastered sub-topics.

### ✅ Tasks & reminders
- Tasks with due date/time, priority, repeat (daily/weekly), subject/chapter
  link and notes.
- **Persistent notifications** (`requireInteraction`) that stay on screen and
  **repeat every 15 minutes until you complete or delete the task**.
- Notification actions: **✓ Done** and **💤 Snooze 10m** — works even when the
  app is in the background.
- In-app red **"tasks due" pill** + badge on the Tasks tab, so reminders work
  even without notification permission.
- Reminders are scheduled with the **Service Worker + Notification Triggers**,
  so they fire while the browser is running even if the app tab is closed
  (install the PWA for the best experience).

### 🩺 Other
Health tracking (period log + predictions), dark mode, JSON export and cloud
sync.

## Tech

- Static PWA: `index.html`, `style.css`, `js/*.js`, `sw.js`, `manifest.json`.
- Backend: Cloudflare Worker + D1 (SQLite) — `worker.js` in this repo.
- No build step. Deploy the static files to GitHub Pages (or any static host)
  and the worker to Cloudflare.

## Enabling cloud sync for study, tasks & syllabus

The app is **local-first**: everything is stored in `localStorage` and works
immediately. To sync across devices, deploy the updated `worker.js` and run the
migration once:

```bash
wrangler d1 execute <YOUR_DB> --file=schema.sql
```

`schema.sql` only adds `study_sessions`, `study_meta`, `user_syllabus` and
`tasks` (plus indexes). The worker tolerates old databases: if the new tables
are missing it skips that sync with a warning instead of failing, so existing
accounts keep working.

## Reminder behaviour

- While the app is open: reminders fire and repeat every 15 min.
- While the browser runs but the tab is closed: scheduled reminders fire on
  browsers that support Notification Triggers (Chrome desktop/Android with the
  PWA installed).
- Install the app (**Add to Home Screen / Install app**) for the strongest
  background behaviour, and keep notification permission set to *Allow*.
- iOS/iPadOS: notifications for web apps require the app to be added to the
  Home Screen; the in-app reminder pill always works while the app is open.

## File map

| File | Purpose |
| --- | --- |
| `js/syllabus.js` | Base JEE syllabus data (chapters → topics → sub-topics) |
| `js/syllabusUser.js` | Editable layer: add/rename/delete + effective syllabus resolution |
| `js/study.js` | Study-session engine: coverage, streaks, forecast |
| `js/syllabusUI.js` | Syllabus tab UI, editor, study modal, analytics |
| `js/tasks.js` | Task CRUD + task list UI |
| `js/notifications.js` | Permission, service-worker scheduling, nagging loop |
| `js/stats.js` | Study statistics (distribution, trend, streaks) |
| `sw.js` | Service worker: notification triggers + click actions |
| `worker.js` | Cloudflare Worker API (auth, sync, study/task/syllabus sync) |
| `schema.sql` | D1 migration for the new tables |
