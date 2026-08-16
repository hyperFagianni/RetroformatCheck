import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useCardDatabaseSyncContext } from '../hooks/CardDatabaseSyncContext';
import { LoadingScreen } from './LoadingScreen';

interface SyncGateProps {
  children: ReactNode;
}

/**
 * Blocks rendering of the app's real content until the local card database
 * has at least some data to work with. On first launch this means waiting
 * for the one-time full sync from YGOPRODeck; on later launches the local
 * cache is used immediately (this resolves near-instantly).
 */
export function SyncGate({ children }: SyncGateProps) {
  const { state, retry } = useCardDatabaseSyncContext();

  if (state.status === 'checking') {
    return <LoadingScreen title="Controllo del database carte..." />;
  }

  if (state.status === 'downloading') {
    const { done, total } = state.progress;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    return (
      <LoadingScreen
        title="Download del database carte da YGOPRODeck"
        subtitle="Operazione richiesta solo al primo avvio. Da qui in poi l'app funziona offline."
        progressText={total > 1 ? `${done} / ${total} carte (${pct}%)` : 'Avvio...'}
      />
    );
  }

  if (state.status === 'error') {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorTitle}>Sincronizzazione non riuscita</Text>
        <Text style={styles.errorMessage}>{state.message}</Text>
        <Text style={styles.errorHint}>
          Verifica la connessione a internet: al primo avvio è necessario scaricare il database carte da
          YGOPRODeck.
        </Text>
        <Pressable style={styles.retryButton} onPress={retry}>
          <Text style={styles.retryButtonText}>Riprova</Text>
        </Pressable>
      </View>
    );
  }

  return <>{children}</>;
}

const styles = StyleSheet.create({
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f4f5f7',
    padding: 24,
    gap: 12,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#b3261e',
  },
  errorMessage: {
    fontSize: 14,
    color: '#1b1f27',
    textAlign: 'center',
  },
  errorHint: {
    fontSize: 13,
    color: '#5b6472',
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 12,
    backgroundColor: '#3a6df0',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
});
