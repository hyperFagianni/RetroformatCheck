import { parseYdk, stringifyYdk } from '../ydkParser';

describe('parseYdk', () => {
  it('parses main, extra and side sections', () => {
    const content = [
      '#created by YGOPro',
      '#main',
      '11111111',
      '11111111',
      '22222222',
      '#extra',
      '33333333',
      '!side',
      '44444444',
      '',
    ].join('\n');

    const deck = parseYdk(content);
    expect(deck.main).toEqual([11111111, 11111111, 22222222]);
    expect(deck.extra).toEqual([33333333]);
    expect(deck.side).toEqual([44444444]);
  });

  it('ignores comment lines, blank lines and non-numeric stray lines', () => {
    const content = ['#main', '# a random comment', '  ', '12345678', 'not-a-number', '#extra', '#side note'].join(
      '\n'
    );
    const deck = parseYdk(content);
    expect(deck.main).toEqual([12345678]);
    expect(deck.extra).toEqual([]);
  });

  it('ignores lines before any section marker', () => {
    const content = ['87654321', '#main', '12345678'].join('\n');
    const deck = parseYdk(content);
    expect(deck.main).toEqual([12345678]);
  });

  it('handles CRLF line endings', () => {
    const content = '#main\r\n11111111\r\n#extra\r\n#!side'.replace('#!side', '!side');
    const deck = parseYdk(content);
    expect(deck.main).toEqual([11111111]);
  });

  it('round-trips through stringifyYdk', () => {
    const deck = { main: [1, 2], extra: [3], side: [4, 5] };
    const text = stringifyYdk(deck);
    expect(parseYdk(text)).toEqual(deck);
  });
});
