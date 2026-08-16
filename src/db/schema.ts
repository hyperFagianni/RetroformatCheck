import type { SQLiteDatabase } from 'expo-sqlite';

export async function initializeSchema(db: SQLiteDatabase): Promise<void> {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS cards (
      id INTEGER PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      name_lower TEXT NOT NULL,
      type TEXT,
      race TEXT,
      attribute TEXT,
      level INTEGER,
      atk INTEGER,
      def INTEGER,
      archetype TEXT,
      sets_json TEXT,
      -- Earliest known TCG release date across the card's printings that we
      -- have a date for (see src/data/setReleaseDates.json), precomputed at
      -- sync time so format cutoff-date queries can run in SQL.
      earliest_release_date TEXT,
      data_json TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_cards_name_lower ON cards(name_lower);
    CREATE INDEX IF NOT EXISTS idx_cards_type ON cards(type);
    CREATE INDEX IF NOT EXISTS idx_cards_earliest_release_date ON cards(earliest_release_date);

    CREATE TABLE IF NOT EXISTS meta (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL
    );
  `);
}
