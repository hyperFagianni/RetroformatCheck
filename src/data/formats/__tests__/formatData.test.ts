import { getBaseLimitStatus } from '../../../logic/legality';
import { FORMATS, getFormatById } from '../index';

describe('shipped format data', () => {
  it('registers exactly edison and tengu', () => {
    expect(FORMATS.map((f) => f.formatId).sort()).toEqual(['edison', 'tengu']);
  });

  it.each(FORMATS)('$formatId has non-empty forbidden/limited lists and a sane cutoff date', (format) => {
    expect(format.forbidden.length).toBeGreaterThan(0);
    expect(format.limited.length).toBeGreaterThan(0);
    expect(format.legalCutoffDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(format.banlistDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it.each(FORMATS)('$formatId has no card id listed in more than one banlist tier', (format) => {
    const tiers = [format.forbidden, format.limited, format.semiLimited];
    const seen = new Set<string>();
    for (const tier of tiers) {
      for (const id of tier) {
        expect(seen.has(id)).toBe(false);
        seen.add(id);
      }
    }
  });

  it.each(FORMATS)('$formatId ids are unique within each tier', (format) => {
    for (const tier of [format.forbidden, format.limited, format.semiLimited, format.exclusions, format.extraLegalIds]) {
      expect(new Set(tier).size).toBe(tier.length);
    }
  });

  // "Giant Trunade" (YGOPRODeck id 42703248): Limited in Edison (March 2010),
  // Forbidden in Tengu (September 2011) — a real card whose legality result
  // genuinely differs between the two shipped formats, per format definitions.
  it('gives Giant Trunade a different banlist status in Edison vs Tengu', () => {
    const GIANT_TRUNADE_ID = 42703248;
    const edison = getFormatById('edison')!;
    const tengu = getFormatById('tengu')!;

    expect(getBaseLimitStatus(edison, GIANT_TRUNADE_ID)).toBe('limited');
    expect(getBaseLimitStatus(tengu, GIANT_TRUNADE_ID)).toBe('forbidden');
  });
});
