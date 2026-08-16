// One-time, dev-time data collection script (NOT run by the app at runtime).
//
// Builds src/data/setReleaseDates.json: a map of `set_name -> earliest TCG
// release date`, sourced from YGOPRODeck's /api/v7/cardsets.php.
//
// The app uses this table to decide whether a card existed early enough to
// be legal in a given retro format: it looks at the card's `card_sets` (from
// the general card database synced at runtime) and finds the earliest
// release date among sets that appear here. Only sets released on/before
// SAFE_CUTOFF are kept, because any card whose earliest print is NOT in this
// (deliberately truncated) table must have first appeared after SAFE_CUTOFF —
// which is already well past every retro format's own legal-cutoff date, so
// the card is correctly treated as "too new" without needing the full,
// ever-growing set list.
//
// Re-run this only if a new retro format is added with a later cutoff date
// than SAFE_CUTOFF below.

const fs = require('fs');
const path = require('path');

const SAFE_CUTOFF = '2012-06-01';
const OUT_PATH = path.join(__dirname, '..', 'src', 'data', 'setReleaseDates.json');

async function main() {
  const res = await fetch('https://db.ygoprodeck.com/api/v7/cardsets.php');
  if (!res.ok) throw new Error(`cardsets.php returned ${res.status}`);
  const sets = await res.json();

  const dates = {};
  for (const s of sets) {
    if (!s.set_name || !s.tcg_date) continue;
    if (s.tcg_date > SAFE_CUTOFF) continue;
    // Duel Terminal was an arcade-exclusive parallel-card product, not a
    // retail TCG booster/structure/starter release. None of the retro
    // format communities (Edison, Tengu, ...) count it as a "legal set" —
    // including it would make cards debut early via their DT parallel print
    // instead of their real TCG booster debut (verified against YGOPRODeck's
    // own `format=edison` filter, which excludes DT-only-early cards like
    // the Duelist Revolution X-Saber/Genex/Mist Valley/Worm/Ally of Justice
    // archetypes even though Duel Terminal 1 predates them).
    if (/^Duel Terminal/i.test(s.set_name)) continue;
    const existing = dates[s.set_name];
    if (!existing || s.tcg_date < existing) {
      dates[s.set_name] = s.tcg_date;
    }
  }

  const sortedKeys = Object.keys(dates).sort();
  const sorted = {};
  for (const k of sortedKeys) sorted[k] = dates[k];

  fs.writeFileSync(OUT_PATH, JSON.stringify(sorted, null, 2) + '\n');
  console.log(`Wrote ${sortedKeys.length} sets (<= ${SAFE_CUTOFF}) to ${OUT_PATH}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
