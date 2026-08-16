// Palette lifted from the app logo (assets/logo.png): deep navy + gold leaf,
// the same pairing the Millennium Items / duel-disk UI in Yu-Gi-Oh! itself
// uses. Semantic banlist-status colors (src/logic/presentation.ts) are kept
// separate from this accent system on purpose — they carry meaning
// (forbidden/limited/...) and must never be reinterpreted as brand color.
export const colors = {
  navy900: '#0f1b3d',
  navy800: '#16255c',
  navy700: '#1f3170',
  gold500: '#cda43c',
  gold400: '#e6c46b',
  gold100: '#f7ecd1',
  cream: '#fffdf8',
  surface: '#ffffff',
  ink: '#1c2233',
  inkMuted: '#5b6472',
  borderGold: 'rgba(205, 164, 60, 0.35)',
  borderNeutral: '#e9e3d2',
} as const;

export const fonts = {
  display: 'Cinzel_700Bold',
  displayBlack: 'Cinzel_900Black',
  decorative: 'CinzelDecorative_700Bold',
} as const;

export const REQUIRED_FONTS = {
  Cinzel_700Bold: require('@expo-google-fonts/cinzel/700Bold/Cinzel_700Bold.ttf'),
  Cinzel_900Black: require('@expo-google-fonts/cinzel/900Black/Cinzel_900Black.ttf'),
  CinzelDecorative_700Bold: require('@expo-google-fonts/cinzel-decorative/700Bold/CinzelDecorative_700Bold.ttf'),
};
