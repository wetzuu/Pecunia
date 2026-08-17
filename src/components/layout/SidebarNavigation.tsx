import { NavLink } from 'react-router-dom';
import { format } from 'date-fns';
import { useFinanceStore } from '@/store/useFinanceStore';
import { NAV_ROUTES } from '@/data/nav';

const MARK_SIZE = 21;

export function SidebarNavigation() {
  const name = useFinanceStore((s) => s.settings.stewardName);
  const today = new Date();

  return (
    <div className="rail">
      <div className="rail__plate">
        {}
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
        <span className="rail__name">semita</span>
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
              {route.order}
            </span>
            <span className="tab__body">
              <span className="tab__label">{route.label}</span>
              <span className="tab__plain">{route.description}</span>
            </span>
          </NavLink>
        ))}
      </nav>

      {}
      <div className="rail__foot">
        <span className="rail__foot-label">Tracker for</span>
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
