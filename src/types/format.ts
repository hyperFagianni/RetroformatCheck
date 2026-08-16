// Static, hand-curated per-format data. One JSON file per format under
// src/data/formats/*.json — adding a new retro format means adding a new file
// that satisfies this shape and registering it in src/data/formats/index.ts.
// No app logic needs to change.

export interface FormatErrataEntry {
  /** YGOPRODeck card id */
  id: string;
  name: string;
  note: string;
}

export interface FormatDefinition {
  formatId: string;
  displayName: string;
  /** ISO date (YYYY-MM-DD) the banlist took effect */
  banlistDate: string;
  /** Human-readable name of the last legal set */
  legalCutoffSet: string;
  /** ISO date (YYYY-MM-DD) release of legalCutoffSet — cards first printed after this are not legal */
  legalCutoffDate: string;
  /** YGOPRODeck card ids forbidden (0 copies) */
  forbidden: string[];
  /** YGOPRODeck card ids limited to 1 copy */
  limited: string[];
  /** YGOPRODeck card ids limited to 2 copies (semi-limited) */
  semiLimited: string[];
  /**
   * YGOPRODeck card ids that are NOT legal in this format despite being
   * printed before legalCutoffDate (e.g. cards specifically called out as
   * excluded on the format's card-pool page). Effectively forbidden, but
   * kept separate so the reason shown to the user is accurate.
   */
  exclusions: string[];
  /**
   * YGOPRODeck card ids that WOULD be filtered out by the date cutoff
   * (e.g. reprinted later, or a print-date edge case) but are explicitly
   * confirmed legal by the format's own card pool page.
   */
  extraLegalIds: string[];
  /** Functional errata relevant to how a card plays in this format */
  errata: FormatErrataEntry[];
  /** Community reference site this data was curated from */
  sourceUrl: string;
  /** Short description shown on the format info screen */
  description: string;
  /**
   * Data curation confidence notes — surfaced in the app's format info
   * screen and the README so users/maintainers know what to double check.
   */
  verificationNotes: string[];
}

export type CardLimitStatus = 'forbidden' | 'limited' | 'semiLimited' | 'unlimited';
