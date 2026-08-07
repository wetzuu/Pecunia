import { useEffect, useRef } from 'react';
import { Route, Routes, useLocation, type Location } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Rail } from './components/desk/Rail';
import { TransactionEditor } from './components/transactions/TransactionEditor';
import { Toaster } from './components/ui/Toaster';
import { TreasuryHall } from './pages/TreasuryHall';
import { Ledger } from './pages/Ledger';
import { Allocation } from './pages/Allocation';
import { Reports } from './pages/Reports';
import { Accounts } from './pages/Accounts';
import { Archives } from './pages/Archives';
import './styles/ui.css';
import './styles/desk.css';
import './styles/pages.css';

/** The sheet for a given location. */
function SheetRoutes({ at }: { at: Location }) {
  return (
    <Routes location={at}>
      <Route path="/" element={<TreasuryHall />} />
      <Route path="/ledger" element={<Ledger />} />
      <Route path="/allocation" element={<Allocation />} />
      <Route path="/reports" element={<Reports />} />
      <Route path="/accounts" element={<Accounts />} />
      <Route path="/archives" element={<Archives />} />
      <Route path="*" element={<TreasuryHall />} />
    </Routes>
  );
}

/* One document is taken off the desk and the next is set down in its
   place. It is a short movement and a small one — 10px and a fade —
   because the point is continuity, not travel. */
const SETTLE = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
};

export default function App() {
  const location = useLocation();

  /* The scroll position belongs to the desk, not to the sheet, so it
     is reset here rather than inside any one page. */
  const surface = useRef<HTMLDivElement>(null);
  useEffect(() => {
    surface.current?.scrollTo({ top: 0 });
  }, [location.pathname]);

  return (
    <div className="desk">
      <Rail />

      <main className="surface" ref={surface}>
        {/* One document replaces another in a single commit — no
            AnimatePresence, and deliberately no exit. `mode="wait"`
            holds the next sheet back until the last has finished
            leaving, which leaves the desk empty for the length of two
            animations and stops entirely wherever frames are being
            throttled. The incoming sheet simply settles into place. */}
        <motion.div
          key={location.pathname}
          className="surface__sheet"
          initial={SETTLE.initial}
          animate={SETTLE.animate}
          transition={{ duration: 0.3, ease: [0.22, 0.61, 0.24, 1] }}
        >
          <SheetRoutes at={location} />
        </motion.div>
      </main>

      <TransactionEditor />
      <Toaster />
    </div>
  );
}
