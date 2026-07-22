import { NavLink } from 'react-router-dom';
import { NAV_ROUTES } from '@/data/nav';
import { Icon } from '@/components/ui/Icon';
import { useStore } from '@/store/useStore';

interface SidebarProps {
  open: boolean;
  onNavigate: () => void;
}

export function Sidebar({ open, onNavigate }: SidebarProps) {
  const steward = useStore((s) => s.settings.stewardName);
  const tagName = useStore((s) => s.settings.tagName);
  const initial = steward.trim().charAt(0).toUpperCase() || 'S';

  return (
    <aside className="sidebar" data-open={open} aria-label="Primary navigation">
      <div className="brand">
        <span className="brand__mark">
          <svg width="36" height="36" viewBox="0 0 48 48" fill="none" aria-hidden="true">
            {/* ensō — the open ink circle */}
            <path
              d="M33 12 C39 16 41 24 38 31 C35 38 26 41 18 39 C10 37 5 29 6 21 C7 13 15 7 24 7 C27 7 30 8 33 10"
              stroke="currentColor"
              strokeWidth="3.4"
              strokeLinecap="round"
            />
          </svg>
        </span>
        <div>
          <div className="brand__name">Pecunia</div>
          <div className="brand__tag">Clarity over clutter</div>
        </div>
      </div>

      <nav className="nav">
        <div className="nav__section">Menu</div>
        {NAV_ROUTES.map((route) => (
          <NavLink
            key={route.path}
            to={route.path}
            end={route.path === '/'}
            className="nav__item"
            onClick={onNavigate}
          >
            <Icon name={route.icon} size={19} />
            <span>
              <span className="nav__label">{route.label}</span>
              <span className="nav__meta">{route.plain}</span>
            </span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar__foot">
        <div className="steward">
          <span className="steward__seal">{initial}</span>
          <div>
            <div className="steward__name">{steward}</div>
            <div className="steward__role">{tagName}</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
