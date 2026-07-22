type IconName =
  | 'hall'
  | 'ledger'
  | 'allocation'
  | 'reports'
  | 'accounts'
  | 'archives'
  | 'plus'
  | 'edit'
  | 'trash'
  | 'search'
  | 'filter'
  | 'close'
  | 'chevronDown'
  | 'chevronRight'
  | 'chevronLeft'
  | 'arrowUp'
  | 'arrowDown'
  | 'check'
  | 'flame'
  | 'seal'
  | 'coins'
  | 'menu'
  | 'sort'
  | 'calendar'
  | 'sparkle'
  | 'drag'
  | 'download'
  | 'upload'
  | 'repeat';

interface IconProps {
  name: IconName;
  size?: number;
  className?: string;
  strokeWidth?: number;
}

const PATHS: Record<IconName, JSX.Element> = {
  hall: (
    <>
      <path d="M3 10 12 4l9 6" />
      <path d="M5 10v9h14v-9" />
      <path d="M9 19v-5h6v5" />
    </>
  ),
  ledger: (
    <>
      <path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z" />
      <path d="M5 17a3 3 0 0 1 3-3h11" />
      <path d="M9 8h6M9 11h4" />
    </>
  ),
  allocation: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 4v8l5.5 3.2" />
    </>
  ),
  reports: (
    <>
      <path d="M4 20V6M4 20h16" />
      <path d="M8 20v-6M12 20v-9M16 20v-4M20 20v-11" />
    </>
  ),
  accounts: (
    <>
      <path d="M12 3l7 2.5v6c0 5-3.5 8-7 9.5-3.5-1.5-7-4.5-7-9.5v-6z" />
      <path d="M9.5 11.5l1.8 1.8 3.5-3.8" />
    </>
  ),
  archives: (
    <>
      <path d="M4 7h16v3H4z" />
      <path d="M5 10v9h14v-9" />
      <path d="M10 14h4" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  edit: (
    <>
      <path d="M4 20h4L18 10l-4-4L4 16z" />
      <path d="M13 7l4 4" />
    </>
  ),
  trash: (
    <>
      <path d="M4 7h16" />
      <path d="M9 7V4h6v3" />
      <path d="M6 7l1 13h10l1-13" />
      <path d="M10 11v6M14 11v6" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="6" />
      <path d="M20 20l-4.5-4.5" />
    </>
  ),
  filter: <path d="M4 5h16l-6 7v6l-4 2v-8z" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  chevronDown: <path d="M6 9l6 6 6-6" />,
  chevronRight: <path d="M9 6l6 6-6 6" />,
  chevronLeft: <path d="M15 6l-6 6 6 6" />,
  arrowUp: <path d="M12 19V5M6 11l6-6 6 6" />,
  arrowDown: <path d="M12 5v14M6 13l6 6 6-6" />,
  check: <path d="M5 12l4.5 4.5L19 7" />,
  flame: (
    <>
      <path d="M12 3c1 3 4 4 4 8a4 4 0 0 1-8 0c0-1.5.5-2.5 1.5-3.5C10 8 11 6 12 3z" />
      <path d="M11 15a1.5 1.5 0 0 0 3 0c0-1-.7-1.5-1.5-2.5-.6.8-1.5 1.3-1.5 2.5z" />
    </>
  ),
  seal: (
    <>
      <circle cx="12" cy="12" r="7" />
      <path d="M12 8v8M9 12h6" />
    </>
  ),
  coins: (
    <>
      <ellipse cx="9" cy="8" rx="5" ry="2.5" />
      <path d="M4 8v4c0 1.4 2.2 2.5 5 2.5s5-1.1 5-2.5V8" />
      <ellipse cx="15" cy="15" rx="5" ry="2.5" />
      <path d="M10 15v3c0 1.4 2.2 2.5 5 2.5s5-1.1 5-2.5v-3" />
    </>
  ),
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  sort: <path d="M7 4v16M7 20l-3-3M7 4l3 3M17 4v16M17 4l3 3M17 20l-3-3" />,
  calendar: (
    <>
      <path d="M4 6h16v14H4z" />
      <path d="M4 10h16M8 4v4M16 4v4" />
    </>
  ),
  sparkle: (
    <>
      <path d="M12 4l1.6 4.4L18 10l-4.4 1.6L12 16l-1.6-4.4L6 10l4.4-1.6z" />
      <path d="M18 15l.7 1.8L20.5 17.5l-1.8.7L18 20l-.7-1.8L15.5 17.5l1.8-.7z" />
    </>
  ),
  drag: (
    <>
      <circle cx="9" cy="6" r="1" />
      <circle cx="9" cy="12" r="1" />
      <circle cx="9" cy="18" r="1" />
      <circle cx="15" cy="6" r="1" />
      <circle cx="15" cy="12" r="1" />
      <circle cx="15" cy="18" r="1" />
    </>
  ),
  download: (
    <>
      <path d="M12 4v11M8 11l4 4 4-4" />
      <path d="M5 20h14" />
    </>
  ),
  upload: (
    <>
      <path d="M12 20V9M8 13l4-4 4 4" />
      <path d="M5 4h14" />
    </>
  ),
  repeat: (
    <>
      <path d="M4 9a5 5 0 0 1 5-5h8l-2.5-2.5M20 15a5 5 0 0 1-5 5H7l2.5 2.5" />
    </>
  ),
};

export function Icon({ name, size = 20, className, strokeWidth = 1.6 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {PATHS[name]}
    </svg>
  );
}

export type { IconName };
