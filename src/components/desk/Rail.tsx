import { NavLink } from 'react-router-dom';
import { format } from 'date-fns';
import { useStore } from '@/store/useStore';
import { NAV_ROUTES } from '@/data/nav';

/** The mark is drawn a little larger than an icon: it is the one
 *  thing on the rail that is identity rather than interface. */
const MARK_SIZE = 21;

/**
 * The section index down the left.
 *
 * Tabs are set in order and numbered, as the dividers in a folder
 * are. The open section is drawn slightly out of the stack and marked
 * in pen; the rest sit flush. There is deliberately no icon per
 * section: six text labels are read faster than six glyphs are
 * decoded, and it keeps the icon set to the things that need one.
 */
export function Rail() {
  const name = useStore((s) => s.settings.stewardName);
  const ledgerName = useStore((s) => s.settings.tagName);
  const today = new Date();

  return (
    <div className="rail">
      <div className="rail__plate">
        {/* The mark, identical to the favicon in public/crest.svg — same
            48-unit grid, same path, same open brush circle. The two are
            the application's one piece of identity and must not drift;
            if either is redrawn, redraw the other.

            Stroke is derived the way the icon set derives it, so the
            mark sits at the same 1.4px optical weight as everything
            else on the rail. */}
        <span className="rail__mark" aria-hidden="true">
          <svg width={MARK_SIZE} height={MARK_SIZE} viewBox="0 0 48 48" fill="none">
            <path
              d="M33 12 C39 16 41 24 38 31 C35 38 26 41 18 39 C10 37 5 29 6 21 C7 13 15 7 24 7 C27 7 30 8 33 10"
              stroke="currentColor"
              strokeWidth={(1.4 * 48) / MARK_SIZE}
              strokeLinecap="round"
            />
          </svg>
        </span>
        <span className="rail__name">Pecunia</span>
        <span className="rail__volume">{ledgerName}</span>
      </div>

      <nav className="rail__index" aria-label="Sections">
        {NAV_ROUTES.map((route) => (
          <NavLink
            key={route.path}
            to={route.path}
            end={route.path === '/'}
            className="tab"
          >
            <span className="tab__index" aria-hidden="true">
              {route.index}
            </span>
            <span className="tab__body">
              <span className="tab__label">{route.label}</span>
              <span className="tab__plain">{route.plain}</span>
            </span>
          </NavLink>
        ))}
      </nav>

      {/* Who the ledger belongs to, and today's date. */}
      <div className="rail__foot">
        <span className="rail__foot-label">Ledger of</span>
        <span className="rail__foot-name">{name}</span>
        <span className="rail__stamp">
          <span className="rail__stamp-day">{format(today, 'd')}</span>
          <span className="rail__stamp-rest">
            {format(today, 'MMM').toUpperCase()} · {format(today, 'yyyy')}
          </span>
        </span>
      </div>
    </div>
  );
}
