'use client';

import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import SosModal from './SosModal';

const SosContext = createContext<() => void>(() => {});

/** Holds the SOS window so any SOS button on the site can open it. */
export function SosProvider({ children }: { children: ReactNode }) {
  // A new key each time remounts the window, so every SOS starts fresh at 5 seconds.
  const [session, setSession] = useState(0);
  const open = useCallback(() => setSession((n) => n + 1), []);
  const close = useCallback(() => setSession(0), []);

  return (
    <SosContext.Provider value={open}>
      {children}
      {session > 0 && <SosModal key={session} onClose={close} />}
    </SosContext.Provider>
  );
}

export const useOpenSos = () => useContext(SosContext);
