import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useBook } from '@/store/useBook';

/** How long the board takes to come over. Mirrored by `--swing`. */
export const SWING_MS = 1480;

export function stillPreferred() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/* Held at module scope, and deliberately so.
   ------------------------------------------------------------------
   The board outlives its own removal: once the volume is open, this
   component is gone from the tree but is still on screen, being faded
   out. It goes on re-rendering while it fades, because it reads the
   phase from the store — so the target it is given must not change
   between "opening" and "open", by value *or by identity*. Rebuilt
   objects would have it start the swing over again; a target keyed on
   `opening` would have it swing back shut as it faded. Both read as a
   flash at the exact moment the book is supposed to settle. */
const BOARD_SHUT = { rotateY: 0, z: 0 };
const BOARD_OVER = { rotateY: -180, z: 0 };
const BOARD_SWING = {
  rotateY: [0, -5, -64, -148, -178.4, -180],
  /* it lifts off the block as it goes, and comes back down */
  z: [0, 16, 34, 22, 5, 0],
};
const SWING_EASE = {
  duration: SWING_MS / 1000,
  times: [0, 0.13, 0.42, 0.72, 0.91, 1],
  ease: [
    [0.6, 0, 0.9, 0.4], // stiction: it barely moves
    [0.42, 0, 0.62, 1], // gravity takes it
    [0.3, 0.1, 0.22, 1], // and then holds it back
    [0.25, 0, 0.15, 1],
    [0.33, 0, 0.2, 1], // the last degrees, settling
  ],
};
const AT_ONCE = { duration: 0 };
const DISSOLVE = { opacity: 0, transition: { duration: 0.34, ease: [0.4, 0, 0.5, 1] } };

/**
 * The front board.
 *
 * Closed, it lies over the right half of the volume; opening swings
 * it about the spine until it rests face-down on the left, exactly
 * as a real cover does.
 *
 * A board of this size has weight, and the keyframes below are shaped
 * around that rather than around a single easing curve: it resists
 * for a moment at the start, gathers speed as it passes the upright,
 * slows under its own mass as it comes down, and settles the last
 * couple of degrees rather than stopping dead. Its reverse carries
 * the endpaper — and, deliberately, the same leather margin the
 * boards show elsewhere, so that when the board finally dissolves
 * into the left-hand page there is nothing to see happening.
 */
export function Cover() {
  const phase = useBook((s) => s.phase);
  const open = useBook((s) => s.open);
  const settle = useBook((s) => s.settle);

  /* keyed on "shut", never on "opening": see the note above */
  const shut = phase === 'closed';
  const opening = phase === 'opening';
  /* where motion is unwelcome the board is simply already over */
  const swing = stillPreferred() ? 0 : SWING_MS;

  /* The board must always finish its swing, even where frame callbacks
     are throttled — a background tab, a stalled paint. The volume can
     never be left half-open. */
  useEffect(() => {
    if (!opening) return;
    const t = window.setTimeout(settle, swing + 80);
    return () => window.clearTimeout(t);
  }, [opening, settle, swing]);

  return (
    <motion.div
      className="cover"
      initial={false}
      animate={shut ? BOARD_SHUT : swing ? BOARD_SWING : BOARD_OVER}
      transition={!shut && swing ? SWING_EASE : AT_ONCE}
      /* it dissolves at the moment it lands, into the board and leaf
         it has come to rest on */
      exit={DISSOLVE}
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

        <span className="cover__hint">{opening ? '' : 'Open the ledger'}</span>

        {/* the sewn edge running down the hinge */}
        <span className="cover__stitch" aria-hidden="true" />
      </button>

      {/* ---- the reverse: board margin, then the endpaper ---- */}
      <div className="cover__face cover__face--back" aria-hidden="true">
        <span className="cover__endpaper" />
      </div>
    </motion.div>
  );
}
