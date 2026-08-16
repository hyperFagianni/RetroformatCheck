export type DeckSection = 'main' | 'extra' | 'side';

export interface ParsedDeck {
  main: number[];
  extra: number[];
  side: number[];
}

export type VerdictReasonKind =
  | 'ok'
  | 'unknown_card'
  | 'not_yet_released'
  | 'forbidden'
  | 'excluded'
  | 'too_many_copies';

export interface CardVerdict {
  cardId: number;
  name: string;
  section: DeckSection;
  copies: number;
  allowedCopies: number;
  legal: boolean;
  reasonKind: VerdictReasonKind;
  /** Human-readable (Italian) explanation shown in the UI */
  reason: string;
}

export interface DeckLegalityResult {
  formatId: string;
  main: CardVerdict[];
  extra: CardVerdict[];
  side: CardVerdict[];
  legal: boolean;
  illegalCount: number;
}
