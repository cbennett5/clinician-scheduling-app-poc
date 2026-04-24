import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';

export type ViewportMode = 'desktop' | 'tablet' | 'mobile';

const ViewportContext = createContext<{ mode: ViewportMode; setMode: (m: ViewportMode) => void } | null>(null);

export function ViewportProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<ViewportMode>('desktop');
  return <ViewportContext.Provider value={{ mode, setMode }}>{children}</ViewportContext.Provider>;
}

export function useViewport() {
  const ctx = useContext(ViewportContext);
  if (!ctx) throw new Error('useViewport must be used inside ViewportProvider');
  return ctx;
}

// Convenience: returns true if the current viewport is "mobile size".
export function useIsMobile(): boolean {
  return useViewport().mode === 'mobile';
}

export function useIsTabletOrSmaller(): boolean {
  const m = useViewport().mode;
  return m === 'mobile' || m === 'tablet';
}
