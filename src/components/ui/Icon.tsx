

const STROKE_PX = 1.4;

export const ICON = {

  xs: 12,

  sm: 14,

  md: 16,

  lg: 18,
} as const;

type IconName =
  | 'plus'
  | 'edit'
  | 'trash'
  | 'search'
  | 'filter'
  | 'close'
  | 'check'
  | 'arrowUp'
  | 'arrowDown'
  | 'download'
  | 'upload'
  | 'repeat'
  | 'drag';

interface IconProps {
  name: IconName;
  size?: number;
  className?: string;
}

const PATHS: Record<IconName, JSX.Element> = {
  plus: <path d="M12 5.75v12.5M5.75 12h12.5" />,

  edit: (
    <>
      <path d="M4.5 19.5h3.3L18.2 9.1a2.3 2.3 0 0 0-3.3-3.3L4.5 16.2z" />
      <path d="M13.6 7.1l3.3 3.3" />
    </>
  ),

  trash: (
    <>
      <path d="M4.75 6.75h14.5" />
      <path d="M9.75 6.75V5.4a1.4 1.4 0 0 1 1.4-1.4h1.7a1.4 1.4 0 0 1 1.4 1.4v1.35" />
      <path d="M6.9 6.75l.72 11.6a1.6 1.6 0 0 0 1.6 1.5h5.56a1.6 1.6 0 0 0 1.6-1.5l.72-11.6" />
      <path d="M10.4 10.6v5.4M13.6 10.6v5.4" />
    </>
  ),

  search: (
    <>
      <circle cx="10.6" cy="10.6" r="6.1" />
      <path d="M15.1 15.1l4.4 4.4" />
    </>
  ),


  filter: (
    <>
      <path d="M4.5 8h9M17.5 8h2" />
      <path d="M4.5 16h2M10.5 16h9" />
      <circle cx="15.5" cy="8" r="2" />
      <circle cx="8.5" cy="16" r="2" />
    </>
  ),

  close: <path d="M6.75 6.75l10.5 10.5M17.25 6.75L6.75 17.25" />,

  check: <path d="M5.25 12.5l4.6 4.6L18.75 7.4" />,

  arrowUp: <path d="M12 18.75V5.75M6.75 11l5.25-5.25L17.25 11" />,
  arrowDown: <path d="M12 5.25v13M6.75 13l5.25 5.25L17.25 13" />,

  download: (
    <>
      <path d="M12 4.25v10.5M8 11l4 4 4-4" />
      <path d="M5 19.25h14" />
    </>
  ),
  upload: (
    <>
      <path d="M12 19.25V8.75M8 12.75l4-4 4 4" />
      <path d="M5 4.25h14" />
    </>
  ),

  repeat: (
    <>
      <path d="M4.75 12a7.25 7.25 0 0 1 7.25-7.25h4.5" />
      <path d="M14 2.5l2.6 2.25L14 7" />
      <path d="M19.25 12a7.25 7.25 0 0 1-7.25 7.25H7.5" />
      <path d="M10 21.5L7.4 19.25 10 17" />
    </>
  ),

  drag: (
    <>
      <circle cx="9.5" cy="6.5" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="9.5" cy="12" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="9.5" cy="17.5" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="14.5" cy="6.5" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="14.5" cy="12" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="14.5" cy="17.5" r="1.1" fill="currentColor" stroke="none" />
    </>
  ),
};

export function Icon({ name, size = ICON.md, className }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"

      strokeWidth={(STROKE_PX * 24) / size}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {PATHS[name]}
    </svg>
  );
}

export type { IconName };
