import { motion } from 'framer-motion';
import type { NavRoute } from '@/data/nav';

/** Total time the turn takes, in seconds. */
export const FLIP_DURATION = 0.42;

interface PageFlapProps {
  /** +1 turns the recto leftward (moving forward through the book);
   *  -1 turns the verso rightward (moving back toward the start). */
  dir: 1 | -1;
  /** The chapter that was showing before this turn. */
  outgoing: NavRoute;
}

/**
 * The page actually being turned. A real leaf lifts off the paper
 * beneath it, arcs across the spine on its hinge, and comes to rest
 * face-down on the facing page — so this is one rectangle, shaped and
 * positioned exactly like the leaf it stands in for, rotating in 3D
 * around the spine edge rather than fading or sliding.
 *
 * A second, much smaller rectangle turns in sympathy on the other
 * leaf — the way the facing page shifts slightly as a block of pages
 * is lifted — so both halves of the spread read as changing together.
 */
export function PageFlap({ dir, outgoing }: PageFlapProps) {
  const dominant = dir === 1 ? 'recto' : 'verso';
  const passive = dir === 1 ? 'verso' : 'recto';

  return (
    <>
      <Flap side={dominant} outgoing={outgoing} dominant />
      <Flap side={passive} outgoing={outgoing} />
    </>
  );
}

function Flap({
  side,
  outgoing,
  dominant,
}: {
  side: 'verso' | 'recto';
  outgoing: NavRoute;
  dominant?: boolean;
}) {
  const hingeRight = side === 'verso'; // verso is hinged on ITS right edge
  const bigAngle = hingeRight ? 158 : -158;

  return (
    <motion.div
      className={`page-flap page-flap--${side}`}
      style={{ transformOrigin: hingeRight ? 'right center' : 'left center' }}
      initial={{ rotateY: 0 }}
      animate={
        dominant
          ? { rotateY: bigAngle, scaleY: [1, 0.975, 1] }
          : { rotateY: [0, hingeRight ? 11 : -11, 0] }
      }
      exit={{ rotateY: 0 }}
      transition={
        dominant
          ? {
              rotateY: { duration: FLIP_DURATION, ease: [0.45, 0, 0.2, 1] },
              scaleY: {
                duration: FLIP_DURATION,
                times: [0, 0.5, 1],
                ease: 'easeInOut',
              },
            }
          : {
              duration: FLIP_DURATION,
              times: [0, 0.55, 1],
              ease: 'easeInOut',
            }
      }
    >
      {/* the shadow it casts onto the leaf as it lifts */}
      {dominant && (
        <motion.span
          className="page-flap__shadow"
          style={{ [hingeRight ? 'right' : 'left']: 0 }}
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.4, 0] }}
          transition={{ duration: FLIP_DURATION, times: [0, 0.5, 1] }}
          aria-hidden="true"
        />
      )}

      <span className="page-flap__face page-flap__face--front">
        {dominant && (
          <span className="page-flap__print">
            <span className="page-flap__chapter">{outgoing.label}</span>
          </span>
        )}
      </span>
      <span className="page-flap__face page-flap__face--back" />
    </motion.div>
  );
}
