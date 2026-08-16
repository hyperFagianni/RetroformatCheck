import type { ParsedDeck } from '../types/legality';

/**
 * Parses the plain-text .ydk deck format: `#main` / `#extra` / `!side`
 * section markers, one card passcode (numeric id) per line. Any other
 * `#`-prefixed line (e.g. `#created by ...`) is treated as a comment and
 * ignored, as are blank lines and non-numeric stray lines.
 */
export function parseYdk(content: string): ParsedDeck {
  const deck: ParsedDeck = { main: [], extra: [], side: [] };
  let section: keyof ParsedDeck | null = null;

  const lines = content.split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (line.length === 0) continue;

    if (line === '#main') {
      section = 'main';
      continue;
    }
    if (line === '#extra') {
      section = 'extra';
      continue;
    }
    if (line === '!side') {
      section = 'side';
      continue;
    }
    if (line.startsWith('#') || line.startsWith('!')) {
      // Comment, or a section marker we don't recognize — skip either way.
      continue;
    }
    if (!/^\d+$/.test(line)) continue;
    if (section === null) continue;

    deck[section].push(Number(line));
  }

  return deck;
}

/** Serializes a ParsedDeck back to .ydk text, e.g. for exporting a fixed deck. */
export function stringifyYdk(deck: ParsedDeck): string {
  const lines: string[] = ['#created by RetroFormatCheck'];
  lines.push('#main');
  deck.main.forEach((id) => lines.push(String(id)));
  lines.push('#extra');
  deck.extra.forEach((id) => lines.push(String(id)));
  lines.push('!side');
  deck.side.forEach((id) => lines.push(String(id)));
  return lines.join('\n');
}
