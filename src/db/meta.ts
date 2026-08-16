import type { SQLiteDatabase } from 'expo-sqlite';

export async function getMeta(db: SQLiteDatabase, key: string): Promise<string | null> {
  const row = await db.getFirstAsync<{ value: string }>('SELECT value FROM meta WHERE key = ?', [key]);
  return row?.value ?? null;
}

export async function setMeta(db: SQLiteDatabase, key: string, value: string): Promise<void> {
  await db.runAsync('INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)', [key, value]);
}

export const META_KEYS = {
  DB_VERSION: 'card_db_version',
  LAST_SYNCED_AT: 'card_db_last_synced_at',
} as const;
