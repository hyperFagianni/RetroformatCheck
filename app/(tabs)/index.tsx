import { useRouter } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { AttributionFooter } from '../../src/components/AttributionFooter';
import { FORMATS } from '../../src/data/formats';
import { useCardDatabaseSyncContext } from '../../src/hooks/CardDatabaseSyncContext';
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
    <FlatList
      style={styles.list}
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
  );
}

const styles = StyleSheet.create({
  list: {
    flex: 1,
    backgroundColor: '#f4f5f7',
  },
  listContent: {
    padding: 16,
    gap: 12,
  },
  header: {
    marginBottom: 4,
    gap: 6,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1b1f27',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#5b6472',
  },
  dbStatus: {
    fontSize: 12,
    color: '#3a6df0',
    marginTop: 4,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    gap: 4,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1b1f27',
  },
  cardMeta: {
    fontSize: 13,
    color: '#3a6df0',
    fontWeight: '600',
  },
  cardDescription: {
    fontSize: 13,
    color: '#5b6472',
  },
});
