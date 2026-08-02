import { useEffect, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { Sidebar } from './components/layout/Sidebar';
import { Topbar } from './components/layout/Topbar';
import { TransactionEditor } from './components/transactions/TransactionEditor';
import { Toaster } from './components/ui/Toaster';
import { TreasuryHall } from './pages/TreasuryHall';
import { Ledger } from './pages/Ledger';
import { Allocation } from './pages/Allocation';
import { Reports } from './pages/Reports';
import { Accounts } from './pages/Accounts';
import { Archives } from './pages/Archives';
import './styles/ui.css';
import './styles/layout.css';
import './styles/pages.css';

/** Folio numbers, so each section reads as a leaf of one volume. */
const FOLIO: Record<string, string> = {
  '/': 'i',
  '/ledger': 'ii',
  '/allocation': 'iii',
  '/reports': 'iv',
  '/accounts': 'v',
  '/archives': 'vi',
};

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const folio = FOLIO[pathname] ?? 'i';

  // Close mobile drawer on route change
  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo({ top: 0 });
  }, [pathname]);

  return (
    <div className="shell">
      <div
        className="scrim-mobile"
        data-open={menuOpen}
        onClick={() => setMenuOpen(false)}
        aria-hidden="true"
      />
      <Sidebar open={menuOpen} onNavigate={() => setMenuOpen(false)} />

      {/* the sewn fold where the two leaves meet */}
      <div className="book__spine" aria-hidden="true" />

      {/* a few ribbon bookmarks, tucked in over the years */}
      <div className="book__bookmarks" aria-hidden="true">
        <span className="bookmark bookmark--burgundy" />
        <span className="bookmark bookmark--forest" />
        <span className="bookmark bookmark--amber" />
      </div>

      <div className="main">
        <Topbar onToggleMenu={() => setMenuOpen((v) => !v)} />
        <main className="content">
          <Routes>
            <Route path="/" element={<TreasuryHall />} />
            <Route path="/ledger" element={<Ledger />} />
            <Route path="/allocation" element={<Allocation />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/accounts" element={<Accounts />} />
            <Route path="/archives" element={<Archives />} />
            <Route path="*" element={<TreasuryHall />} />
          </Routes>
        </main>
        <footer className="page-foot">
          <span className="page-foot__num">{folio}</span>
        </footer>
      </div>

      <TransactionEditor />
      <Toaster />
    </div>
  );
}
