import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { getFormatById } from '../../../src/data/formats';
import { getCardPoolForFormat, type PoolCard } from '../../../src/db/cards';
import { CardThumbnail } from '../../../src/components/CardThumbnail';
import { ScreenBackground } from '../../../src/components/ScreenBackground';
import { StatusPill } from '../../../src/components/StatusPill';
import { colors, fonts } from '../../../src/theme/tokens';
import type { CardLimitStatus } from '../../../src/types/format';

const PAGE_SIZE = 40;
const STATUS_FILTERS: { key: CardLimitStatus | 'all'; label: string }[] = [
  { key: 'all', label: 'Tutte' },
  { key: 'forbidden', label: 'Forbidden' },
  { key: 'limited', label: 'Limited' },
  { key: 'semiLimited', label: 'Semi-Limited' },
  { key: 'unlimited', label: 'Unlimited' },
];

export default function CardPoolScreen() {
  const { formatId } = useLocalSearchParams<{ formatId: string }>();
  const db = useSQLiteContext();
  const format = getFormatById(formatId);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<CardLimitStatus | 'all'>('all');
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [cards, setCards] = useState<PoolCard[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLimit(PAGE_SIZE);
  }, [search, statusFilter]);

  useEffect(() => {
    if (!format) return;
    let cancelled = false;
    setLoading(true);
    const handle = setTimeout(async () => {
      const result = await getCardPoolForFormat(db, format, {
        search,
        statusFilter: statusFilter === 'all' ? undefined : statusFilter,
        limit,
      });
      if (!cancelled) {
        setCards(result.cards);
        setTotal(result.total);
        setLoading(false);
      }
    }, 200);
    return () => {
      cancelled = true;
      clearTimeout(handle);
    };
  }, [db, format, search, statusFilter, limit]);

  if (!format) {
    return (
      <ScreenBackground style={styles.centered}>
        <Text>Format "{formatId}" non trovato.</Text>
      </ScreenBackground>
    );
  }

  return (
    <ScreenBackground style={styles.container}>
      <TextInput
        style={styles.searchInput}
        placeholder="Cerca una carta..."
        placeholderTextColor={colors.inkMuted}
        value={search}
        onChangeText={setSearch}
        autoCorrect={false}
        autoCapitalize="none"
      />
      <View style={styles.filterRow}>
        {STATUS_FILTERS.map((f) => (
          <Pressable
            key={f.key}
            style={[styles.filterChip, statusFilter === f.key && styles.filterChipActive]}
            onPress={() => setStatusFilter(f.key)}
          >
            <Text style={[styles.filterChipText, statusFilter === f.key && styles.filterChipTextActive]}>
              {f.label}
            </Text>
          </Pressable>
        ))}
      </View>
      <Text style={styles.resultCount}>{total} carte trovate</Text>
      <FlatList
        data={cards}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <View style={styles.cardRow}>
            <CardThumbnail card={item} />
            <View style={styles.cardInfo}>
              <Text style={styles.cardName}>{item.name}</Text>
              <Text style={styles.cardType}>{item.type}</Text>
            </View>
            <StatusPill status={item.poolStatus} />
          </View>
        )}
        onEndReached={() => {
          if (cards.length < total) setLimit((l) => l + PAGE_SIZE);
        }}
        onEndReachedThreshold={0.4}
        ListFooterComponent={loading ? <ActivityIndicator style={styles.footerLoader} color={colors.gold500} /> : null}
        ListEmptyComponent={!loading ? <Text style={styles.emptyText}>Nessuna carta trovata.</Text> : null}
      />
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 12,
    gap: 10,
  },
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchInput: {
    backgroundColor: colors.surface,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    color: colors.ink,
    borderWidth: 1,
    borderColor: colors.borderGold,
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderGold,
  },
  filterChipActive: {
    backgroundColor: colors.navy900,
    borderColor: colors.navy900,
  },
  filterChipText: {
    fontSize: 12,
    color: colors.inkMuted,
    fontWeight: '600',
  },
  filterChipTextActive: {
    color: colors.gold400,
  },
  resultCount: {
    fontSize: 12,
    color: colors.inkMuted,
  },
  cardRow: {
    backgroundColor: colors.surface,
    borderRadius: 10,
    padding: 10,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: colors.borderGold,
  },
  cardInfo: {
    flex: 1,
    gap: 2,
  },
  cardName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.ink,
  },
  cardType: {
    fontSize: 12,
    color: colors.inkMuted,
  },
  footerLoader: {
    marginVertical: 16,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 32,
    color: colors.inkMuted,
  },
});
