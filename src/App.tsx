import { useEffect, useRef, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Cover } from './components/book/Cover';
import { Ribbons } from './components/book/Ribbons';
import { PageFlap, FLIP_DURATION } from './components/book/PageFlap';
import { TransactionEditor } from './components/transactions/TransactionEditor';
import { Toaster } from './components/ui/Toaster';
import { TreasuryHall } from './pages/TreasuryHall';
import { Ledger } from './pages/Ledger';
import { Allocation } from './pages/Allocation';
import { Reports } from './pages/Reports';
import { Accounts } from './pages/Accounts';
import { Archives } from './pages/Archives';
import { useBook } from './store/useBook';
import { NAV_ROUTES } from './data/nav';
import './styles/ui.css';
import './styles/book.css';
import './styles/pages.css';

interface Turn {
  key: number;
  dir: 1 | -1;
  outgoing: (typeof NAV_ROUTES)[number];
}

export default function App() {
  const { pathname } = useLocation();
  const phase = useBook((s) => s.phase);
  const openBook = useBook((s) => s.open);
  const closed = phase === 'closed';

  const prevPath = useRef(pathname);
  const turnSeq = useRef(0);
  const [turn, setTurn] = useState<Turn | null>(null);

  // The volume can also be opened from the keyboard.
  useEffect(() => {
    if (!closed) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') openBook();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [closed, openBook]);

  // Every chapter change turns a real page rather than fading one in.
  useEffect(() => {
    if (pathname === prevPath.current) return;
    const fromIdx = NAV_ROUTES.findIndex((r) => r.path === prevPath.current);
    const toIdx = NAV_ROUTES.findIndex((r) => r.path === pathname);
    const outgoing = NAV_ROUTES[fromIdx] ?? NAV_ROUTES[0];
    turnSeq.current += 1;
    setTurn({ key: turnSeq.current, dir: toIdx >= fromIdx ? 1 : -1, outgoing });
    prevPath.current = pathname;
    window.scrollTo({ top: 0 });
    const t = window.setTimeout(() => setTurn(null), FLIP_DURATION * 1000 + 60);
    return () => window.clearTimeout(t);
  }, [pathname]);

  return (
    <div className="desk">
      <motion.div
        className="journal"
        data-phase={phase}
        initial={false}
        /* closed, the volume sits on its right half; opening carries it
           back to centre as the board swings away */
        animate={{ x: closed ? '-25%' : '0%' }}
        transition={{ duration: 1.15, ease: [0.42, 0, 0.2, 1] }}
      >
        {/* the boards, seen around the leaves */}
        <div className="journal__board" aria-hidden="true" />

        {/* the block of leaves */}
        <div className="journal__block" aria-hidden={closed}>
          <Routes>
            <Route path="/" element={<TreasuryHall />} />
            <Route path="/ledger" element={<Ledger />} />
            <Route path="/allocation" element={<Allocation />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/accounts" element={<Accounts />} />
            <Route path="/archives" element={<Archives />} />
            <Route path="*" element={<TreasuryHall />} />
          </Routes>
        </div>

        {/* the sewn fold */}
        <div className="journal__spine" aria-hidden="true" />

        {/* the page mid-turn, when a chapter has just changed */}
        {turn && (
          <PageFlap key={turn.key} dir={turn.dir} outgoing={turn.outgoing} />
        )}

        {/* chapter ribbons, sewn into the head */}
        {phase === 'open' && <Ribbons />}

        {/* the front board */}
        <Cover />
      </motion.div>

      <TransactionEditor />
      <Toaster />
    </div>
  );
}
