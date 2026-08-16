import type { RawCard } from '../types/card';
import type { CardLimitStatus, FormatDefinition } from '../types/format';
import type { CardVerdict, DeckLegalityResult, DeckSection, ParsedDeck } from '../types/legality';

export type SetReleaseDates = Record<string, string>;

export function allowedCopiesForStatus(status: CardLimitStatus): number {
  switch (status) {
    case 'forbidden':
      return 0;
    case 'limited':
      return 1;
    case 'semiLimited':
      return 2;
    case 'unlimited':
      return 3;
  }
}

/**
 * Base banlist status for a card in a format, ignoring release-date and
 * exclusion/extra-legal overrides (those are handled by evaluateCard).
 */
export function getBaseLimitStatus(format: FormatDefinition, cardId: number): CardLimitStatus {
  const id = String(cardId);
  if (format.forbidden.includes(id)) return 'forbidden';
  if (format.limited.includes(id)) return 'limited';
  if (format.semiLimited.includes(id)) return 'semiLimited';
  return 'unlimited';
}

/**
 * Earliest known TCG release date for a card, based on its `card_sets` cross
 * referenced against the curated setReleaseDates table. Returns null if none
 * of the card's sets are in the table (meaning its earliest print is after
 * the table's cutoff — see scripts/fetch-set-release-dates.js).
 */
export function getEarliestReleaseDate(card: RawCard, setDates: SetReleaseDates): string | null {
  if (!card.card_sets || card.card_sets.length === 0) return null;
  let earliest: string | null = null;
  for (const set of card.card_sets) {
    const date = setDates[set.set_name];
    if (!date) continue;
    if (earliest === null || date < earliest) earliest = date;
  }
  return earliest;
}

function isReleaseEligible(card: RawCard, format: FormatDefinition, setDates: SetReleaseDates): boolean {
  const earliest = getEarliestReleaseDate(card, setDates);
  if (earliest === null) return false;
  return earliest <= format.legalCutoffDate;
}

export interface EvaluateCardOptions {
  section: DeckSection;
  copies: number;
}

export function evaluateCard(
  card: RawCard | undefined,
  cardId: number,
  format: FormatDefinition,
  setDates: SetReleaseDates,
  options: EvaluateCardOptions
): CardVerdict {
  const { section, copies } = options;
  const id = String(cardId);
  const name = card?.name ?? `Carta sconosciuta (#${cardId})`;

  if (!card) {
    return {
      cardId,
      name,
      section,
      copies,
      allowedCopies: 0,
      legal: false,
      reasonKind: 'unknown_card',
      reason: 'Carta non trovata nel database (id sconosciuto o database non sincronizzato).',
    };
  }

  if (format.exclusions.includes(id)) {
    return {
      cardId,
      name: card.name,
      section,
      copies,
      allowedCopies: 0,
      legal: false,
      reasonKind: 'excluded',
      reason: `Esclusa esplicitamente dal card pool di ${format.displayName} nonostante la data di stampa.`,
    };
  }

  const status = getBaseLimitStatus(format, cardId);

  if (status === 'forbidden') {
    return {
      cardId,
      name: card.name,
      section,
      copies,
      allowedCopies: 0,
      legal: copies === 0,
      reasonKind: 'forbidden',
      reason: `Vietata (Forbidden) nella banlist di ${format.displayName}.`,
    };
  }

  const isExtraLegal = format.extraLegalIds.includes(id);
  if (!isExtraLegal && !isReleaseEligible(card, format, setDates)) {
    return {
      cardId,
      name: card.name,
      section,
      copies,
      allowedCopies: 0,
      legal: false,
      reasonKind: 'not_yet_released',
      reason: `Non ancora uscita per ${format.displayName} (il set legale più recente è ${format.legalCutoffSet}).`,
    };
  }

  const allowed = allowedCopiesForStatus(status);
  if (copies > allowed) {
    return {
      cardId,
      name: card.name,
      section,
      copies,
      allowedCopies: allowed,
      legal: false,
      reasonKind: 'too_many_copies',
      reason:
        status === 'unlimited'
          ? `Massimo ${allowed} copie consentite per regolamento, trovate ${copies}.`
          : `${status === 'limited' ? 'Limited (1 copia)' : 'Semi-Limited (2 copie)'} in ${format.displayName}: consentite ${allowed}, trovate ${copies}.`,
    };
  }

  return {
    cardId,
    name: card.name,
    section,
    copies,
    allowedCopies: allowed,
    legal: true,
    reasonKind: 'ok',
    reason:
      status === 'unlimited'
        ? 'Legale, nessuna restrizione.'
        : `Legale: ${status === 'limited' ? 'Limited (max 1)' : 'Semi-Limited (max 2)'}.`,
  };
}

function evaluateSection(
  ids: number[],
  cardsById: Map<number, RawCard>,
  format: FormatDefinition,
  setDates: SetReleaseDates,
  section: DeckSection
): CardVerdict[] {
  const counts = new Map<number, number>();
  for (const id of ids) counts.set(id, (counts.get(id) ?? 0) + 1);

  return Array.from(counts.entries()).map(([cardId, copies]) =>
    evaluateCard(cardsById.get(cardId), cardId, format, setDates, { section, copies })
  );
}

export function evaluateDeck(
  deck: ParsedDeck,
  cardsById: Map<number, RawCard>,
  format: FormatDefinition,
  setDates: SetReleaseDates
): DeckLegalityResult {
  const main = evaluateSection(deck.main, cardsById, format, setDates, 'main');
  const extra = evaluateSection(deck.extra, cardsById, format, setDates, 'extra');
  const side = evaluateSection(deck.side, cardsById, format, setDates, 'side');

  const all = [...main, ...extra, ...side];
  const illegalCount = all.filter((v) => !v.legal).length;

  return {
    formatId: format.formatId,
    main,
    extra,
    side,
    legal: illegalCount === 0,
    illegalCount,
  };
}
