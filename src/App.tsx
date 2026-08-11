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

const SETTLE = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
};

export default function App() {
  const location = useLocation();


  const surface = useRef<HTMLDivElement>(null);
  useEffect(() => {
    surface.current?.scrollTo({ top: 0 });
  }, [location.pathname]);

  return (
    <div className="desk">
      <Rail />

      <main className="surface" ref={surface}>
        {}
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
