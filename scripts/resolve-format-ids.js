// One-time, dev-time data build script (NOT run by the app at runtime).
//
// Reads the human-curated card *names* in scripts/format-source-data.json,
// resolves each name to its YGOPRODeck card id against the full card
// database, and writes the final static src/data/formats/<id>.json files
// consumed by the app (matching the FormatDefinition shape in
// src/types/format.ts).
//
// Any name that fails to resolve is reported and the affected format's JSON
// is still written, but that name is skipped from its list — the run also
// exits non-zero so a broken name can never silently ship. Re-run after
// editing format-source-data.json.

const fs = require('fs');
const path = require('path');
const { loadAllCards, normalizeName, buildNameIndex } = require('./lib/cardDbCache');

const SOURCE_PATH = path.join(__dirname, 'format-source-data.json');
const SET_DATES_PATH = path.join(__dirname, '..', 'src', 'data', 'setReleaseDates.json');
const OUT_DIR = path.join(__dirname, '..', 'src', 'data', 'formats');

function resolveNameList(names, index, unresolved) {
  const ids = [];
  for (const name of names || []) {
    const card = index.get(normalizeName(name));
    if (!card) {
      unresolved.push(name);
      continue;
    }
    ids.push(String(card.id));
  }
  return ids;
}

async function main() {
  const source = JSON.parse(fs.readFileSync(SOURCE_PATH, 'utf8'));
  const setDates = JSON.parse(fs.readFileSync(SET_DATES_PATH, 'utf8'));
  const cards = await loadAllCards();
  const index = buildNameIndex(cards);

  let hadUnresolved = false;
  fs.mkdirSync(OUT_DIR, { recursive: true });

  for (const [formatId, def] of Object.entries(source)) {
    const unresolved = [];

    const forbidden = resolveNameList(def.forbiddenNames, index, unresolved);
    const limited = resolveNameList(def.limitedNames, index, unresolved);
    const semiLimited = resolveNameList(def.semiLimitedNames, index, unresolved);
    const exclusions = resolveNameList(def.exclusionNames, index, unresolved);
    const extraLegalIds = resolveNameList(def.extraLegalNames, index, unresolved);

    const errata = [];
    for (const entry of def.errata || []) {
      const card = index.get(normalizeName(entry.name));
      if (!card) {
        unresolved.push(entry.name);
        continue;
      }
      errata.push({ id: String(card.id), name: card.name, note: entry.note });
    }

    let legalCutoffDate = def.legalCutoffDateOverride;
    if (!legalCutoffDate) {
      legalCutoffDate = setDates[def.legalCutoffSet];
      if (!legalCutoffDate) {
        throw new Error(
          `[${formatId}] legalCutoffSet "${def.legalCutoffSet}" not found in setReleaseDates.json — ` +
            `add legalCutoffDateOverride in format-source-data.json or check the set name spelling.`
        );
      }
    }

    const output = {
      formatId,
      displayName: def.displayName,
      banlistDate: def.banlistDate,
      legalCutoffSet: def.legalCutoffSet,
      legalCutoffDate,
      forbidden,
      limited,
      semiLimited,
      exclusions,
      extraLegalIds,
      errata,
      sourceUrl: def.sourceUrl,
      description: def.description,
      verificationNotes: def.verificationNotes || [],
    };

    fs.writeFileSync(path.join(OUT_DIR, `${formatId}.json`), JSON.stringify(output, null, 2) + '\n');

    console.log(
      `[${formatId}] wrote ${forbidden.length} forbidden, ${limited.length} limited, ` +
        `${semiLimited.length} semi-limited, ${exclusions.length} exclusions, ` +
        `${extraLegalIds.length} extra-legal, ${errata.length} errata entries.`
    );
    if (unresolved.length > 0) {
      hadUnresolved = true;
      console.error(`[${formatId}] UNRESOLVED names (check spelling against YGOPRODeck):`);
      for (const n of unresolved) console.error(`  - ${n}`);
    }
  }

  if (hadUnresolved) {
    console.error('\nOne or more names failed to resolve. Fix them in format-source-data.json and re-run.');
    process.exit(1);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
