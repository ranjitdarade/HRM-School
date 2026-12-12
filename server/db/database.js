import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { SERVER_CONFIG } from '../config.js';

let dbInstance = null;

export function getDb() {
  if (dbInstance) return dbInstance;

  fs.mkdirSync(path.dirname(SERVER_CONFIG.dbPath), { recursive: true });
  fs.mkdirSync(SERVER_CONFIG.uploadsDir, { recursive: true });

  const db = new DatabaseSync(SERVER_CONFIG.dbPath);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS admin_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'admin',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS website_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      draft_json TEXT NOT NULL,
      published_json TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      published_at TEXT
    );

    CREATE TABLE IF NOT EXISTS sections (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      type TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'published',
      draft_status TEXT NOT NULL DEFAULT 'published',
      is_archived INTEGER NOT NULL DEFAULT 0,
      display_order INTEGER NOT NULL,
      draft_order INTEGER NOT NULL,
      draft_content TEXT NOT NULL,
      published_content TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS trainers (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      designation TEXT NOT NULL,
      experience TEXT NOT NULL DEFAULT '',
      biography TEXT NOT NULL DEFAULT '',
      expertise TEXT NOT NULL DEFAULT '[]',
      photo_url TEXT NOT NULL DEFAULT '',
      linkedin_url TEXT NOT NULL DEFAULT '',
      social_urls TEXT NOT NULL DEFAULT '[]',
      display_order INTEGER NOT NULL,
      is_published INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS testimonials (
      id TEXT PRIMARY KEY,
      student_name TEXT NOT NULL,
      program TEXT NOT NULL DEFAULT '',
      quote TEXT NOT NULL,
      career_info TEXT NOT NULL DEFAULT '',
      photo_url TEXT NOT NULL DEFAULT '',
      display_order INTEGER NOT NULL,
      is_published INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS learning_schedule (
      id TEXT PRIMARY KEY,
      day TEXT NOT NULL,
      full_day TEXT NOT NULL,
      category TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      cta_text TEXT NOT NULL DEFAULT 'Register',
      cta_url TEXT NOT NULL DEFAULT '',
      display_order INTEGER NOT NULL,
      is_published INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS faqs (
      id TEXT PRIMARY KEY,
      question TEXT NOT NULL,
      answer TEXT NOT NULL,
      display_order INTEGER NOT NULL,
      is_published INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS community_items (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL DEFAULT '',
      caption TEXT NOT NULL DEFAULT '',
      image_url TEXT NOT NULL DEFAULT '',
      tone TEXT NOT NULL DEFAULT 'lavender',
      display_order INTEGER NOT NULL,
      is_published INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS media_library (
      id TEXT PRIMARY KEY,
      filename TEXT NOT NULL,
      original_name TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      size_bytes INTEGER NOT NULL,
      width INTEGER,
      height INTEGER,
      url TEXT NOT NULL,
      alt_text TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS leads (
      id TEXT PRIMARY KEY,
      full_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL,
      education TEXT NOT NULL,
      message TEXT NOT NULL DEFAULT '',
      source_cta TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );
  `);

  dbInstance = db;
  return dbInstance;
}
