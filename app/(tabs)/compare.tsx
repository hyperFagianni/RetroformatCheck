import { useSQLiteContext } from 'expo-sqlite';
import { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { CardThumbnail } from '../../src/components/CardThumbnail';
import { ScreenBackground } from '../../src/components/ScreenBackground';
import { StatusPill } from '../../src/components/StatusPill';
import { FORMATS } from '../../src/data/formats';
import setReleaseDates from '../../src/data/setReleaseDates.json';
import { searchCardsByName } from '../../src/db/cards';
import { evaluateCard } from '../../src/logic/legality';
import { getVerdictDisplayStatus } from '../../src/logic/presentation';
import { colors, fonts } from '../../src/theme/tokens';
import type { RawCard } from '../../src/types/card';

export default function CompareScreen() {
  const db = useSQLiteContext();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<RawCard[]>([]);
  const [selectedCard, setSelectedCard] = useState<RawCard | null>(null);
  const [searching, setSearching] = useState(false);

  async function handleSearch(text: string) {
    setQuery(text);
    setSelectedCard(null);
    if (text.trim().length < 2) {
      setResults([]);
      return;
    }
    setSearching(true);
    const found = await searchCardsByName(db, text, 20);
    setResults(found);
    setSearching(false);
  }

  const verdicts = useMemo(() => {
    if (!selectedCard) return [];
    return FORMATS.map((format) => ({
      format,
      verdict: evaluateCard(selectedCard, selectedCard.id, format, setReleaseDates, { section: 'main', copies: 1 }),
    }));
  }, [selectedCard]);

  return (
    <ScreenBackground style={styles.container}>
      <TextInput
        style={styles.searchInput}
        placeholder="Nome della carta..."
        placeholderTextColor={colors.inkMuted}
        value={query}
        onChangeText={handleSearch}
        autoCorrect={false}
        autoCapitalize="none"
      />
      {searching && <ActivityIndicator style={{ marginTop: 8 }} color={colors.gold500} />}

      {!selectedCard && (
        <ScrollView style={styles.resultsList}>
          {results.map((c) => (
            <Pressable key={c.id} style={styles.resultRow} onPress={() => setSelectedCard(c)}>
              <CardThumbnail card={c} />
              <View style={styles.resultInfo}>
                <Text style={styles.resultName}>{c.name}</Text>
                <Text style={styles.resultType}>{c.type}</Text>
              </View>
            </Pressable>
          ))}
        </ScrollView>
      )}

      {selectedCard && (
        <ScrollView contentContainerStyle={styles.detailContainer}>
          <Pressable onPress={() => setSelectedCard(null)}>
            <Text style={styles.backLink}>‹ Nuova ricerca</Text>
          </Pressable>
          <View style={styles.selectedCardHeader}>
            <CardThumbnail card={selectedCard} size={56} />
            <View style={styles.selectedCardTextCol}>
              <Text style={styles.selectedCardName}>{selectedCard.name}</Text>
              <Text style={styles.selectedCardType}>{selectedCard.type}</Text>
            </View>
          </View>

          {verdicts.map(({ format, verdict }) => (
            <View key={format.formatId} style={styles.formatCard}>
              <Text style={styles.formatName}>{format.displayName}</Text>
              <StatusPill status={getVerdictDisplayStatus(verdict, format)} />
              <Text style={styles.formatReason}>{verdict.reason}</Text>
            </View>
          ))}
        </ScrollView>
      )}
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 12,
    gap: 10,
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
  resultsList: {
    flex: 1,
  },
  resultRow: {
    backgroundColor: colors.surface,
    borderRadius: 8,
    padding: 10,
    marginBottom: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: colors.borderGold,
  },
  resultInfo: {
    flex: 1,
    gap: 2,
  },
  resultName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.ink,
  },
  resultType: {
    fontSize: 12,
    color: colors.inkMuted,
  },
  detailContainer: {
    gap: 12,
    paddingBottom: 40,
  },
  backLink: {
    color: colors.navy700,
    fontWeight: '700',
    fontSize: 13,
  },
  selectedCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  selectedCardTextCol: {
    flex: 1,
    gap: 2,
  },
  selectedCardName: {
    fontFamily: fonts.display,
    fontSize: 19,
    color: colors.navy900,
  },
  selectedCardType: {
    fontSize: 13,
    color: colors.inkMuted,
  },
  formatCard: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    gap: 8,
    borderWidth: 1,
    borderColor: colors.borderGold,
  },
  formatName: {
    fontFamily: fonts.display,
    fontSize: 16,
    color: colors.navy900,
  },
  formatReason: {
    fontSize: 13,
    color: colors.ink,
  },
});
