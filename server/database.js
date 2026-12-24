import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { DatabaseSync } from 'node:sqlite'

export function createRequestDatabase(databasePath) {
  mkdirSync(dirname(databasePath), { recursive: true })

  const db = new DatabaseSync(databasePath)
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      event_type TEXT NOT NULL,
      other_event TEXT,
      guests INTEGER NOT NULL,
      seating TEXT,
      menu TEXT,
      menu_price_per_guest INTEGER,
      menu_total INTEGER NOT NULL DEFAULT 0,
      event_date TEXT,
      date_unknown INTEGER NOT NULL DEFAULT 0,
      event_time TEXT,
      comment TEXT,
      needs_help INTEGER NOT NULL DEFAULT 0,
      consent INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `)

  const insertRequest = db.prepare(`
    INSERT INTO requests (
      name, phone, event_type, other_event, guests, seating, menu,
      menu_price_per_guest, menu_total, event_date, date_unknown, event_time,
      comment, needs_help, consent
    ) VALUES (
      @name, @phone, @event_type, @other_event, @guests, @seating, @menu,
      @menu_price_per_guest, @menu_total, @event_date, @date_unknown, @event_time,
      @comment, @needs_help, @consent
    )
  `)

  return { db, insertRequest }
}
