import { getBaseLimitStatus } from './legality';
import type { CardLimitStatus, FormatDefinition } from '../types/format';
import type { CardVerdict } from '../types/legality';

export type DisplayStatus = CardLimitStatus | 'excluded' | 'not_yet_released' | 'unknown';

export interface StatusPresentation {
  label: string;
  color: string;
  backgroundColor: string;
}

const PRESENTATIONS: Record<DisplayStatus, StatusPresentation> = {
  forbidden: { label: 'Forbidden', color: '#fff', backgroundColor: '#c62828' },
  limited: { label: 'Limited (1)', color: '#fff', backgroundColor: '#e07b00' },
  semiLimited: { label: 'Semi-Limited (2)', color: '#1b1f27', backgroundColor: '#f2c94c' },
  unlimited: { label: 'Unlimited', color: '#fff', backgroundColor: '#2e7d32' },
  excluded: { label: 'Escluso dal pool', color: '#fff', backgroundColor: '#6a1b9a' },
  not_yet_released: { label: 'Non ancora uscita', color: '#fff', backgroundColor: '#455a64' },
  unknown: { label: 'Sconosciuta', color: '#fff', backgroundColor: '#9e9e9e' },
};

export function getStatusPresentation(status: DisplayStatus): StatusPresentation {
  return PRESENTATIONS[status];
}

/**
 * Maps a legality verdict to the status pill it should render. When the
 * verdict is legal (or merely over the copy limit of an otherwise-legal
 * card), this shows the card's real banlist tier rather than a generic
 * "legal" state, since a Limited or Semi-Limited card is still restricted.
 */
export function getVerdictDisplayStatus(verdict: CardVerdict, format: FormatDefinition): DisplayStatus {
  switch (verdict.reasonKind) {
    case 'ok':
    case 'too_many_copies':
      return getBaseLimitStatus(format, verdict.cardId);
    case 'excluded':
      return 'excluded';
    case 'not_yet_released':
      return 'not_yet_released';
    case 'unknown_card':
      return 'unknown';
    case 'forbidden':
      return 'forbidden';
  }
}
