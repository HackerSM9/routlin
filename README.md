# Routlin — JEE Study Tracker & Daily Routine Analysis

Routlin is a PWA that combines a daily routine/activity tracker with a complete
**JEE (Main + Advanced) preparation suite**: the full Class 11 + 12 syllabus of
Physics, Chemistry and Mathematics broken down to chapters → topics → sub-topics,
study-session logging, coverage analytics and a task reminder system that keeps
nagging until the task is done.

## Features

### 📚 JEE Syllabus (Class 11 + 12)
- **72 chapters / 629 sub-topics** across Physics, Chemistry and Mathematics
  (JEE Main units + JEE Advanced extras such as states of matter, experimental
  skills and advanced problems).
- Every chapter shows **weightage** (approx. % of JEE Main marks) and an
  **Advanced priority** (🔥 high / 📘 medium / 📗 low) so you know where the
  marks are.
- Per sub-topic status: `Not started → Learning → Practicing → Revising →
  Mastered` — auto-derived from the time and questions you log, and overridable
  with one tap on the status dot.
- Full-text **search** across chapters, topics and sub-topics, plus filters for
  subject, class and status.

### 📖 Study tracking
- Log a session: date, subject, chapter, topic, **sub-topics**, minutes,
  questions solved, confidence (1–5), source (NCERT / PYQs / coaching / …) and a note.
- Log from the **Syllabus tab** (per sub-topic) or from the **calendar day**.
- Calendar days show total study time; tapping a day lists its sessions.
- Analytics: total hours, today vs daily goal, weekly hours, **study streak**,
  14-day bar chart, hours per subject, weighted coverage and a **completion
  forecast** based on your recent pace.
- **Suggested next** sub-topics: high-weight, not-yet-mastered items first.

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

### 🏷 Routine tracking (original)
Tags, calendar entries, statistics, streaks, goals, health tracking, dark mode,
JSON export, and cloud sync — all preserved.

## Tech

- Static PWA: `index.html`, `style.css`, `js/*.js`, `sw.js`, `manifest.json`.
- Backend: Cloudflare Worker + D1 (SQLite) — `worker.js` in this repo.
- No build step. Deploy the static files to GitHub Pages (or any static host)
  and the worker to Cloudflare.

## Enabling cloud sync for study & tasks

The app is **local-first**: study sessions and tasks are stored in
`localStorage` and work immediately. To sync them across devices, deploy the
updated `worker.js` and run the migration once:

```bash
wrangler d1 execute <YOUR_DB> --file=schema.sql
```

`schema.sql` only adds `study_sessions`, `study_meta` and `tasks` (plus
indexes). The worker tolerates old databases: if the new tables are missing it
skips study/task sync with a warning instead of failing, so existing accounts
keep working.

## Reminder behaviour (be honest with yourself)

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
| `js/syllabus.js` | JEE syllabus data (chapters → topics → sub-topics) |
| `js/study.js` | study-session engine: coverage, streaks, forecast |
| `js/syllabusUI.js` | syllabus tab UI, study modal, analytics |
| `js/tasks.js` | task CRUD + task list UI |
| `js/notifications.js` | permission, service-worker scheduling, nagging loop |
| `sw.js` | service worker: notification triggers + click actions |
| `worker.js` | Cloudflare Worker API (auth, sync, study/task sync) |
| `schema.sql` | D1 migration for study & task tables |
