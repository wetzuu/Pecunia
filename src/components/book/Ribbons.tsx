import { NavLink } from 'react-router-dom';
import { NAV_ROUTES } from '@/data/nav';

/**
 * Six silk ribbons sewn into the head of the binding, one per chapter.
 * They hang out past the fore-edge so every section stays reachable,
 * and the one marking the open page is drawn further out.
 */
export function Ribbons() {
  return (
    <nav className="ribbons" aria-label="Chapters">
      {NAV_ROUTES.map((route, i) => (
        <NavLink
          key={route.path}
          to={route.path}
          end={route.path === '/'}
          className="ribbon"
          style={
            {
              '--silk': route.ribbon,
              '--silk-dark': route.ribbonDark,
              '--i': i,
            } as React.CSSProperties
          }
        >
          <span className="ribbon__body">
            <span className="ribbon__label">{route.label}</span>
            <span className="ribbon__plain">{route.plain}</span>
          </span>
          <span className="ribbon__tail" aria-hidden="true" />
        </NavLink>
      ))}
    </nav>
  );
}
