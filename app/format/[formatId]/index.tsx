import { useLocalSearchParams, useRouter } from 'expo-router';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ScreenBackground } from '../../../src/components/ScreenBackground';
import { getFormatById } from '../../../src/data/formats';
import { useSelectedFormat } from '../../../src/hooks/SelectedFormatContext';
import { colors, fonts } from '../../../src/theme/tokens';

export default function FormatDetailScreen() {
  const { formatId } = useLocalSearchParams<{ formatId: string }>();
  const router = useRouter();
  const { setFormatId } = useSelectedFormat();
  const format = getFormatById(formatId);

  if (!format) {
    return (
      <ScreenBackground style={styles.centered}>
        <Text>Format "{formatId}" non trovato.</Text>
      </ScreenBackground>
    );
  }

  return (
    <ScreenBackground>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>{format.displayName}</Text>
        <Text style={styles.description}>{format.description}</Text>

        <View style={styles.infoBox}>
          <InfoRow label="Banlist" value={format.banlistDate} />
          <InfoRow label="Ultimo set legale" value={format.legalCutoffSet} />
          <InfoRow label="Cutoff carte (data)" value={format.legalCutoffDate} />
          <InfoRow label="Carte Forbidden" value={String(format.forbidden.length)} />
          <InfoRow label="Carte Limited" value={String(format.limited.length)} />
          <InfoRow label="Carte Semi-Limited" value={String(format.semiLimited.length)} />
        </View>

        <View style={styles.actions}>
          <Pressable
            style={styles.primaryButton}
            onPress={() => router.push(`/format/${format.formatId}/pool`)}
          >
            <Text style={styles.primaryButtonText}>Sfoglia il card pool</Text>
          </Pressable>
          <Pressable
            style={styles.secondaryButton}
            onPress={() => {
              setFormatId(format.formatId);
              router.push('/check');
            }}
          >
            <Text style={styles.secondaryButtonText}>Verifica un mazzo o una carta in questo format</Text>
          </Pressable>
        </View>

        <Pressable onPress={() => Linking.openURL(format.sourceUrl)}>
          <Text style={styles.sourceLink}>Fonte: {format.sourceUrl}</Text>
        </Pressable>

        {format.errata.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Errata funzionale rilevante ({format.errata.length})</Text>
            {format.errata.map((entry) => (
              <View key={entry.id} style={styles.errataItem}>
                <Text style={styles.errataName}>{entry.name}</Text>
                <Text style={styles.errataNote}>{entry.note}</Text>
              </View>
            ))}
          </View>
        )}

        {format.verificationNotes.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Note sulla verifica dei dati</Text>
            {format.verificationNotes.map((note, i) => (
              <Text key={i} style={styles.verificationNote}>
                • {note}
              </Text>
            ))}
          </View>
        )}
      </ScrollView>
    </ScreenBackground>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 20,
    gap: 16,
  },
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 24,
    color: colors.navy900,
  },
  description: {
    fontSize: 14,
    color: colors.ink,
    lineHeight: 20,
  },
  infoBox: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    gap: 8,
    borderWidth: 1,
    borderColor: colors.borderGold,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  infoLabel: {
    fontSize: 13,
    color: colors.inkMuted,
  },
  infoValue: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.ink,
  },
  actions: {
    gap: 10,
  },
  primaryButton: {
    backgroundColor: colors.navy900,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.gold500,
  },
  primaryButtonText: {
    color: colors.gold400,
    fontWeight: '700',
  },
  secondaryButton: {
    backgroundColor: colors.surface,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.navy900,
  },
  secondaryButtonText: {
    color: colors.navy900,
    fontWeight: '700',
  },
  sourceLink: {
    fontSize: 12,
    color: colors.navy700,
    textDecorationLine: 'underline',
  },
  section: {
    gap: 8,
  },
  sectionTitle: {
    fontFamily: fonts.display,
    fontSize: 16,
    color: colors.navy900,
  },
  errataItem: {
    backgroundColor: colors.surface,
    borderRadius: 8,
    padding: 12,
    gap: 4,
    borderWidth: 1,
    borderColor: colors.borderGold,
  },
  errataName: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.ink,
  },
  errataNote: {
    fontSize: 12,
    color: colors.inkMuted,
    lineHeight: 17,
  },
  verificationNote: {
    fontSize: 12,
    color: colors.inkMuted,
    lineHeight: 18,
  },
});
