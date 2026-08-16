import { useRouter } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { AttributionFooter } from '../../src/components/AttributionFooter';
import { ScreenBackground } from '../../src/components/ScreenBackground';
import { FORMATS } from '../../src/data/formats';
import { useCardDatabaseSyncContext } from '../../src/hooks/CardDatabaseSyncContext';
import { colors, fonts } from '../../src/theme/tokens';
import type { FormatDefinition } from '../../src/types/format';

function FormatListItem({ format, onPress }: { format: FormatDefinition; onPress: () => void }) {
  return (
    <Pressable style={styles.card} onPress={onPress}>
      <Text style={styles.cardTitle}>{format.displayName}</Text>
      <Text style={styles.cardMeta}>
        Banlist {format.banlistDate} · fino a {format.legalCutoffSet}
      </Text>
      <Text style={styles.cardDescription} numberOfLines={2}>
        {format.description}
      </Text>
    </Pressable>
  );
}

export default function FormatsScreen() {
  const router = useRouter();
  const { state } = useCardDatabaseSyncContext();

  return (
    <ScreenBackground>
      <FlatList
        contentContainerStyle={styles.listContent}
        data={FORMATS}
        keyExtractor={(item) => item.formatId}
        renderItem={({ item }) => (
          <FormatListItem format={item} onPress={() => router.push(`/format/${item.formatId}`)} />
        )}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Scegli un format</Text>
            <Text style={styles.headerSubtitle}>
              Consulta banlist e card pool, oppure verifica la legalità di una carta o di un mazzo intero.
            </Text>
            {state.status === 'ready' && (
              <Text style={styles.dbStatus}>
                Database carte: {state.cardCount.toLocaleString('it-IT')} carte in cache
                {state.updateAvailable ? ' · aggiornamento disponibile (vai su Verifica per sincronizzare)' : ''}
              </Text>
            )}
          </View>
        }
        ListFooterComponent={<AttributionFooter />}
      />
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  listContent: {
    padding: 16,
    gap: 12,
  },
  header: {
    marginBottom: 4,
    gap: 6,
  },
  headerTitle: {
    fontFamily: fonts.display,
    fontSize: 22,
    color: colors.navy900,
  },
  headerSubtitle: {
    fontSize: 14,
    color: colors.inkMuted,
  },
  dbStatus: {
    fontSize: 12,
    color: colors.navy700,
    marginTop: 4,
    fontWeight: '600',
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    gap: 4,
    borderWidth: 1,
    borderColor: colors.borderGold,
    shadowColor: colors.navy900,
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  cardTitle: {
    fontFamily: fonts.display,
    fontSize: 17,
    color: colors.navy900,
  },
  cardMeta: {
    fontSize: 13,
    color: colors.gold500,
    fontWeight: '700',
  },
  cardDescription: {
    fontSize: 13,
    color: colors.inkMuted,
  },
});
