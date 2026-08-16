import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { AttributionFooter } from '../src/components/AttributionFooter';
import { ScreenBackground } from '../src/components/ScreenBackground';
import { StatusPill } from '../src/components/StatusPill';
import { colors, fonts } from '../src/theme/tokens';
import type { DisplayStatus } from '../src/logic/presentation';

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

function Point({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={styles.point}>
      <Text style={styles.pointLabel}>{label}</Text>
      <Text style={styles.pointBody}>{children}</Text>
    </View>
  );
}

const STATUS_LEGEND: { status: DisplayStatus; explanation: string }[] = [
  { status: 'unlimited', explanation: 'Nessuna restrizione: puoi giocarne fino a 3 copie.' },
  { status: 'semiLimited', explanation: 'Massimo 2 copie tra Main, Extra e Side Deck.' },
  { status: 'limited', explanation: 'Massimo 1 copia tra Main, Extra e Side Deck.' },
  { status: 'forbidden', explanation: 'Vietata: 0 copie ammesse in un mazzo legale.' },
  { status: 'not_yet_released', explanation: "La carta è uscita dopo il set di cutoff del format, quindi non fa parte del suo card pool." },
  { status: 'excluded', explanation: 'Esclusa esplicitamente dal card pool del format nonostante la data di stampa (vedi le note del format).' },
  { status: 'unknown', explanation: "L'id non è presente nel database carte locale (raro: prova a risincronizzare da Verifica se persiste)." },
];

export default function InfoScreen() {
  return (
    <ScreenBackground>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.intro}>
          RetroFormatCheck ti aiuta a controllare se una carta o un mazzo intero sono legali nei format amatoriali
          "retro" della community Yu-Gi-Oh!. Dopo la prima sincronizzazione funziona completamente offline.
        </Text>

        <Section title="Tab Format">
          <Point label="Lista format">
            La schermata iniziale elenca i format supportati (Edison, Tengu, e altri in futuro). Tocca un format
            per aprire la sua scheda.
          </Point>
          <Point label="Scheda format">
            Mostra la data della banlist, l'ultimo set legale, l'errata funzionale rilevante e un link al sito
            della community da cui derivano i dati, oltre alle note su cosa è stato verificato con sicurezza e
            cosa andrebbe ricontrollato a mano.
          </Point>
          <Point label="Sfoglia il card pool">
            Dalla scheda format puoi aprire l'elenco di tutte le carte legali per quel format: si può cercare per
            nome e filtrare per stato (Forbidden, Limited, Semi-Limited, Unlimited). Ogni riga mostra l'immagine
            della carta a sinistra del nome.
          </Point>
        </Section>

        <Section title="Tab Verifica">
          <Point label="Scegli il format">
            In alto puoi cambiare il format rispetto a cui verificare (si sincronizza con quello scelto nella
            scheda format).
          </Point>
          <Point label="Importa mazzo (.ydk)">
            Seleziona un file .ydk (le sezioni #main / #extra / !side vengono lette automaticamente). Ogni carta
            del mazzo viene mostrata con un badge di stato e, se non è legale, il motivo preciso: vietata, oltre
            il numero di copie consentite, non ancora uscita per il format, o esclusa dal pool.
          </Point>
          <Point label="Cerca carta singola">
            Cerca una carta per nome senza importare un mazzo intero. Puoi impostare quante copie ne giocheresti
            (1, 2 o 3) per vedere se sarebbero legali.
          </Point>
        </Section>

        <Section title="Tab Confronto">
          <Point label="Una carta, tutti i format">
            Cerca una carta e vedi il suo stato fianco a fianco in ogni format supportato — utile per capire, ad
            esempio, se una carta forbidden in Tengu è invece libera (o solo limited) in Edison.
          </Point>
        </Section>

        <Section title="Significato dei badge">
          <View style={styles.legendList}>
            {STATUS_LEGEND.map((item) => (
              <View key={item.status} style={styles.legendRow}>
                <StatusPill status={item.status} />
                <Text style={styles.legendText}>{item.explanation}</Text>
              </View>
            ))}
          </View>
        </Section>

        <Section title="Sincronizzazione e funzionamento offline">
          <Point label="Primo avvio">
            L'app scarica una sola volta l'intero database carte (nome, tipo, set di stampa, ecc.) dall'API
            pubblica e gratuita di YGOPRODeck e lo salva sul telefono: richiede connessione solo questa prima
            volta.
          </Point>
          <Point label="Avvii successivi">
            L'app riparte dalla cache locale e funziona senza connessione. In background controlla se YGOPRODeck
            ha una versione più recente del database e, se sì, te lo segnala nella schermata Format: la
            risincronizzazione resta comunque manuale, non parte mai da sola.
          </Point>
          <Point label="Dati dei format">
            Banlist, card pool e cutoff temporale di ogni format sono invece statici: raccolti una volta durante
            lo sviluppo dai siti della community, non richiedono e non fanno mai connessioni a runtime.
          </Point>
        </Section>

        <AttributionFooter />
      </ScrollView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 20,
    gap: 22,
    paddingBottom: 48,
  },
  intro: {
    fontSize: 15,
    color: colors.ink,
    lineHeight: 22,
  },
  section: {
    gap: 12,
  },
  sectionTitle: {
    fontFamily: fonts.display,
    fontSize: 18,
    color: colors.navy900,
  },
  point: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.borderGold,
    padding: 14,
    gap: 4,
  },
  pointLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.navy800,
  },
  pointBody: {
    fontSize: 13,
    color: colors.inkMuted,
    lineHeight: 19,
  },
  legendList: {
    gap: 10,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.borderGold,
    padding: 10,
  },
  legendText: {
    flex: 1,
    fontSize: 12,
    color: colors.inkMuted,
    lineHeight: 17,
  },
});
