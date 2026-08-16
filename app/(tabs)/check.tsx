import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';
import { useSQLiteContext } from 'expo-sqlite';
import { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { CardThumbnail } from '../../src/components/CardThumbnail';
import { ScreenBackground } from '../../src/components/ScreenBackground';
import { StatusPill } from '../../src/components/StatusPill';
import { FORMATS, getFormatById } from '../../src/data/formats';
import setReleaseDates from '../../src/data/setReleaseDates.json';
import { getCardsByIds, searchCardsByName } from '../../src/db/cards';
import { useSelectedFormat } from '../../src/hooks/SelectedFormatContext';
import { evaluateCard, evaluateDeck } from '../../src/logic/legality';
import { getVerdictDisplayStatus } from '../../src/logic/presentation';
import { parseYdk } from '../../src/logic/ydkParser';
import { colors, fonts } from '../../src/theme/tokens';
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
  const [deckCardsById, setDeckCardsById] = useState<Map<number, RawCard>>(new Map());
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
      setDeckCardsById(cardsById);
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
    <ScreenBackground style={styles.container}>
      <FormatSelector selectedId={formatId} onSelect={setFormatId} />

      <View style={styles.modeRow}>
        <ModeButton label="Importa mazzo (.ydk)" active={mode === 'deck'} onPress={() => setMode('deck')} />
        <ModeButton label="Cerca carta singola" active={mode === 'card'} onPress={() => setMode('card')} />
      </View>

      {mode === 'deck' ? (
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <Pressable style={styles.importButton} onPress={handleImportYdk} disabled={importing}>
            {importing ? (
              <ActivityIndicator color={colors.gold400} />
            ) : (
              <Text style={styles.importButtonText}>Seleziona file .ydk</Text>
            )}
          </Pressable>
          {deckFileName && <Text style={styles.fileName}>{deckFileName}</Text>}
          {deckError && <Text style={styles.errorText}>{deckError}</Text>}
          {deckResult && <DeckResultView result={deckResult} format={format} cardsById={deckCardsById} />}
        </ScrollView>
      ) : (
        <View style={styles.cardSearchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Nome della carta..."
            placeholderTextColor={colors.inkMuted}
            value={cardQuery}
            onChangeText={handleCardSearch}
            autoCorrect={false}
            autoCapitalize="none"
          />
          {searching && <ActivityIndicator style={{ marginTop: 8 }} color={colors.gold500} />}
          {!selectedCard && (
            <ScrollView style={styles.resultsList}>
              {cardResults.map((c) => (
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
          {selectedCard && singleCardVerdict && (
            <View style={styles.selectedCardBox}>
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
    </ScreenBackground>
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
  cardsById,
}: {
  title: string;
  verdicts: CardVerdict[];
  format: FormatDefinition;
  cardsById: Map<number, RawCard>;
}) {
  if (verdicts.length === 0) return null;
  return (
    <View style={styles.deckSection}>
      <Text style={styles.deckSectionTitle}>
        {title} ({verdicts.length})
      </Text>
      {verdicts.map((v) => (
        <View key={`${v.section}-${v.cardId}`} style={styles.verdictCardRow}>
          <CardThumbnail card={cardsById.get(v.cardId) ?? {}} size={34} />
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
  cardsById,
}: {
  result: DeckLegalityResult;
  format: FormatDefinition;
  cardsById: Map<number, RawCard>;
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
      <DeckSection title="Main Deck" verdicts={result.main} format={format} cardsById={cardsById} />
      <DeckSection title="Extra Deck" verdicts={result.extra} format={format} cardsById={cardsById} />
      <DeckSection title="Side Deck" verdicts={result.side} format={format} cardsById={cardsById} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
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
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderGold,
  },
  formatChipActive: {
    backgroundColor: colors.navy900,
    borderColor: colors.navy900,
  },
  formatChipText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.navy900,
  },
  formatChipTextActive: {
    color: colors.gold400,
  },
  modeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  modeButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: colors.surface,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.borderGold,
  },
  modeButtonActive: {
    backgroundColor: colors.gold500,
    borderColor: colors.gold500,
  },
  modeButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.navy900,
  },
  modeButtonTextActive: {
    color: colors.navy900,
  },
  scrollContent: {
    gap: 12,
    paddingBottom: 40,
  },
  importButton: {
    backgroundColor: colors.navy900,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.gold500,
  },
  importButtonText: {
    color: colors.gold400,
    fontWeight: '700',
  },
  fileName: {
    fontSize: 12,
    color: colors.inkMuted,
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
    borderWidth: 1,
  },
  summaryLegal: {
    backgroundColor: '#e6f4ea',
    borderColor: '#2e7d32',
  },
  summaryIllegal: {
    backgroundColor: '#fce8e6',
    borderColor: '#c62828',
  },
  summaryText: {
    fontWeight: '700',
    fontSize: 14,
    color: colors.ink,
  },
  deckSection: {
    gap: 6,
  },
  deckSectionTitle: {
    fontFamily: fonts.display,
    fontSize: 14,
    color: colors.navy900,
  },
  verdictCardRow: {
    backgroundColor: colors.surface,
    borderRadius: 8,
    padding: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: colors.borderGold,
  },
  verdictCardInfo: {
    flex: 1,
    gap: 2,
  },
  verdictCardName: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.ink,
  },
  verdictCardReason: {
    fontSize: 11,
    color: colors.inkMuted,
  },
  cardSearchContainer: {
    flex: 1,
    gap: 8,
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
  selectedCardBox: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: colors.borderGold,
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
  backLink: {
    color: colors.navy700,
    fontWeight: '700',
    fontSize: 13,
  },
  selectedCardName: {
    fontFamily: fonts.display,
    fontSize: 16,
    color: colors.navy900,
  },
  selectedCardType: {
    fontSize: 13,
    color: colors.inkMuted,
  },
  copiesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  copiesLabel: {
    fontSize: 13,
    color: colors.inkMuted,
  },
  copiesButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.gold100,
  },
  copiesButtonActive: {
    backgroundColor: colors.gold500,
  },
  copiesButtonText: {
    fontWeight: '700',
    color: colors.navy900,
  },
  copiesButtonTextActive: {
    color: colors.navy900,
  },
  verdictRow: {
    gap: 8,
  },
  verdictReason: {
    fontSize: 13,
    color: colors.ink,
  },
});
