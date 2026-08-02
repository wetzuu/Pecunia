import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useBook } from '@/store/useBook';

/** How long the board takes to swing over. */
const SWING_MS = 1150;

/**
 * The front board. Closed, it lies over the right half of the volume;
 * opening swings it about the spine until it rests face-down on the
 * left, exactly as a real cover does. The reverse carries the endpaper.
 */
export function Cover() {
  const phase = useBook((s) => s.phase);
  const open = useBook((s) => s.open);
  const settle = useBook((s) => s.settle);

  const opening = phase === 'opening';

  /* The board must always finish its swing, even where frame callbacks
     are throttled — a background tab, reduced motion, a stalled paint.
     The volume can never be left half-open. */
  useEffect(() => {
    if (!opening) return;
    const t = window.setTimeout(settle, SWING_MS + 120);
    return () => window.clearTimeout(t);
  }, [opening, settle]);

  if (phase === 'open') return null;

  return (
    <motion.div
      className="cover"
      initial={false}
      animate={{ rotateY: opening ? -178 : 0 }}
      transition={{ duration: SWING_MS / 1000, ease: [0.42, 0, 0.2, 1] }}
    >
      {/* ---- the leather face ---- */}
      <button
        type="button"
        className="cover__face cover__face--front"
        onClick={open}
        disabled={opening}
        aria-label="Open the ledger"
      >
        <span className="cover__frame" aria-hidden="true" />

        <span className="cover__plate">
          <span className="cover__mark" aria-hidden="true">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 2.5 L18 13.5 L12 21.5 L6 13.5 Z"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
              <path d="M12 9.5 V21.5" stroke="currentColor" strokeWidth="1.2" />
              <circle cx="12" cy="12.6" r="1.4" fill="currentColor" />
            </svg>
          </span>
          <span className="cover__name">Pecunia</span>
          <span className="cover__tag">hell ye ledger</span>
        </span>

        <span className="cover__hint">
          {opening ? '' : 'Open the ledger'}
        </span>

        {/* the sewn edge running down the hinge */}
        <span className="cover__stitch" aria-hidden="true" />
      </button>

      {/* ---- the endpaper on the reverse ---- */}
      <div className="cover__face cover__face--back" aria-hidden="true">
        <span className="cover__endpaper" />
      </div>
    </motion.div>
  );
}
