import { useSQLiteContext } from 'expo-sqlite';
import { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { StatusPill } from '../../src/components/StatusPill';
import { FORMATS } from '../../src/data/formats';
import setReleaseDates from '../../src/data/setReleaseDates.json';
import { searchCardsByName } from '../../src/db/cards';
import { evaluateCard } from '../../src/logic/legality';
import { getVerdictDisplayStatus } from '../../src/logic/presentation';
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
    <View style={styles.container}>
      <TextInput
        style={styles.searchInput}
        placeholder="Nome della carta..."
        value={query}
        onChangeText={handleSearch}
        autoCorrect={false}
        autoCapitalize="none"
      />
      {searching && <ActivityIndicator style={{ marginTop: 8 }} />}

      {!selectedCard && (
        <ScrollView style={styles.resultsList}>
          {results.map((c) => (
            <Pressable key={c.id} style={styles.resultRow} onPress={() => setSelectedCard(c)}>
              <Text style={styles.resultName}>{c.name}</Text>
              <Text style={styles.resultType}>{c.type}</Text>
            </Pressable>
          ))}
        </ScrollView>
      )}

      {selectedCard && (
        <ScrollView contentContainerStyle={styles.detailContainer}>
          <Pressable onPress={() => setSelectedCard(null)}>
            <Text style={styles.backLink}>‹ Nuova ricerca</Text>
          </Pressable>
          <Text style={styles.selectedCardName}>{selectedCard.name}</Text>
          <Text style={styles.selectedCardType}>{selectedCard.type}</Text>

          {verdicts.map(({ format, verdict }) => (
            <View key={format.formatId} style={styles.formatCard}>
              <Text style={styles.formatName}>{format.displayName}</Text>
              <StatusPill status={getVerdictDisplayStatus(verdict, format)} />
              <Text style={styles.formatReason}>{verdict.reason}</Text>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f5f7',
    padding: 12,
    gap: 10,
  },
  searchInput: {
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
  },
  resultsList: {
    flex: 1,
  },
  resultRow: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    marginBottom: 6,
  },
  resultName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1b1f27',
  },
  resultType: {
    fontSize: 12,
    color: '#5b6472',
  },
  detailContainer: {
    gap: 12,
    paddingBottom: 40,
  },
  backLink: {
    color: '#3a6df0',
    fontWeight: '600',
    fontSize: 13,
  },
  selectedCardName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1b1f27',
  },
  selectedCardType: {
    fontSize: 13,
    color: '#5b6472',
    marginBottom: 4,
  },
  formatCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    gap: 8,
  },
  formatName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1b1f27',
  },
  formatReason: {
    fontSize: 13,
    color: '#3a3f4a',
  },
});
