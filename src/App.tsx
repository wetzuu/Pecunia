import { useEffect, useRef } from 'react';
import { Navigate, Route, Routes, useLocation, type Location } from 'react-router-dom';
import { motion } from 'framer-motion';
import { SidebarNavigation } from './components/layout/SidebarNavigation';
import { TransactionEditor } from './components/transactions/TransactionEditor';
import { Toaster } from './components/ui/Toaster';
import { Dashboard } from './pages/Dashboard';
import { Transactions } from './pages/Transactions';
import { Budgets } from './pages/Budgets';
import { Reports } from './pages/Reports';
import { Categories } from './pages/Categories';
import { Settings } from './pages/Settings';
import './styles/ui.css';
import './styles/desk.css';
import './styles/pages.css';

function AppRoutes({ location }: { location: Location }) {
  return (
    <Routes location={location}>
      <Route path="/" element={<Dashboard />} />
      <Route path="/transactions" element={<Transactions />} />
      <Route path="/budgets" element={<Budgets />} />
      <Route path="/reports" element={<Reports />} />
      <Route path="/categories" element={<Categories />} />
      <Route path="/settings" element={<Settings />} />
      <Route path="/ledger" element={<Navigate to="/transactions" replace />} />
      <Route path="/allocation" element={<Navigate to="/budgets" replace />} />
      <Route path="/accounts" element={<Navigate to="/categories" replace />} />
      <Route path="/archives" element={<Navigate to="/settings" replace />} />
      <Route path="*" element={<Dashboard />} />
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
      <SidebarNavigation />

      <main className="surface" ref={surface}>
        <motion.div
          key={location.pathname}
          className="surface__sheet"
          initial={SETTLE.initial}
          animate={SETTLE.animate}
          transition={{ duration: 0.3, ease: [0.22, 0.61, 0.24, 1] }}
        >
          <AppRoutes location={location} />
        </motion.div>
      </main>

      <TransactionEditor />
      <Toaster />
    </div>
  );
}
