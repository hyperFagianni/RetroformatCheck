import type { SQLiteDatabase } from 'expo-sqlite';
import { fetchAllCards, fetchDbVersion } from '../api/ygoprodeck';
import setReleaseDates from '../data/setReleaseDates.json';
import { getEarliestReleaseDate } from '../logic/legality';
import type { RawCard } from '../types/card';
import { getMeta, META_KEYS, setMeta } from './meta';

const INSERT_SQL = `
  INSERT OR REPLACE INTO cards
    (id, name, name_lower, type, race, attribute, level, atk, def, archetype, sets_json, earliest_release_date, data_json)
  VALUES
    ($id, $name, $name_lower, $type, $race, $attribute, $level, $atk, $def, $archetype, $sets_json, $earliest_release_date, $data_json)
`;

const BATCH_SIZE = 200;

export type SyncProgress = { done: number; total: number };

async function insertCards(
  db: SQLiteDatabase,
  cards: RawCard[],
  onProgress?: (progress: SyncProgress) => void
): Promise<void> {
  const statement = await db.prepareAsync(INSERT_SQL);
  try {
    await db.execAsync('BEGIN TRANSACTION');
    for (let i = 0; i < cards.length; i++) {
      const card = cards[i];
      await statement.executeAsync({
        $id: card.id,
        $name: card.name,
        $name_lower: card.name.toLowerCase(),
        $type: card.type ?? null,
        $race: card.race ?? null,
        $attribute: card.attribute ?? null,
        $level: card.level ?? null,
        $atk: card.atk ?? null,
        $def: card.def ?? null,
        $archetype: card.archetype ?? null,
        $sets_json: card.card_sets ? JSON.stringify(card.card_sets) : null,
        $earliest_release_date: getEarliestReleaseDate(card, setReleaseDates),
        $data_json: JSON.stringify(card),
      });
      if (onProgress && (i % BATCH_SIZE === 0 || i === cards.length - 1)) {
        onProgress({ done: i + 1, total: cards.length });
      }
    }
    await db.execAsync('COMMIT');
  } catch (err) {
    await db.execAsync('ROLLBACK');
    throw err;
  } finally {
    await statement.finalizeAsync();
  }
}

export async function getLocalCardCount(db: SQLiteDatabase): Promise<number> {
  const row = await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) as count FROM cards');
  return row?.count ?? 0;
}

/**
 * Downloads the full YGOPRODeck card database and replaces the local cache.
 * Only ever called: (a) on first launch when the local cache is empty, or
 * (b) when the user explicitly asks for a refresh (or a background version
 * check found a newer database and the user confirms).
 */
export async function fullSync(db: SQLiteDatabase, onProgress?: (progress: SyncProgress) => void): Promise<void> {
  const [versionInfo, cards] = await Promise.all([fetchDbVersion(), fetchAllCards()]);
  await insertCards(db, cards, onProgress);
  await setMeta(db, META_KEYS.DB_VERSION, versionInfo.database_version);
  await setMeta(db, META_KEYS.LAST_SYNCED_AT, new Date().toISOString());
}

export type SyncStatus =
  | { state: 'ready'; version: string | null; cardCount: number }
  | { state: 'stale'; version: string | null; remoteVersion: string; cardCount: number };

/**
 * Offline-first check: if the local cache is empty, the caller must run
 * fullSync(). Otherwise this only *reports* whether a newer remote version
 * exists (best-effort — silently ignored if there's no connectivity) so the
 * UI can offer a manual "refresh" action. It never re-downloads on its own.
 */
export async function checkSyncStatus(db: SQLiteDatabase): Promise<SyncStatus> {
  const cardCount = await getLocalCardCount(db);
  const localVersion = await getMeta(db, META_KEYS.DB_VERSION);

  if (cardCount === 0) {
    return { state: 'stale', version: localVersion, remoteVersion: 'unknown', cardCount };
  }

  try {
    const remote = await fetchDbVersion();
    if (remote.database_version !== localVersion) {
      return { state: 'stale', version: localVersion, remoteVersion: remote.database_version, cardCount };
    }
  } catch {
    // Offline or API unreachable — that's fine, offline-first means we keep using the cache.
  }

  return { state: 'ready', version: localVersion, cardCount };
}
