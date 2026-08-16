import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

const SOURCES: { label: string; url: string }[] = [
  { label: 'edisonformat.com', url: 'https://www.edisonformat.com/' },
  { label: 'tenguformat.com', url: 'https://tenguformat.com/' },
  { label: 'YGOPRODeck', url: 'https://ygoprodeck.com/' },
];

export function AttributionFooter() {
  return (
    <View style={styles.container}>
      <Text style={styles.disclaimer}>
        RetroFormatCheck non è affiliata con Konami. Yu-Gi-Oh! e i nomi delle carte sono marchi di Konami.
      </Text>
      <Text style={styles.creditsLabel}>Dati dei format curati a partire da:</Text>
      <View style={styles.linksRow}>
        {SOURCES.map((s) => (
          <Pressable key={s.url} onPress={() => Linking.openURL(s.url)}>
            <Text style={styles.link}>{s.label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 6,
  },
  disclaimer: {
    fontSize: 12,
    color: '#5b6472',
    textAlign: 'center',
  },
  creditsLabel: {
    fontSize: 12,
    color: '#5b6472',
    textAlign: 'center',
    marginTop: 4,
  },
  linksRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    flexWrap: 'wrap',
  },
  link: {
    fontSize: 12,
    color: '#3a6df0',
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
});
