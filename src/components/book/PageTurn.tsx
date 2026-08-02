/**
 * THE TURNING LEAF
 * ----------------------------------------------------------------
 * A page in a real book does not swing like a rigid door. You lift
 * it at the fore-edge and it *folds*: a crease travels inward from
 * the fore-edge toward the spine, and the part beyond the crease
 * lies mirrored back over the part before it. When the crease
 * reaches the spine, the whole leaf has come over.
 *
 * That single observation is what this file draws, because it has
 * one very useful consequence: what faces the reader on the folded
 * part is the *underside* of the leaf — blank paper — never the
 * printed side. So the outgoing page needs no duplicate render at
 * all. It simply sits underneath and is covered, progressively,
 * from the fore-edge in.
 *
 * Geometry, in percentages of the block's width, for a forward turn
 * (the mirrored case is handled by flipping the whole stage):
 *
 *   p  — eased progress, 0 → 1
 *   F  — the crease, 100% → 50%   (travels to the spine)
 *   Q  — the folded leaf's fore-edge, 100% → 0%
 *
 *   [0,  Q]  the outgoing spread, still showing
 *   [Q,  F]  the folded leaf, underside up
 *   [F, 100] the leaf beneath — bare paper, the page being turned to
 *
 * Because Q and F are both linear in p, one shared easing keeps the
 * three bands locked together exactly, however the curve is tuned.
 *
 * Everything here is transform-only, so the whole turn composites
 * without repainting a single character of the page below it.
 */

/** How long the leaf takes to come over. */
export const TURN_MS = 760;
/** The dissolve from bare paper to the settled page. */
export const REVEAL_MS = 400;

export type TurnStage = 'arm' | 'turn' | 'reveal';

interface PageTurnProps {
  /** +1 turns forward (fore-edge on the right), -1 turns back. */
  dir: 1 | -1;
  /** Extra leaves caught up in the turn, when jumping several chapters. */
  sheets: number;
  /** `arm` holds the leaf flat while the next page renders unseen. */
  stage: TurnStage;
}

export function PageTurn({ dir, sheets, stage }: PageTurnProps) {
  return (
    <div
      className="turn"
      data-dir={dir}
      data-sheets={sheets}
      data-stage={stage}
      aria-hidden="true"
    >
      {/* the bare leaf being turned to, revealed behind the crease */}
      <div className="turn__next" />

      {/* the room's light, which does not travel with the paper: the
          same fore-edge highlights and gutter falloff the resting
          leaves carry, so nothing changes lighting as it turns */}
      <div className="turn__light" />

      {/* the leaf itself, and any sheets it drags with it */}
      <div className="turn__leaf">
        <span className="turn__shade" />
      </div>
      {Array.from({ length: sheets }, (_, i) => (
        <div key={i} className="turn__leaf turn__leaf--ghost" data-lead={i + 1}>
          <span className="turn__shade" />
        </div>
      ))}

      {/* the shadow thrown ahead of the fore-edge onto the page below */}
      <div className="turn__fore" />
    </div>
  );
}
