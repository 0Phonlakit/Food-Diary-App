// The only module that talks to SQLite.
import * as SQLite from 'expo-sqlite';

import type { Nutrients } from '../domain/nutrients';
import type { Profile } from '../domain/targets';

export type Meal = 'breakfast' | 'lunch' | 'dinner' | 'snack';
export type Entry = {
  id: number;
  day: string;
  meal: Meal;
  foodId: string | null;
  name: string;
  grams: number;
  nutrients: Nutrients;
};
export type LogKind = 'water' | 'steps' | 'weight' | 'exercise';
export type Log = { id: number; day: string; kind: LogKind; value: number; note: string };
export type Settings = {
  profile: Profile | null;
  kcalOverride: number | null;
  serverUrl: string;
  serverToken: string;
};

export const DEFAULT_SETTINGS: Settings = { profile: null, kcalOverride: null, serverUrl: '', serverToken: '' };

let opened: Promise<SQLite.SQLiteDatabase> | null = null;

function open(): Promise<SQLite.SQLiteDatabase> {
  opened ??= SQLite.openDatabaseAsync('health.db').then(async (db) => {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS settings (id INTEGER PRIMARY KEY CHECK (id = 1), json TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS entries (
        id INTEGER PRIMARY KEY AUTOINCREMENT, day TEXT NOT NULL, meal TEXT NOT NULL, foodId TEXT,
        name TEXT NOT NULL, grams REAL NOT NULL, nutrients TEXT NOT NULL,
        createdAt TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
      CREATE TABLE IF NOT EXISTS logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT, day TEXT NOT NULL, kind TEXT NOT NULL, value REAL NOT NULL,
        note TEXT NOT NULL DEFAULT '', createdAt TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
      CREATE INDEX IF NOT EXISTS entries_day ON entries(day);
    `);
    return db;
  });
  return opened;
}

export async function loadAll(): Promise<{ settings: Settings; entries: Entry[]; logs: Log[] }> {
  const db = await open();
  const row = await db.getFirstAsync<{ json: string }>('SELECT json FROM settings WHERE id = 1');
  const entries = await db.getAllAsync<Omit<Entry, 'nutrients'> & { nutrients: string }>(
    'SELECT id, day, meal, foodId, name, grams, nutrients FROM entries ORDER BY id',
  );
  const logs = await db.getAllAsync<Log>('SELECT id, day, kind, value, note FROM logs ORDER BY id');
  return {
    settings: { ...DEFAULT_SETTINGS, ...(row ? (JSON.parse(row.json) as Partial<Settings>) : {}) },
    entries: entries.map((e) => ({ ...e, nutrients: JSON.parse(e.nutrients) as Nutrients })),
    logs,
  };
}

export async function saveSettings(settings: Settings): Promise<void> {
  const db = await open();
  await db.runAsync('INSERT OR REPLACE INTO settings (id, json) VALUES (1, ?)', JSON.stringify(settings));
}

export async function insertEntries(entries: Omit<Entry, 'id'>[]): Promise<void> {
  const db = await open();
  await db.withTransactionAsync(async () => {
    for (const e of entries) {
      await db.runAsync(
        'INSERT INTO entries (day, meal, foodId, name, grams, nutrients) VALUES (?, ?, ?, ?, ?, ?)',
        e.day, e.meal, e.foodId, e.name, e.grams, JSON.stringify(e.nutrients),
      );
    }
  });
}

export async function updateEntry(id: number, grams: number, nutrients: Nutrients): Promise<void> {
  const db = await open();
  await db.runAsync('UPDATE entries SET grams = ?, nutrients = ? WHERE id = ?', grams, JSON.stringify(nutrients), id);
}

export async function deleteEntry(id: number): Promise<void> {
  const db = await open();
  await db.runAsync('DELETE FROM entries WHERE id = ?', id);
}

export async function insertLog(log: Omit<Log, 'id'>): Promise<void> {
  const db = await open();
  await db.runAsync('INSERT INTO logs (day, kind, value, note) VALUES (?, ?, ?, ?)', log.day, log.kind, log.value, log.note);
}

export async function deleteLog(id: number): Promise<void> {
  const db = await open();
  await db.runAsync('DELETE FROM logs WHERE id = ?', id);
}

export async function wipe(): Promise<void> {
  const db = await open();
  await db.execAsync('DELETE FROM entries; DELETE FROM logs; DELETE FROM settings;');
}
