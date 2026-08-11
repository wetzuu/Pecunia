import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { format } from 'date-fns';
import { NAV_ROUTES } from '@/data/nav';

interface SheetProps {

  note?: string;

  actions?: ReactNode;
  children: ReactNode;
}

export function Sheet({ note, actions, children }: SheetProps) {
  const { pathname } = useLocation();
  const section = NAV_ROUTES.find((r) => r.path === pathname) ?? NAV_ROUTES[0];
  const today = new Date();

  return (
    <article className="sheet">
      <header className="sheet__head">
        <div className="sheet__titles">
          <span className="sheet__index">
            <span className="sheet__index-no">{section.index}</span>
            <span className="sheet__index-rule" aria-hidden="true" />
          </span>
          <h1 className="sheet__title">{section.label}</h1>
          {note && <p className="sheet__note">{note}</p>}
        </div>

        <div className="sheet__aside">
          {actions && <div className="sheet__actions">{actions}</div>}
          <time className="sheet__stamp" dateTime={format(today, 'yyyy-MM-dd')}>
            {format(today, 'd MMM yyyy')}
          </time>
        </div>
      </header>

      <div className="sheet__body">{children}</div>
    </article>
  );
}

export function Stack({ children }: { children: ReactNode }) {
  return <div className="stack">{children}</div>;
}

export function WithAside({
  children,
  aside,
}: {
  children: ReactNode;
  aside: ReactNode;
}) {
  return (
    <div className="with-aside">
      <div className="with-aside__main">{children}</div>
      <aside className="with-aside__side">{aside}</aside>
    </div>
  );
}

export function Section({
  title,
  note,
  actions,
  children,
  flush,
}: {
  title: string;
  note?: string;
  actions?: ReactNode;
  children: ReactNode;

  flush?: boolean;
}) {
  return (
    <section className={flush ? 'panel panel--flush' : 'panel'}>
      <div className="panel__head">
        <div className="panel__titles">
          <h2 className="panel__title">{title}</h2>
          {note && <p className="panel__note">{note}</p>}
        </div>
        {actions && <div className="panel__actions">{actions}</div>}
      </div>
      <div className="panel__body">{children}</div>
    </section>
  );
}
