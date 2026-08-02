import type { ReactNode } from 'react';
import { format } from 'date-fns';
import { useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { useEditor } from '@/store/useEditor';
import { NAV_ROUTES } from '@/data/nav';

interface SpreadProps {
  /** Written on the verso (left) leaf. */
  left?: ReactNode;
  /** Written on the recto (right) leaf. */
  right?: ReactNode;
  /**
   * One continuous ruling carried across the fold — used only for the
   * ledger itself, the one case where a real accounting book spans
   * both pages. Internally, everything inside must still respect the
   * gutter (see .txn-row, .report-strip--wide): this only removes the
   * decorative split, never the physical one.
   */
  wide?: ReactNode;
  /** Sits beneath the chapter title in the running head. */
  note?: string;
}

/**
 * One opening of the book: two leaves either side of the fold, a
 * running head across the top, and the folio printed at each foot.
 * The transition between chapters is handled entirely by the page
 * flap in App.tsx — content here simply renders in its resting
 * state, since the flap covers the swap as it turns.
 */
export function Spread({ left, right, wide, note }: SpreadProps) {
  const { pathname } = useLocation();
  const openNew = useEditor((s) => s.openNew);
  const today = new Date();

  const chapter =
    NAV_ROUTES.find((r) => r.path === pathname) ?? NAV_ROUTES[0];

  return (
    <div className="spread">
      {/* ---------- verso: the left leaf ---------- */}
      <section className="leaf leaf--verso" aria-label={`${chapter.label}, left page`}>
        <div className="leaf__inner">
          <header className="runhead">
            <span className="runhead__chapter">{chapter.label}</span>
            {note && <span className="runhead__note">{note}</span>}
          </header>
          <div className="leaf__body">{wide ? null : left}</div>
        </div>
        <span className="folio folio--verso">{chapter.folio}</span>
      </section>

      {/* ---------- recto: the right leaf ---------- */}
      <section className="leaf leaf--recto" aria-label={`${chapter.label}, right page`}>
        <div className="leaf__inner">
          <header className="runhead runhead--recto">
            <span className="runhead__date">
              {format(today, 'd MMMM yyyy')}
            </span>
            <Button variant="primary" size="sm" onClick={() => openNew('expense')}>
              <Icon name="plus" size={13} /> Record
            </Button>
          </header>
          <div className="leaf__body">{wide ? null : right}</div>
        </div>
        <span className="folio folio--recto">{chapter.folio + 1}</span>
      </section>

      {/* ---------- one ruling, carried across the fold ----------
           The two sheets' inner edges are laid back over the middle
           afterwards, so the ruling stops at the fold rather than
           running over the stitching. */}
      {wide && (
        <>
          <div className="spread__wide">{wide}</div>
          <div className="spread__fold" aria-hidden="true" />
        </>
      )}
    </div>
  );
}
