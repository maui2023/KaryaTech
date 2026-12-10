-- KaryaTech SQLite3 Database Schema
-- Stored at rest ONLY as AES-256-GCM encrypted vault (database/karyatech.sqlite.enc)

CREATE TABLE IF NOT EXISTS admins (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL DEFAULT 'Administrator',
  password_hash TEXT NOT NULL,
  password_salt TEXT NOT NULL,
  kdf_algorithm TEXT NOT NULL DEFAULT 'PBKDF2-SHA256',
  kdf_iterations INTEGER NOT NULL DEFAULT 150000,
  role TEXT NOT NULL DEFAULT 'superadmin',
  is_active INTEGER NOT NULL DEFAULT 1,
  wrapped_dek TEXT NOT NULL DEFAULT '',
  wrap_iv TEXT NOT NULL DEFAULT '',
  wrap_salt TEXT NOT NULL DEFAULT '',
  last_login_at TEXT DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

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

CREATE TABLE IF NOT EXISTS integrations (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

