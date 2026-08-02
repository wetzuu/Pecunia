import { useEffect, useRef, useState } from 'react';
import { Route, Routes, useLocation, type Location } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Cover, SWING_MS, stillPreferred } from './components/book/Cover';
import { Ribbons } from './components/book/Ribbons';
import { PageTurn, TURN_MS, REVEAL_MS, type TurnStage } from './components/book/PageTurn';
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

/** One chapter's spread, rendered for a location of our choosing. */
function Chapter({ at }: { at: Location }) {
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

/** Below this the volume lies flat as a single leaf and nothing turns. */
const TURNABLE = '(min-width: 861px) and (prefers-reduced-motion: no-preference)';

interface Turn {
  key: number;
  dir: 1 | -1;
  sheets: number;
}

/** Which of the two leaf layers is the one on top. */
type Slot = 0 | 1;

export default function App() {
  const location = useLocation();
  const phase = useBook((s) => s.phase);
  const openBook = useBook((s) => s.open);
  const closed = phase === 'closed';

  /* Two leaf layers, ping-ponged.
     ------------------------------------------------------------------
     The destination chapter is mounted into the hidden layer the moment
     navigation happens and is given the whole turn to render itself —
     charts, tables, the lot — while the leaf coming over hides it. Only
     when the leaf has landed does that layer become the visible one.
     Nothing is ever seen arriving. Because the two layers keep their
     identity across turns, neither is ever torn down mid-animation. */
  const [slots, setSlots] = useState<[Location | null, Location | null]>(() => [
    location,
    null,
  ]);
  const [active, setActive] = useState<Slot>(0);
  const [turn, setTurn] = useState<Turn | null>(null);
  const [stage, setStage] = useState<TurnStage | null>(null);

  const prevPath = useRef(location.pathname);
  const seq = useRef(0);
  const activeRef = useRef<Slot>(0);
  activeRef.current = active;

  // The volume can also be opened from the keyboard.
  useEffect(() => {
    if (!closed) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') openBook();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [closed, openBook]);

  /* ---- a chapter change turns a leaf ---- */
  useEffect(() => {
    if (location.pathname === prevPath.current) return;
    const from = NAV_ROUTES.findIndex((r) => r.path === prevPath.current);
    const to = NAV_ROUTES.findIndex((r) => r.path === location.pathname);
    prevPath.current = location.pathname;

    const other = (activeRef.current ^ 1) as Slot;
    setSlots((s) => {
      const next: [Location | null, Location | null] = [...s];
      next[other] = location;
      return next;
    });

    // No turn while the book is still opening, on a narrow screen, or
    // where motion is unwelcome — the page simply changes.
    if (phase !== 'open' || !window.matchMedia(TURNABLE).matches) {
      setActive(other);
      setStage(null);
      setTurn(null);
      return;
    }

    // Already mid-turn: the leaf in flight will simply land on the newer
    // chapter. Only start a fresh turn if none is running.
    if (stage === 'arm' || stage === 'turn') return;

    seq.current += 1;
    setTurn({
      key: seq.current,
      dir: to >= from ? 1 : -1,
      sheets: Math.min(2, Math.max(0, Math.abs(to - from) - 1)),
    });
    setStage('arm');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location]);

  /* Hold the leaf flat for two frames, so the cost of mounting the
     destination chapter is paid while nothing at all is moving. Where
     frames are not being served at all — a background tab — the timer
     releases it instead, so a turn can never be left standing. */
  useEffect(() => {
    if (stage !== 'arm') return;
    let second = 0;
    const go = () => setStage('turn');
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(go);
    });
    const fallback = window.setTimeout(go, 120);
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
      window.clearTimeout(fallback);
    };
  }, [stage, turn?.key]);

  /* The leaf lands: the spread beneath is bare paper either way, so the
     swap of layers here is invisible. */
  useEffect(() => {
    if (stage !== 'turn') return;
    const t = window.setTimeout(() => {
      setActive((a) => (a ^ 1) as Slot);
      setStage('reveal');
    }, TURN_MS);
    return () => window.clearTimeout(t);
  }, [stage, turn?.key]);

  /* The paper dissolves and the ink of the new chapter is simply there. */
  useEffect(() => {
    if (stage !== 'reveal') return;
    const done = window.setTimeout(() => {
      setStage(null);
      setTurn(null);
    }, REVEAL_MS);
    /* the chapter left behind is torn down a beat later, so the work of
       unmounting it never lands inside an animation */
    const drop = window.setTimeout(() => {
      setSlots((s) => {
        const next: [Location | null, Location | null] = [...s];
        next[(activeRef.current ^ 1) as Slot] = null;
        return next;
      });
    }, REVEAL_MS + 220);
    return () => {
      window.clearTimeout(done);
      window.clearTimeout(drop);
    };
  }, [stage, turn?.key]);

  return (
    <div className="desk">
      <motion.div
        className="journal"
        data-phase={phase}
        data-turning={stage ?? undefined}
        initial={false}
        /* Closed, the volume sits on its right half. It only needs to
           travel once the board is past the upright and the block has
           somewhere to grow into — so the movement is held back to
           match, and eased out rather than stopped. */
        animate={
          phase === 'opening' && !stillPreferred()
            ? { x: ['-25%', '-25%', '-21.5%', '-6.5%', '-0.7%', '0%'] }
            : { x: closed ? '-25%' : '0%' }
        }
        transition={
          phase === 'opening' && !stillPreferred()
            ? {
                duration: SWING_MS / 1000,
                times: [0, 0.13, 0.42, 0.72, 0.91, 1],
                ease: ['linear', 'easeIn', 'easeInOut', 'easeOut', 'easeOut'],
              }
            : { duration: 0 }
        }
      >
        {/* the boards, seen around the leaves */}
        <div className="journal__board" aria-hidden="true" />

        {/* the block of leaves: two layers, one showing */}
        <div className="journal__block">
          {slots.map((at, i) =>
            at ? (
              <div
                key={i}
                className="journal__layer"
                data-active={i === active}
                /* the page on its way out lets its ink go first */
                data-leaving={
                  i === active && (stage === 'arm' || stage === 'turn')
                }
                /* the layer waiting its turn is visibility:hidden, so it
                   is out of the tab order as well as out of sight */
                aria-hidden={i !== active || closed}
              >
                <Chapter at={at} />
              </div>
            ) : null,
          )}
        </div>

        {/* the leaf in flight, and the bare paper it uncovers */}
        {turn && stage && (
          <PageTurn key={turn.key} dir={turn.dir} sheets={turn.sheets} stage={stage} />
        )}

        {/* the sewn fold */}
        <div className="journal__spine" aria-hidden="true" />

        {/* chapter ribbons, sewn into the head */}
        {phase === 'open' && <Ribbons />}

        {/* the front board, until it has come to rest */}
        <AnimatePresence>{phase !== 'open' && <Cover key="cover" />}</AnimatePresence>
      </motion.div>

      <TransactionEditor />
      <Toaster />
    </div>
  );
}
