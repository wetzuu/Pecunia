import type { CrestId } from '@/types';

interface CrestIconProps {
  crest: CrestId;
  size?: number;
  className?: string;
  title?: string;
}

/**
 * Line-engraved medieval crests. Each is drawn on a 24x24 grid with
 * `currentColor` strokes so they inherit the surrounding gold/brass tone.
 */
const PATHS: Record<CrestId, JSX.Element> = {
  goblet: (
    <>
      <path d="M7 4h10l-1 6a4 4 0 0 1-8 0z" />
      <path d="M12 14v4" />
      <path d="M8 20h8" />
    </>
  ),
  wheel: (
    <>
      <circle cx="12" cy="12" r="7.5" />
      <circle cx="12" cy="12" r="2" />
      <path d="M12 4.5v3M12 16.5v3M4.5 12h3M16.5 12h3M6.7 6.7l2.1 2.1M15.2 15.2l2.1 2.1M17.3 6.7l-2.1 2.1M8.8 15.2l-2.1 2.1" />
    </>
  ),
  satchel: (
    <>
      <path d="M6 9h12l-1 10H7z" />
      <path d="M9 9a3 3 0 0 1 6 0" />
      <path d="M6 9l1.5-2.5h9L18 9" />
    </>
  ),
  scroll: (
    <>
      <path d="M7 5h10v11a3 3 0 0 1-3 3H8" />
      <path d="M8 19a3 3 0 0 1-3-3h9" />
      <path d="M9.5 9h5M9.5 12h5" />
    </>
  ),
  hourglass: (
    <>
      <path d="M7 4h10M7 20h10" />
      <path d="M7 4c0 4 5 5 5 8s-5 4-5 8" />
      <path d="M17 4c0 4-5 5-5 8s5 4 5 8" />
    </>
  ),
  lute: (
    <>
      <circle cx="10" cy="15" r="5" />
      <path d="M13.5 11.5l5-6" />
      <path d="M17 4.5l2.5 2.5-1.5 1.5" />
      <circle cx="10" cy="15" r="1.4" />
    </>
  ),
  mortar: (
    <>
      <path d="M5 11h14" />
      <path d="M6 11a6 6 0 0 0 12 0" />
      <path d="M12 17v2M9 20h6" />
      <path d="M14 4l3 5" />
    </>
  ),
  quill: (
    <>
      <path d="M4 20c6-1 10-5 15-16-6 1-12 4-14 11z" />
      <path d="M8 16c2-3 4-5 7-7" />
      <path d="M4 20l3-1" />
    </>
  ),
  ship: (
    <>
      <path d="M4 15h16l-2 4H6z" />
      <path d="M12 3v10" />
      <path d="M12 4c3 1 4 3 4 6h-4z" />
      <path d="M12 6c-2 1-3 2-3 4h3" />
    </>
  ),
  chest: (
    <>
      <path d="M4 10h16v9H4z" />
      <path d="M4 10a8 8 0 0 1 16 0" />
      <path d="M4 13h16" />
      <path d="M12 12v3" />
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
  shield: (
    <>
      <path d="M12 3l7 2.5v6c0 5-3.5 8-7 9.5-3.5-1.5-7-4.5-7-9.5v-6z" />
      <path d="M12 7v9" />
      <path d="M7.5 9.5h9" />
    </>
  ),
  crown: (
    <>
      <path d="M4 8l3 4 5-6 5 6 3-4v9H4z" />
      <path d="M4 20h16" />
      <circle cx="4" cy="8" r="1" />
      <circle cx="20" cy="8" r="1" />
    </>
  ),
  anvil: (
    <>
      <path d="M4 8h11a4 4 0 0 1-4 4H9l-1 3" />
      <path d="M6 18h8l-1-3H7z" />
      <path d="M15 8h4v2h-3" />
    </>
  ),
  candle: (
    <>
      <path d="M10 9h4v10h-4z" />
      <path d="M8 19h8" />
      <path d="M12 9V6" />
      <path d="M12 6c1.5-1 1.5-2.5 0-4-1.5 1.5-1.5 3 0 4z" />
    </>
  ),
};

export function CrestIcon({
  crest,
  size = 22,
  className,
  title,
}: CrestIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      role={title ? 'img' : 'presentation'}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      {title && <title>{title}</title>}
      {PATHS[crest] ?? PATHS.shield}
    </svg>
  );
}

export const ALL_CRESTS: CrestId[] = [
  'goblet', 'wheel', 'satchel', 'scroll', 'hourglass', 'lute', 'mortar',
  'quill', 'ship', 'chest', 'coins', 'shield', 'crown', 'anvil', 'candle',
];
