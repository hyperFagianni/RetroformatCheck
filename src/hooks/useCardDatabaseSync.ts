import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';
import { checkSyncStatus, fullSync, getLocalCardCount, type SyncProgress } from '../db/sync';

export type SyncState =
  | { status: 'checking' }
  | { status: 'downloading'; progress: SyncProgress }
  | { status: 'ready'; cardCount: number; updateAvailable: boolean; remoteVersion?: string }
  | { status: 'error'; message: string };

/**
 * Drives the one-time (or occasional) sync of the general card database from
 * YGOPRODeck into local SQLite. After the first successful sync this is
 * offline-first: subsequent app opens use the local cache immediately and
 * only make a best-effort background check for a newer remote version,
 * never blocking on it and never failing if there's no connection.
 */
export function useCardDatabaseSync() {
  const db = useSQLiteContext();
  const [state, setState] = useState<SyncState>({ status: 'checking' });

  const runInitialCheck = useCallback(async () => {
    setState({ status: 'checking' });
    try {
      const cardCount = await getLocalCardCount(db);
      if (cardCount === 0) {
        setState({ status: 'downloading', progress: { done: 0, total: 1 } });
        await fullSync(db, (progress) => setState({ status: 'downloading', progress }));
        const newCount = await getLocalCardCount(db);
        setState({ status: 'ready', cardCount: newCount, updateAvailable: false });
        return;
      }

      const syncStatus = await checkSyncStatus(db);
      setState({
        status: 'ready',
        cardCount: syncStatus.cardCount,
        updateAvailable: syncStatus.state === 'stale',
        remoteVersion: syncStatus.state === 'stale' ? syncStatus.remoteVersion : undefined,
      });
    } catch (err) {
      setState({ status: 'error', message: err instanceof Error ? err.message : String(err) });
    }
  }, [db]);

  const forceRefresh = useCallback(async () => {
    setState({ status: 'downloading', progress: { done: 0, total: 1 } });
    try {
      await fullSync(db, (progress) => setState({ status: 'downloading', progress }));
      const newCount = await getLocalCardCount(db);
      setState({ status: 'ready', cardCount: newCount, updateAvailable: false });
    } catch (err) {
      setState({ status: 'error', message: err instanceof Error ? err.message : String(err) });
    }
  }, [db]);

  useEffect(() => {
    runInitialCheck();
  }, [runInitialCheck]);

  return { state, retry: runInitialCheck, forceRefresh };
}
