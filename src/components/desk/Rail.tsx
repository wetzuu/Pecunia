import { NavLink } from 'react-router-dom';
import { format } from 'date-fns';
import { useStore } from '@/store/useStore';
import { NAV_ROUTES } from '@/data/nav';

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
        <span className="rail__mark" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path
              d="M12 3 L18 12.5 L12 21 L6 12.5 Z"
              stroke="currentColor"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
            <path d="M12 9.6 V21" stroke="currentColor" strokeWidth="1.3" />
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
