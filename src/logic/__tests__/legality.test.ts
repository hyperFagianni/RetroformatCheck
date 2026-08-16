import { evaluateCard, evaluateDeck, getEarliestReleaseDate } from '../legality';
import type { RawCard } from '../../types/card';
import type { FormatDefinition } from '../../types/format';

function makeCard(id: number, name: string, setNames: string[]): RawCard {
  return {
    id,
    name,
    type: 'Spell Card',
    desc: 'Test card',
    card_sets: setNames.map((set_name) => ({ set_name, set_code: 'TST' })),
  };
}

function makeFormat(overrides: Partial<FormatDefinition>): FormatDefinition {
  return {
    formatId: 'test-format',
    displayName: 'Test Format',
    banlistDate: '2010-03-01',
    legalCutoffSet: 'Cutoff Set',
    legalCutoffDate: '2010-04-01',
    forbidden: [],
    limited: [],
    semiLimited: [],
    exclusions: [],
    extraLegalIds: [],
    errata: [],
    sourceUrl: 'https://example.com',
    description: 'A fixture format',
    verificationNotes: [],
    ...overrides,
  };
}

const setDates = {
  'Old Set': '2005-01-01',
  'Cutoff Set': '2010-04-01',
  'New Set': '2011-08-16',
};

describe('getEarliestReleaseDate', () => {
  it('returns the earliest matching date across a card`s printings', () => {
    const card = makeCard(1, 'Old Card', ['New Set', 'Old Set']);
    expect(getEarliestReleaseDate(card, setDates)).toBe('2005-01-01');
  });

  it('returns null when none of the card`s sets are in the table', () => {
    const card = makeCard(1, 'Unknown Print Card', ['Some Unlisted Set']);
    expect(getEarliestReleaseDate(card, setDates)).toBeNull();
  });
});

describe('evaluateCard', () => {
  const oldCard = makeCard(1, 'Old Reliable', ['Old Set']);
  const newCard = makeCard(2, 'Too New', ['New Set']);

  it('marks a card printed after the cutoff as not_yet_released', () => {
    const format = makeFormat({});
    const verdict = evaluateCard(newCard, 2, format, setDates, { section: 'main', copies: 1 });
    expect(verdict.legal).toBe(false);
    expect(verdict.reasonKind).toBe('not_yet_released');
  });

  it('marks an unrestricted, date-eligible card as legal up to 3 copies', () => {
    const format = makeFormat({});
    const verdict = evaluateCard(oldCard, 1, format, setDates, { section: 'main', copies: 3 });
    expect(verdict.legal).toBe(true);
    expect(verdict.allowedCopies).toBe(3);
  });

  it('flags too many copies of a limited card', () => {
    const format = makeFormat({ limited: ['1'] });
    const verdict = evaluateCard(oldCard, 1, format, setDates, { section: 'main', copies: 2 });
    expect(verdict.legal).toBe(false);
    expect(verdict.reasonKind).toBe('too_many_copies');
    expect(verdict.allowedCopies).toBe(1);
  });

  it('allows exactly the semi-limited cap', () => {
    const format = makeFormat({ semiLimited: ['1'] });
    const verdict = evaluateCard(oldCard, 1, format, setDates, { section: 'main', copies: 2 });
    expect(verdict.legal).toBe(true);
  });

  it('treats forbidden cards as illegal whenever present in a deck', () => {
    const format = makeFormat({ forbidden: ['1'] });
    const verdict = evaluateCard(oldCard, 1, format, setDates, { section: 'main', copies: 1 });
    expect(verdict.legal).toBe(false);
    expect(verdict.reasonKind).toBe('forbidden');
  });

  it('respects an explicit exclusion even for an otherwise date-eligible, unrestricted card', () => {
    const format = makeFormat({ exclusions: ['1'] });
    const verdict = evaluateCard(oldCard, 1, format, setDates, { section: 'main', copies: 1 });
    expect(verdict.legal).toBe(false);
    expect(verdict.reasonKind).toBe('excluded');
  });

  it('lets extraLegalIds override a not_yet_released date failure', () => {
    const format = makeFormat({ extraLegalIds: ['2'] });
    const verdict = evaluateCard(newCard, 2, format, setDates, { section: 'main', copies: 1 });
    expect(verdict.legal).toBe(true);
  });

  it('reports unknown_card when the id isn`t in the local card database', () => {
    const format = makeFormat({});
    const verdict = evaluateCard(undefined, 999, format, setDates, { section: 'main', copies: 1 });
    expect(verdict.legal).toBe(false);
    expect(verdict.reasonKind).toBe('unknown_card');
  });

  it('gives the SAME card DIFFERENT verdicts across two formats with different banlists', () => {
    // This is the scenario the app exists for: e.g. a card forbidden in Tengu
    // but unrestricted in Edison must produce two different results.
    const edisonLike = makeFormat({ formatId: 'edison', forbidden: [] });
    const tenguLike = makeFormat({ formatId: 'tengu', forbidden: ['1'] });

    const inEdison = evaluateCard(oldCard, 1, edisonLike, setDates, { section: 'main', copies: 1 });
    const inTengu = evaluateCard(oldCard, 1, tenguLike, setDates, { section: 'main', copies: 1 });

    expect(inEdison.legal).toBe(true);
    expect(inTengu.legal).toBe(false);
    expect(inTengu.reasonKind).toBe('forbidden');
    expect(inEdison.reasonKind).not.toBe(inTengu.reasonKind);
  });
});

describe('evaluateDeck', () => {
  it('aggregates per-section verdicts and flags the deck illegal if any card fails', () => {
    const format = makeFormat({ limited: ['1'] });
    const cardsById = new Map([[1, makeCard(1, 'Old Reliable', ['Old Set'])]]);
    const deck = { main: [1, 1], extra: [], side: [] };

    const result = evaluateDeck(deck, cardsById, format, setDates);
    expect(result.legal).toBe(false);
    expect(result.illegalCount).toBe(1);
    expect(result.main).toHaveLength(1);
    expect(result.main[0].copies).toBe(2);
    expect(result.main[0].legal).toBe(false);
  });

  it('marks a clean deck as legal', () => {
    const format = makeFormat({});
    const cardsById = new Map([[1, makeCard(1, 'Old Reliable', ['Old Set'])]]);
    const deck = { main: [1], extra: [], side: [] };

    const result = evaluateDeck(deck, cardsById, format, setDates);
    expect(result.legal).toBe(true);
    expect(result.illegalCount).toBe(0);
  });
});
