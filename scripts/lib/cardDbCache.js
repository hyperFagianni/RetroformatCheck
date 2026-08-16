// Shared helper for dev-time scripts: downloads (and locally caches) the full
// YGOPRODeck card database so repeated script runs during data curation don't
// keep re-fetching 14k+ cards. The cache is gitignored — it's scratch, not data.

const fs = require('fs');
const path = require('path');

const CACHE_DIR = path.join(__dirname, '..', '.cache');
const CACHE_PATH = path.join(CACHE_DIR, 'cardinfo.json');

async function loadAllCards({ forceRefresh = false } = {}) {
  if (!forceRefresh && fs.existsSync(CACHE_PATH)) {
    return JSON.parse(fs.readFileSync(CACHE_PATH, 'utf8'));
  }
  const res = await fetch('https://db.ygoprodeck.com/api/v7/cardinfo.php');
  if (!res.ok) throw new Error(`cardinfo.php returned ${res.status}`);
  const json = await res.json();
  const cards = json.data;
  fs.mkdirSync(CACHE_DIR, { recursive: true });
  fs.writeFileSync(CACHE_PATH, JSON.stringify(cards));
  return cards;
}

// Normalizes a card name for lookup: lowercases, unifies dash/quote variants,
// and collapses whitespace so cosmetic differences between how a community
// site writes a name and how YGOPRODeck writes it don't cause a miss.
function normalizeName(name) {
  return name
    .toLowerCase()
    .replace(/[‐-―]/g, '-') // hyphen/en/em dash variants -> "-"
    .replace(/[‘’]/g, "'") // curly single quotes -> "'"
    .replace(/[“”]/g, '"') // curly double quotes -> '"'
    .replace(/\s+/g, ' ')
    .trim();
}

function buildNameIndex(cards) {
  const index = new Map();
  for (const card of cards) {
    index.set(normalizeName(card.name), card);
  }
  return index;
}

module.exports = { loadAllCards, normalizeName, buildNameIndex, CACHE_PATH };
