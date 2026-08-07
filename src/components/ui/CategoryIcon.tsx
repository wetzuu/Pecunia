import type { CategoryIconId } from '@/types';

interface CategoryIconProps {
  /** Accepts stored values that predate the current set — see LEGACY. */
  icon: string;
  size?: number;
  className?: string;
  title?: string;
}

/** The rendered stroke, in CSS pixels. Matches Icon.tsx exactly. */
const STROKE_PX = 1.4;

/**
 * Category icons.
 *
 * These used to be heraldic crests — a goblet, a lute, an anvil, a
 * crown — carried over from an earlier design. They described nothing
 * a person spends money on, so a reader had to learn them. Each one is
 * now the plain object the category is about, drawn at the same weight
 * as the rest of the interface.
 */
const PATHS: Record<CategoryIconId, JSX.Element> = {
  food: (
    <>
      <path d="M4.5 11.5h15a7.5 7.5 0 0 1-7.5 7.5 7.5 7.5 0 0 1-7.5-7.5z" />
      <path d="M4 19.5h16" />
      <path d="M9 8.5c0-1.2-1-1.6-1-2.8S9 4 9 4M15 8.5c0-1.2-1-1.6-1-2.8S15 4 15 4" />
    </>
  ),
  transport: (
    <>
      <path d="M4.5 16.5v-4l1.9-4.2A1.6 1.6 0 0 1 7.9 7.3h8.2a1.6 1.6 0 0 1 1.5 1l1.9 4.2v4" />
      <path d="M4.5 12.5h15" />
      <path d="M4.5 16.5h15" />
      <circle cx="8" cy="16.5" r="1.4" />
      <circle cx="16" cy="16.5" r="1.4" />
    </>
  ),
  shopping: (
    <>
      <path d="M5.5 8.5h13l-1 10.2a1.5 1.5 0 0 1-1.5 1.3H8a1.5 1.5 0 0 1-1.5-1.3z" />
      <path d="M9 8.5V7a3 3 0 0 1 6 0v1.5" />
    </>
  ),
  bills: (
    <>
      <path d="M6 3.8h9.5L18.5 7v13.2l-2.5-1.4-2.5 1.4-2.5-1.4-2.5 1.4L6 18.8z" />
      <path d="M9.5 9.5h5.5M9.5 13h4" />
    </>
  ),
  subscriptions: (
    <>
      <path d="M4.75 12a7.25 7.25 0 0 1 7.25-7.25h4.25" />
      <path d="M14 2.6l2.5 2.15L14 6.9" />
      <path d="M19.25 12a7.25 7.25 0 0 1-7.25 7.25H7.75" />
      <path d="M10 21.4L7.5 19.25 10 17.1" />
    </>
  ),
  entertainment: (
    <>
      <path d="M3.8 9.2A1.4 1.4 0 0 1 5.2 7.8h13.6a1.4 1.4 0 0 1 1.4 1.4v1.4a1.6 1.6 0 0 0 0 3.2v1.4a1.4 1.4 0 0 1-1.4 1.4H5.2a1.4 1.4 0 0 1-1.4-1.4v-1.4a1.6 1.6 0 0 0 0-3.2z" />
      <path d="M12 8.6v1.6M12 13.8v1.6" />
    </>
  ),
  health: (
    <>
      <path d="M12 19.5S4.5 14.9 4.5 9.9A4.4 4.4 0 0 1 12 6.8a4.4 4.4 0 0 1 7.5 3.1c0 5-7.5 9.6-7.5 9.6z" />
    </>
  ),
  education: (
    <>
      <path d="M5 5.2a1.4 1.4 0 0 1 1.4-1.4H18v14.6H6.4A1.4 1.4 0 0 0 5 19.8z" />
      <path d="M5 19.8a1.4 1.4 0 0 0 1.4 1.4H18" />
      <path d="M8.5 8h6M8.5 11.2h4" />
    </>
  ),
  travel: (
    <>
      <path d="M10.2 4.8a1.7 1.7 0 0 1 3.4 0l.3 5.1 5.6 3.1a1.2 1.2 0 0 1 .6 1v1.4l-6.2-1.6-.3 3.6 2 1.5v1.3l-3.6-1-3.6 1v-1.3l2-1.5-.3-3.6-6.2 1.6V14a1.2 1.2 0 0 1 .6-1l5.6-3.1z" />
    </>
  ),
  savings: (
    <>
      <path d="M4.2 12.2a6 6 0 0 1 6-6h3.4a6 6 0 0 1 5.9 5.1l1.3.9v2.6l-1.7.3a6 6 0 0 1-2 2.6V20h-3v-1.6h-4V20h-3v-3.3a6 6 0 0 1-2-4.5z" />
      <path d="M10.5 6.2 9 3.6" />
      <circle cx="16.2" cy="12.2" r="0.9" fill="currentColor" stroke="none" />
    </>
  ),
  home: (
    <>
      <path d="M4 10.5 12 4l8 6.5" />
      <path d="M6 9.9v9.6h12V9.9" />
      <path d="M10 19.5v-5.2h4v5.2" />
    </>
  ),
  work: (
    <>
      <path d="M3.8 9a1.4 1.4 0 0 1 1.4-1.4h13.6A1.4 1.4 0 0 1 20.2 9v9.4a1.4 1.4 0 0 1-1.4 1.4H5.2a1.4 1.4 0 0 1-1.4-1.4z" />
      <path d="M9 7.6V6a1.6 1.6 0 0 1 1.6-1.6h2.8A1.6 1.6 0 0 1 15 6v1.6" />
      <path d="M3.8 12.8h16.4" />
    </>
  ),
  gift: (
    <>
      <path d="M4.4 10.6h15.2v3H4.4z" />
      <path d="M5.8 13.6v5.2a1.4 1.4 0 0 0 1.4 1.4h9.6a1.4 1.4 0 0 0 1.4-1.4v-5.2" />
      <path d="M12 10.6v9.6" />
      <path d="M12 10.6H8.4a2.3 2.3 0 0 1 0-4.6c2.4 0 3.6 4.6 3.6 4.6zM12 10.6h3.6a2.3 2.3 0 0 0 0-4.6c-2.4 0-3.6 4.6-3.6 4.6z" />
    </>
  ),
  pet: (
    <>
      <ellipse cx="7" cy="9.4" rx="1.9" ry="2.4" />
      <ellipse cx="12" cy="7.4" rx="1.9" ry="2.5" />
      <ellipse cx="17" cy="9.4" rx="1.9" ry="2.4" />
      <path d="M12 12.8c2.7 0 4.8 1.9 4.8 4.1 0 1.6-1.3 2.6-2.9 2.6-1 0-1.4-.4-1.9-.4s-.9.4-1.9.4c-1.6 0-2.9-1-2.9-2.6 0-2.2 2.1-4.1 4.8-4.1z" />
    </>
  ),
  other: (
    <>
      <circle cx="12" cy="12" r="8" />
      <circle cx="8.4" cy="12" r="1" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
      <circle cx="15.6" cy="12" r="1" fill="currentColor" stroke="none" />
    </>
  ),
};

/**
 * Categories saved before this set existed still hold the old crest
 * names. They are mapped to the nearest current icon rather than
 * migrated, so no stored data has to be rewritten and an export taken
 * under the old build still imports cleanly.
 */
const LEGACY: Record<string, CategoryIconId> = {
  goblet: 'food',
  wheel: 'transport',
  satchel: 'shopping',
  scroll: 'bills',
  hourglass: 'subscriptions',
  lute: 'entertainment',
  mortar: 'health',
  quill: 'education',
  ship: 'travel',
  chest: 'savings',
  candle: 'home',
  anvil: 'work',
  coins: 'other',
  shield: 'other',
  crown: 'other',
};

function resolve(icon: string): CategoryIconId {
  if (icon in PATHS) return icon as CategoryIconId;
  return LEGACY[icon] ?? 'other';
}

export function CategoryIcon({
  icon,
  size = 18,
  className,
  title,
}: CategoryIconProps) {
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
      role={title ? 'img' : 'presentation'}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      focusable="false"
    >
      {title && <title>{title}</title>}
      {PATHS[resolve(icon)]}
    </svg>
  );
}

/** Offered in the picker, in the order a person would look for them. */
export const CATEGORY_ICONS: CategoryIconId[] = [
  'food',
  'transport',
  'shopping',
  'bills',
  'home',
  'health',
  'entertainment',
  'subscriptions',
  'education',
  'travel',
  'work',
  'savings',
  'gift',
  'pet',
  'other',
];
