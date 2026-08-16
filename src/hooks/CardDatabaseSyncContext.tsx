import { createContext, useContext, type ReactNode } from 'react';
import { useCardDatabaseSync, type SyncState } from './useCardDatabaseSync';

interface CardDatabaseSyncContextValue {
  state: SyncState;
  retry: () => Promise<void>;
  forceRefresh: () => Promise<void>;
}

const CardDatabaseSyncContext = createContext<CardDatabaseSyncContextValue | null>(null);

export function CardDatabaseSyncProvider({ children }: { children: ReactNode }) {
  const value = useCardDatabaseSync();
  return <CardDatabaseSyncContext.Provider value={value}>{children}</CardDatabaseSyncContext.Provider>;
}

export function useCardDatabaseSyncContext(): CardDatabaseSyncContextValue {
  const ctx = useContext(CardDatabaseSyncContext);
  if (!ctx) throw new Error('useCardDatabaseSyncContext must be used within a CardDatabaseSyncProvider');
  return ctx;
}
