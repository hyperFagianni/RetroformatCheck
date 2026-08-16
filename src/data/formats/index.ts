import type { FormatDefinition } from '../../types/format';
import edison from './edison.json';
import tengu from './tengu.json';

// The only place that needs to change to add a new retro format: drop a new
// <formatId>.json (matching FormatDefinition) next to this file and add it
// here. No other app code references specific formats by name.
export const FORMATS: FormatDefinition[] = [edison as FormatDefinition, tengu as FormatDefinition];

export const FORMATS_BY_ID: Record<string, FormatDefinition> = Object.fromEntries(
  FORMATS.map((f) => [f.formatId, f])
);

export function getFormatById(formatId: string): FormatDefinition | undefined {
  return FORMATS_BY_ID[formatId];
}
