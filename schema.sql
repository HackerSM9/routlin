-- ========================================
-- ROUTLIN DATABASE SCHEMA (Cloudflare D1 / SQLite)
-- Run this once against your D1 database to add the
-- JEE study-tracking and task-reminder tables.
--
--   wrangler d1 execute <DB_NAME> --file=schema.sql
--
-- All statements are idempotent (IF NOT EXISTS).
-- ========================================

-- ---------- existing tables (kept for a fresh deploy) ----------

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at INTEGER,
  last_login INTEGER
);

CREATE TABLE IF NOT EXISTS sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  token TEXT NOT NULL,
  created_at INTEGER,
  expires_at INTEGER
);

CREATE TABLE IF NOT EXISTS tags (
  user_id INTEGER NOT NULL,
  tag_id TEXT NOT NULL,
  name TEXT NOT NULL,
  color TEXT,
  created_at INTEGER,
  PRIMARY KEY (user_id, tag_id)
);

CREATE TABLE IF NOT EXISTS calendar_entries (
  user_id INTEGER NOT NULL,
  tag_id TEXT NOT NULL,
  date TEXT NOT NULL,
  created_at INTEGER,
  PRIMARY KEY (user_id, tag_id, date)
);

CREATE TABLE IF NOT EXISTS goals (
  user_id INTEGER NOT NULL,
  goal_id TEXT NOT NULL,
  tag_id TEXT NOT NULL,
  target_count INTEGER,
  period TEXT,
  created_at INTEGER,
  PRIMARY KEY (user_id, goal_id)
);

CREATE TABLE IF NOT EXISTS health_settings (
  user_id INTEGER PRIMARY KEY,
  avg_cycle_length INTEGER,
  avg_period_duration INTEGER,
  last_period_start TEXT,
  created_at INTEGER,
  updated_at INTEGER
);

CREATE TABLE IF NOT EXISTS period_entries (
  user_id INTEGER NOT NULL,
  entry_id TEXT NOT NULL,
  start_date TEXT,
  end_date TEXT,
  duration INTEGER,
  cycle_length INTEGER,
  created_at INTEGER,
  PRIMARY KEY (user_id, entry_id)
);

-- ---------- JEE study tracking (new) ----------

CREATE TABLE IF NOT EXISTS study_sessions (
  session_id TEXT NOT NULL,
  user_id INTEGER NOT NULL,
  date TEXT,
  subject_id TEXT,
  chapter_id TEXT,
  topic_id TEXT,
  sub_ids TEXT,            -- JSON array of sub-topic ids
  minutes INTEGER DEFAULT 0,
  questions INTEGER DEFAULT 0,
  confidence INTEGER DEFAULT 3,
  note TEXT,
  source TEXT,
  created_at INTEGER,
  PRIMARY KEY (user_id, session_id)
);

CREATE TABLE IF NOT EXISTS study_meta (
  user_id INTEGER PRIMARY KEY,
  settings TEXT,          -- JSON: daily goal, exam dates, target percentile
  progress TEXT           -- JSON: per-sub-topic progress + manual status
);

-- ---------- user's editable syllabus (new) ----------

CREATE TABLE IF NOT EXISTS user_syllabus (
  user_id INTEGER PRIMARY KEY,
  syllabus TEXT           -- JSON: chapters/topics/sub-topics edits
);

-- ---------- JEE task reminders (new) ----------

CREATE TABLE IF NOT EXISTS tasks (
  task_id TEXT NOT NULL,
  user_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  subject_id TEXT,
  chapter_id TEXT,
  due TEXT,
  priority TEXT,
  repeat TEXT,
  notes TEXT,
  done INTEGER DEFAULT 0,
  created_at INTEGER,
  completed_at INTEGER,
  snooze_until INTEGER,
  PRIMARY KEY (user_id, task_id)
);

CREATE INDEX IF NOT EXISTS idx_study_sessions_date ON study_sessions (user_id, date);
CREATE INDEX IF NOT EXISTS idx_tasks_due ON tasks (user_id, due);
