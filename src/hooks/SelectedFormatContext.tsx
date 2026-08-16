import { createContext, useContext, useState, type ReactNode } from 'react';
import { FORMATS } from '../data/formats';

interface SelectedFormatContextValue {
  formatId: string;
  setFormatId: (id: string) => void;
}

const SelectedFormatContext = createContext<SelectedFormatContextValue | null>(null);

export function SelectedFormatProvider({ children }: { children: ReactNode }) {
  const [formatId, setFormatId] = useState<string>(FORMATS[0].formatId);
  return (
    <SelectedFormatContext.Provider value={{ formatId, setFormatId }}>{children}</SelectedFormatContext.Provider>
  );
}

export function useSelectedFormat(): SelectedFormatContextValue {
  const ctx = useContext(SelectedFormatContext);
  if (!ctx) throw new Error('useSelectedFormat must be used within a SelectedFormatProvider');
  return ctx;
}
