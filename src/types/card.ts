// Shapes mirrored from YGOPRODeck's /api/v7/cardinfo.php response.
// Only the fields the app actually uses are declared; the API returns more.

export interface CardSetRef {
  set_name: string;
  set_code: string;
  set_rarity?: string;
  set_rarity_code?: string;
  set_price?: string;
}

export interface CardImage {
  id: number;
  image_url: string;
  image_url_small?: string;
  image_url_cropped?: string;
}

export interface RawCard {
  id: number;
  name: string;
  type: string;
  frameType?: string;
  desc: string;
  race?: string;
  archetype?: string;
  atk?: number;
  def?: number;
  level?: number;
  attribute?: string;
  card_sets?: CardSetRef[];
  card_images?: CardImage[];
}

// Row shape as stored/read from expo-sqlite. `data_json` holds the full RawCard
// so we never lose fields we didn't bother to index as columns.
export interface CardRow {
  id: number;
  name: string;
  name_lower: string;
  type: string | null;
  race: string | null;
  attribute: string | null;
  level: number | null;
  atk: number | null;
  def: number | null;
  archetype: string | null;
  sets_json: string | null;
  earliest_release_date: string | null;
  data_json: string;
}

export function cardRowToRaw(row: CardRow): RawCard {
  return JSON.parse(row.data_json) as RawCard;
}
