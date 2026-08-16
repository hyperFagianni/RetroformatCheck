import type { SQLiteDatabase } from 'expo-sqlite';
import { getBaseLimitStatus } from '../logic/legality';
import { cardRowToRaw, type CardRow, type RawCard } from '../types/card';
import type { CardLimitStatus, FormatDefinition } from '../types/format';

export async function searchCardsByName(db: SQLiteDatabase, query: string, limit = 50): Promise<RawCard[]> {
  const trimmed = query.trim().toLowerCase();
  if (trimmed.length === 0) return [];
  const rows = await db.getAllAsync<CardRow>(
    'SELECT * FROM cards WHERE name_lower LIKE ? ORDER BY name ASC LIMIT ?',
    [`%${trimmed}%`, limit]
  );
  return rows.map(cardRowToRaw);
}

export async function getCardById(db: SQLiteDatabase, id: number): Promise<RawCard | null> {
  const row = await db.getFirstAsync<CardRow>('SELECT * FROM cards WHERE id = ?', [id]);
  return row ? cardRowToRaw(row) : null;
}

export async function getCardsByIds(db: SQLiteDatabase, ids: number[]): Promise<Map<number, RawCard>> {
  const unique = Array.from(new Set(ids));
  const result = new Map<number, RawCard>();
  if (unique.length === 0) return result;

  const CHUNK = 200;
  for (let i = 0; i < unique.length; i += CHUNK) {
    const chunk = unique.slice(i, i + CHUNK);
    const placeholders = chunk.map(() => '?').join(',');
    const rows = await db.getAllAsync<CardRow>(`SELECT * FROM cards WHERE id IN (${placeholders})`, chunk);
    for (const row of rows) {
      result.set(row.id, cardRowToRaw(row));
    }
  }
  return result;
}

export async function getCardCount(db: SQLiteDatabase): Promise<number> {
  const row = await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) as count FROM cards');
  return row?.count ?? 0;
}

export interface PoolCard extends RawCard {
  poolStatus: CardLimitStatus | 'excluded';
}

export interface CardPoolOptions {
  search?: string;
  /** When set, only cards whose `type` contains this (e.g. "Monster", "Spell", "Trap") are returned. */
  typeFilter?: string;
  /** When set, only cards with this pool status are returned. */
  statusFilter?: CardLimitStatus | 'excluded';
  limit?: number;
  offset?: number;
}

/**
 * Lists cards legal (by print date) in a format's card pool, annotated with
 * their banlist status. Explicit exclusions are dropped from the date-based
 * query and re-added via extraLegalIds only when confirmed legal.
 */
export async function getCardPoolForFormat(
  db: SQLiteDatabase,
  format: FormatDefinition,
  options: CardPoolOptions = {}
): Promise<{ cards: PoolCard[]; total: number }> {
  const { search = '', typeFilter, statusFilter, limit = 50, offset = 0 } = options;
  const searchLower = search.trim().toLowerCase();

  const excludedIds = format.exclusions.map(Number);
  const extraLegalIds = format.extraLegalIds.map(Number);

  const whereClauses = ['earliest_release_date IS NOT NULL', 'earliest_release_date <= ?'];
  const params: (string | number)[] = [format.legalCutoffDate];

  if (excludedIds.length > 0) {
    whereClauses.push(`id NOT IN (${excludedIds.map(() => '?').join(',')})`);
    params.push(...excludedIds);
  }
  if (searchLower.length > 0) {
    whereClauses.push('name_lower LIKE ?');
    params.push(`%${searchLower}%`);
  }
  if (typeFilter) {
    whereClauses.push('type LIKE ?');
    params.push(`%${typeFilter}%`);
  }

  const whereSql = whereClauses.join(' AND ');
  const dateEligibleRows = await db.getAllAsync<CardRow>(
    `SELECT * FROM cards WHERE ${whereSql} ORDER BY name ASC`,
    params
  );

  const byId = new Map<number, CardRow>(dateEligibleRows.map((r) => [r.id, r]));

  // Merge in extra-legal exceptions that the date query would have missed,
  // still respecting search/type filters and never re-adding an exclusion.
  for (const id of extraLegalIds) {
    if (byId.has(id) || excludedIds.includes(id)) continue;
    const row = await db.getFirstAsync<CardRow>('SELECT * FROM cards WHERE id = ?', [id]);
    if (!row) continue;
    if (searchLower && !row.name_lower.includes(searchLower)) continue;
    if (typeFilter && !(row.type ?? '').includes(typeFilter)) continue;
    byId.set(id, row);
  }

  let pool: PoolCard[] = Array.from(byId.values())
    .map((row) => {
      const raw = cardRowToRaw(row);
      const status: CardLimitStatus | 'excluded' = excludedIds.includes(row.id)
        ? 'excluded'
        : getBaseLimitStatus(format, row.id);
      return { ...raw, poolStatus: status };
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  if (statusFilter) {
    pool = pool.filter((c) => c.poolStatus === statusFilter);
  }

  const total = pool.length;
  return { cards: pool.slice(offset, offset + limit), total };
}
