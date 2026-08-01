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
          {/* a fountain-pen nib */}
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M12 2.5 L18 13.5 L12 21.5 L6 13.5 Z"
              stroke="currentColor"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
            <path d="M12 9.5 V21.5" stroke="currentColor" strokeWidth="1.3" />
            <circle cx="12" cy="12.6" r="1.5" fill="currentColor" />
          </svg>
        </span>
        <div>
          <div className="brand__name">Pecunia</div>
          <div className="brand__tag">A personal ledger</div>
        </div>
      </div>

      <nav className="nav">
        <div className="nav__section">Contents</div>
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
