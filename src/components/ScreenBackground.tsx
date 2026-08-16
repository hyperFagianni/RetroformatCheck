import type { ReactNode } from 'react';
import { Image, StyleSheet, View, type ViewStyle } from 'react-native';
import { colors } from '../theme/tokens';

interface ScreenBackgroundProps {
  children: ReactNode;
  style?: ViewStyle;
}

/**
 * Warm-white base + a faint tiled Egyptian-motif watermark (ankh, Wdjat eye,
 * pyramid, scarab — see assets/pattern-tile.png) behind every screen, so the
 * app reads as one elegant surface rather than plain white.
 */
export function ScreenBackground({ children, style }: ScreenBackgroundProps) {
  return (
    <View style={[styles.base, style]}>
      <Image
        source={require('../../assets/pattern-tile.png')}
        resizeMode="repeat"
        style={styles.pattern}
      />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    flex: 1,
    backgroundColor: colors.cream,
  },
  pattern: {
    ...StyleSheet.absoluteFillObject,
    pointerEvents: 'none',
  },
});
