import { Image, StyleSheet, View } from 'react-native';
import { colors } from '../theme/tokens';
import type { RawCard } from '../types/card';

interface CardThumbnailProps {
  card: Pick<RawCard, 'card_images'>;
  size?: number;
}

/**
 * Small card-art thumbnail for list rows. Cards are synced without images
 * (see src/db/sync.ts), so this fetches YGOPRODeck's small preview image
 * over the network on demand — the one place in the app that does so
 * outside the initial card database sync. It fails silently (blank tile)
 * when offline, since browsing/searching card names still works without it.
 */
export function CardThumbnail({ card, size = 40 }: CardThumbnailProps) {
  const uri = card.card_images?.[0]?.image_url_small;
  return (
    <View style={[styles.frame, { width: size, height: size * 1.46, borderRadius: size * 0.12 }]}>
      {uri ? (
        <Image source={{ uri }} style={styles.image} resizeMode="cover" />
      ) : (
        <View style={styles.placeholder} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    overflow: 'hidden',
    backgroundColor: colors.gold100,
    borderWidth: 1,
    borderColor: colors.borderGold,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    flex: 1,
    backgroundColor: colors.gold100,
  },
});
