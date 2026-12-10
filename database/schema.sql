-- KaryaTech SQLite3 Database Schema
-- Encrypted at rest in GitHub Actions CI via SQLITE_ENCRYPTION_KEY

CREATE TABLE IF NOT EXISTS site_info (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS guidelines (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  badge TEXT NOT NULL,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS participants (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  state TEXT NOT NULL,
  product_name TEXT NOT NULL,
  category TEXT NOT NULL,
  status TEXT NOT NULL,
  demo_url TEXT DEFAULT '',
  summary TEXT NOT NULL,
  makakami TEXT NOT NULL,
  mosc TEXT NOT NULL,
  investor TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS audience (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  background TEXT NOT NULL,
  purpose TEXT NOT NULL,
  created_at TEXT NOT NULL
);
