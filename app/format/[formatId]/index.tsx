import { useLocalSearchParams, useRouter } from 'expo-router';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { getFormatById } from '../../../src/data/formats';
import { useSelectedFormat } from '../../../src/hooks/SelectedFormatContext';

export default function FormatDetailScreen() {
  const { formatId } = useLocalSearchParams<{ formatId: string }>();
  const router = useRouter();
  const { setFormatId } = useSelectedFormat();
  const format = getFormatById(formatId);

  if (!format) {
    return (
      <View style={styles.centered}>
        <Text>Format "{formatId}" non trovato.</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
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
  container: {
    flex: 1,
    backgroundColor: '#f4f5f7',
  },
  content: {
    padding: 20,
    gap: 16,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1b1f27',
  },
  description: {
    fontSize: 14,
    color: '#3a3f4a',
    lineHeight: 20,
  },
  infoBox: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    gap: 8,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  infoLabel: {
    fontSize: 13,
    color: '#5b6472',
  },
  infoValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1b1f27',
  },
  actions: {
    gap: 10,
  },
  primaryButton: {
    backgroundColor: '#3a6df0',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#fff',
    fontWeight: '700',
  },
  secondaryButton: {
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#3a6df0',
  },
  secondaryButtonText: {
    color: '#3a6df0',
    fontWeight: '700',
  },
  sourceLink: {
    fontSize: 12,
    color: '#3a6df0',
    textDecorationLine: 'underline',
  },
  section: {
    gap: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1b1f27',
  },
  errataItem: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    gap: 4,
  },
  errataName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1b1f27',
  },
  errataNote: {
    fontSize: 12,
    color: '#5b6472',
    lineHeight: 17,
  },
  verificationNote: {
    fontSize: 12,
    color: '#5b6472',
    lineHeight: 18,
  },
});
