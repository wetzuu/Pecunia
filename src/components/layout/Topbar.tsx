import { useLocation } from 'react-router-dom';
import { format } from 'date-fns';
import { NAV_ROUTES } from '@/data/nav';
import { Icon } from '@/components/ui/Icon';
import { Button } from '@/components/ui/Button';
import { useEditor } from '@/store/useEditor';

interface TopbarProps {
  onToggleMenu: () => void;
}

/**
 * The running header of the open page: the section being read on the
 * left, today's date stamped on the right, and the pen always at hand.
 */
export function Topbar({ onToggleMenu }: TopbarProps) {
  const { pathname } = useLocation();
  const openNew = useEditor((s) => s.openNew);
  const today = new Date();
  const route =
    NAV_ROUTES.find((r) => r.path === pathname) ??
    (pathname !== '/'
      ? NAV_ROUTES.find((r) => r.path !== '/' && pathname.startsWith(r.path))
      : NAV_ROUTES[0]) ??
    NAV_ROUTES[0];

  return (
    <header className="topbar">
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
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
        <div className="datestamp">
          <span className="datestamp__day">{format(today, 'dd MMM')}</span>
          <span className="datestamp__year">{format(today, 'yyyy')}</span>
        </div>
        <Button variant="primary" onClick={() => openNew('expense')}>
          <Icon name="plus" size={15} />
          <span className="btn-label">Record</span>
        </Button>
      </div>
    </header>
  );
}
