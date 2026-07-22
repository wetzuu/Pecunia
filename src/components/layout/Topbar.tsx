import { useLocation } from 'react-router-dom';
import { NAV_ROUTES } from '@/data/nav';
import { Icon } from '@/components/ui/Icon';
import { Button } from '@/components/ui/Button';
import { useEditor } from '@/store/useEditor';

interface TopbarProps {
  onToggleMenu: () => void;
}

export function Topbar({ onToggleMenu }: TopbarProps) {
  const { pathname } = useLocation();
  const openNew = useEditor((s) => s.openNew);
  const route =
    NAV_ROUTES.find((r) => r.path === pathname) ??
    (pathname !== '/'
      ? NAV_ROUTES.find((r) => r.path !== '/' && pathname.startsWith(r.path))
      : NAV_ROUTES[0]) ??
    NAV_ROUTES[0];

  return (
    <header className="topbar">
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <button
          className="btn btn--ghost btn--icon menu-toggle"
          onClick={onToggleMenu}
          aria-label="Toggle navigation"
        >
          <Icon name="menu" size={20} />
        </button>
        <div className="topbar__title">
          <span className="topbar__eyebrow">{route.plain}</span>
          <span className="topbar__heading">{route.label}</span>
        </div>
      </div>

      <div className="topbar__actions">
        <Button variant="primary" onClick={() => openNew('expense')}>
          <Icon name="plus" size={17} />
          <span className="btn-label">Add entry</span>
        </Button>
      </div>
    </header>
  );
}
