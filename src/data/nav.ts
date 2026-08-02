/** The chapters of the volume, each marked by its own ribbon. */
export interface NavRoute {
  path: string;
  label: string;
  /** Set beneath the label on the ribbon's tail. */
  plain: string;
  /** The ribbon's dyed silk. */
  ribbon: string;
  ribbonDark: string;
  /** Folio printed at the foot of the verso leaf. */
  folio: number;
}

export const NAV_ROUTES: NavRoute[] = [
  { path: '/', label: 'Overview', plain: 'today', ribbon: '#7d3b3b', ribbonDark: '#5f2c2c', folio: 2 },
  { path: '/ledger', label: 'Ledger', plain: 'entries', ribbon: '#2f5241', ribbonDark: '#24402f', folio: 14 },
  { path: '/allocation', label: 'Budgets', plain: 'allotments', ribbon: '#96682c', ribbonDark: '#7a5322', folio: 46 },
  { path: '/reports', label: 'Reports', plain: 'figures', ribbon: '#33465b', ribbonDark: '#26364a', folio: 58 },
  { path: '/accounts', label: 'Categories', plain: 'index', ribbon: '#6b4f3a', ribbonDark: '#543d2c', folio: 72 },
  { path: '/archives', label: 'Archives', plain: 'the back', ribbon: '#5c5548', ribbonDark: '#464036', folio: 96 },
];
