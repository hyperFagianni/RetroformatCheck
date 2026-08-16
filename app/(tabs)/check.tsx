import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';
import { useSQLiteContext } from 'expo-sqlite';
import { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { StatusPill } from '../../src/components/StatusPill';
import { FORMATS, getFormatById } from '../../src/data/formats';
import setReleaseDates from '../../src/data/setReleaseDates.json';
import { getCardsByIds, searchCardsByName } from '../../src/db/cards';
import { useSelectedFormat } from '../../src/hooks/SelectedFormatContext';
import { evaluateCard, evaluateDeck } from '../../src/logic/legality';
import { getVerdictDisplayStatus } from '../../src/logic/presentation';
import { parseYdk } from '../../src/logic/ydkParser';
import type { RawCard } from '../../src/types/card';
import type { FormatDefinition } from '../../src/types/format';
import type { CardVerdict, DeckLegalityResult } from '../../src/types/legality';

type Mode = 'deck' | 'card';

export default function CheckScreen() {
  const db = useSQLiteContext();
  const { formatId, setFormatId } = useSelectedFormat();
  const format = getFormatById(formatId)!;

  const [mode, setMode] = useState<Mode>('deck');

  const [deckResult, setDeckResult] = useState<DeckLegalityResult | null>(null);
  const [deckFileName, setDeckFileName] = useState<string | null>(null);
  const [deckError, setDeckError] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);

  const [cardQuery, setCardQuery] = useState('');
  const [cardResults, setCardResults] = useState<RawCard[]>([]);
  const [selectedCard, setSelectedCard] = useState<RawCard | null>(null);
  const [copies, setCopies] = useState(1);
  const [searching, setSearching] = useState(false);

  async function handleImportYdk() {
    setDeckError(null);
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: '*/*', copyToCacheDirectory: true });
      if (result.canceled || !result.assets?.[0]) return;
      const asset = result.assets[0];
      setImporting(true);
      const file = new File(asset.uri);
      const content = await file.text();
      const deck = parseYdk(content);
      if (deck.main.length === 0 && deck.extra.length === 0 && deck.side.length === 0) {
        setDeckError('Nessuna carta trovata nel file. Verifica che sia un file .ydk valido (con sezioni #main/#extra/!side).');
        setDeckResult(null);
        return;
      }
      const allIds = [...deck.main, ...deck.extra, ...deck.side];
      const cardsById = await getCardsByIds(db, allIds);
      const result2 = evaluateDeck(deck, cardsById, format, setReleaseDates);
      setDeckResult(result2);
      setDeckFileName(asset.name);
    } catch (err) {
      setDeckError(err instanceof Error ? err.message : String(err));
    } finally {
      setImporting(false);
    }
  }

  async function handleCardSearch(text: string) {
    setCardQuery(text);
    setSelectedCard(null);
    if (text.trim().length < 2) {
      setCardResults([]);
      return;
    }
    setSearching(true);
    const results = await searchCardsByName(db, text, 20);
    setCardResults(results);
    setSearching(false);
  }

  const singleCardVerdict = useMemo(() => {
    if (!selectedCard) return null;
    return evaluateCard(selectedCard, selectedCard.id, format, setReleaseDates, { section: 'main', copies });
  }, [selectedCard, format, copies]);

  return (
    <View style={styles.container}>
      <FormatSelector selectedId={formatId} onSelect={setFormatId} />

      <View style={styles.modeRow}>
        <ModeButton label="Importa mazzo (.ydk)" active={mode === 'deck'} onPress={() => setMode('deck')} />
        <ModeButton label="Cerca carta singola" active={mode === 'card'} onPress={() => setMode('card')} />
      </View>

      {mode === 'deck' ? (
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <Pressable style={styles.importButton} onPress={handleImportYdk} disabled={importing}>
            {importing ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.importButtonText}>Seleziona file .ydk</Text>
            )}
          </Pressable>
          {deckFileName && <Text style={styles.fileName}>{deckFileName}</Text>}
          {deckError && <Text style={styles.errorText}>{deckError}</Text>}
          {deckResult && <DeckResultView result={deckResult} format={format} />}
        </ScrollView>
      ) : (
        <View style={styles.cardSearchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Nome della carta..."
            value={cardQuery}
            onChangeText={handleCardSearch}
            autoCorrect={false}
            autoCapitalize="none"
          />
          {searching && <ActivityIndicator style={{ marginTop: 8 }} />}
          {!selectedCard && (
            <ScrollView style={styles.resultsList}>
              {cardResults.map((c) => (
                <Pressable key={c.id} style={styles.resultRow} onPress={() => setSelectedCard(c)}>
                  <Text style={styles.resultName}>{c.name}</Text>
                  <Text style={styles.resultType}>{c.type}</Text>
                </Pressable>
              ))}
            </ScrollView>
          )}
          {selectedCard && singleCardVerdict && (
            <View style={styles.selectedCardBox}>
              <Pressable onPress={() => setSelectedCard(null)}>
                <Text style={styles.backLink}>‹ Nuova ricerca</Text>
              </Pressable>
              <Text style={styles.selectedCardName}>{selectedCard.name}</Text>
              <Text style={styles.selectedCardType}>{selectedCard.type}</Text>

              <View style={styles.copiesRow}>
                <Text style={styles.copiesLabel}>Copie nel mazzo:</Text>
                {[1, 2, 3].map((n) => (
                  <Pressable
                    key={n}
                    style={[styles.copiesButton, copies === n && styles.copiesButtonActive]}
                    onPress={() => setCopies(n)}
                  >
                    <Text style={[styles.copiesButtonText, copies === n && styles.copiesButtonTextActive]}>{n}</Text>
                  </Pressable>
                ))}
              </View>

              <View style={styles.verdictRow}>
                <StatusPill status={getVerdictDisplayStatus(singleCardVerdict, format)} />
                <Text style={styles.verdictReason}>{singleCardVerdict.reason}</Text>
              </View>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

function FormatSelector({ selectedId, onSelect }: { selectedId: string; onSelect: (id: string) => void }) {
  return (
    <View style={styles.formatSelectorRow}>
      {FORMATS.map((f) => (
        <Pressable
          key={f.formatId}
          style={[styles.formatChip, selectedId === f.formatId && styles.formatChipActive]}
          onPress={() => onSelect(f.formatId)}
        >
          <Text style={[styles.formatChipText, selectedId === f.formatId && styles.formatChipTextActive]}>
            {f.displayName}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

function ModeButton({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable style={[styles.modeButton, active && styles.modeButtonActive]} onPress={onPress}>
      <Text style={[styles.modeButtonText, active && styles.modeButtonTextActive]}>{label}</Text>
    </Pressable>
  );
}

function DeckSection({
  title,
  verdicts,
  format,
}: {
  title: string;
  verdicts: CardVerdict[];
  format: FormatDefinition;
}) {
  if (verdicts.length === 0) return null;
  return (
    <View style={styles.deckSection}>
      <Text style={styles.deckSectionTitle}>
        {title} ({verdicts.length})
      </Text>
      {verdicts.map((v) => (
        <View key={`${v.section}-${v.cardId}`} style={styles.verdictCardRow}>
          <View style={styles.verdictCardInfo}>
            <Text style={styles.verdictCardName}>
              {v.name} {v.copies > 1 ? `×${v.copies}` : ''}
            </Text>
            <Text style={styles.verdictCardReason}>{v.reason}</Text>
          </View>
          <StatusPill status={getVerdictDisplayStatus(v, format)} />
        </View>
      ))}
    </View>
  );
}

function DeckResultView({
  result,
  format,
}: {
  result: DeckLegalityResult;
  format: FormatDefinition;
}) {
  return (
    <View style={styles.deckResultContainer}>
      <View style={[styles.summaryBanner, result.legal ? styles.summaryLegal : styles.summaryIllegal]}>
        <Text style={styles.summaryText}>
          {result.legal
            ? `Mazzo legale in ${format.displayName}`
            : `Mazzo NON legale in ${format.displayName} — ${result.illegalCount} problema/i`}
        </Text>
      </View>
      <DeckSection title="Main Deck" verdicts={result.main} format={format} />
      <DeckSection title="Extra Deck" verdicts={result.extra} format={format} />
      <DeckSection title="Side Deck" verdicts={result.side} format={format} />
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
  formatSelectorRow: {
    flexDirection: 'row',
    gap: 8,
  },
  formatChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#dfe2e8',
  },
  formatChipActive: {
    backgroundColor: '#1b1f27',
    borderColor: '#1b1f27',
  },
  formatChipText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1b1f27',
  },
  formatChipTextActive: {
    color: '#fff',
  },
  modeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  modeButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#fff',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#dfe2e8',
  },
  modeButtonActive: {
    backgroundColor: '#3a6df0',
    borderColor: '#3a6df0',
  },
  modeButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1b1f27',
  },
  modeButtonTextActive: {
    color: '#fff',
  },
  scrollContent: {
    gap: 12,
    paddingBottom: 40,
  },
  importButton: {
    backgroundColor: '#3a6df0',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  importButtonText: {
    color: '#fff',
    fontWeight: '700',
  },
  fileName: {
    fontSize: 12,
    color: '#5b6472',
    textAlign: 'center',
  },
  errorText: {
    color: '#c62828',
    fontSize: 13,
    textAlign: 'center',
  },
  deckResultContainer: {
    gap: 12,
  },
  summaryBanner: {
    borderRadius: 10,
    padding: 14,
  },
  summaryLegal: {
    backgroundColor: '#e6f4ea',
  },
  summaryIllegal: {
    backgroundColor: '#fce8e6',
  },
  summaryText: {
    fontWeight: '700',
    fontSize: 14,
    color: '#1b1f27',
  },
  deckSection: {
    gap: 6,
  },
  deckSectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1b1f27',
  },
  verdictCardRow: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  verdictCardInfo: {
    flex: 1,
    gap: 2,
  },
  verdictCardName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1b1f27',
  },
  verdictCardReason: {
    fontSize: 11,
    color: '#5b6472',
  },
  cardSearchContainer: {
    flex: 1,
    gap: 8,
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
  selectedCardBox: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    gap: 10,
  },
  backLink: {
    color: '#3a6df0',
    fontWeight: '600',
    fontSize: 13,
  },
  selectedCardName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1b1f27',
  },
  selectedCardType: {
    fontSize: 13,
    color: '#5b6472',
  },
  copiesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  copiesLabel: {
    fontSize: 13,
    color: '#5b6472',
  },
  copiesButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f4f5f7',
  },
  copiesButtonActive: {
    backgroundColor: '#3a6df0',
  },
  copiesButtonText: {
    fontWeight: '700',
    color: '#1b1f27',
  },
  copiesButtonTextActive: {
    color: '#fff',
  },
  verdictRow: {
    gap: 8,
  },
  verdictReason: {
    fontSize: 13,
    color: '#3a3f4a',
  },
});
