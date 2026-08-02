import { create } from 'zustand';

export type BookPhase = 'closed' | 'opening' | 'open';

interface BookState {
  phase: BookPhase;
  open: () => void;
  settle: () => void;
}

/** The journal stays open for the rest of the session once opened. */
const SESSION_KEY = 'pecunia-opened';

function initialPhase(): BookPhase {
  try {
    return sessionStorage.getItem(SESSION_KEY) === '1' ? 'open' : 'closed';
  } catch {
    return 'closed';
  }
}

export const useBook = create<BookState>((set) => ({
  phase: initialPhase(),
  open: () =>
    set((s) => (s.phase === 'closed' ? { phase: 'opening' } : s)),
  settle: () => {
    try {
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      /* private mode — the book simply opens again next time */
    }
    set({ phase: 'open' });
  },
}));
