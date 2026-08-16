import type { RawCard } from '../types/card';

// The single runtime network dependency of the whole app: YGOPRODeck's free,
// keyless public API. Used only to sync the general card database into
// local SQLite — everything else (format banlists, card pools, cutoff
// dates) is static data curated at development time (see scripts/).
const BASE_URL = 'https://db.ygoprodeck.com/api/v7';

export interface DbVersionInfo {
  database_version: string;
  last_update: string;
}

export async function fetchDbVersion(): Promise<DbVersionInfo> {
  const res = await fetch(`${BASE_URL}/checkDBVer.php`);
  if (!res.ok) throw new Error(`checkDBVer.php failed with status ${res.status}`);
  const json = (await res.json()) as DbVersionInfo[];
  if (!Array.isArray(json) || json.length === 0) {
    throw new Error('checkDBVer.php returned an unexpected payload');
  }
  return json[0];
}

export async function fetchAllCards(): Promise<RawCard[]> {
  const res = await fetch(`${BASE_URL}/cardinfo.php`);
  if (!res.ok) throw new Error(`cardinfo.php failed with status ${res.status}`);
  const json = (await res.json()) as { data: RawCard[] };
  if (!json?.data || !Array.isArray(json.data)) {
    throw new Error('cardinfo.php returned an unexpected payload');
  }
  return json.data;
}
