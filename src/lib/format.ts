import { format, parseISO } from 'date-fns';

/** Format a number as currency with the guild's symbol. */
export function formatCurrency(
  amount: number,
  symbol = '₱',
  opts: { compact?: boolean; sign?: boolean } = {},
): string {
  const { compact, sign } = opts;
  const abs = Math.abs(amount);
  let body: string;
  if (compact && abs >= 1000) {
    const formatter = new Intl.NumberFormat('en-US', {
      notation: 'compact',
      maximumFractionDigits: 1,
    });
    body = formatter.format(abs);
  } else {
    body = new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(abs);
  }
  const prefix = sign ? (amount < 0 ? '−' : '+') : amount < 0 ? '−' : '';
  return `${prefix}${symbol}${body}`;
}

/** Compact plain number, e.g. 12.4k */
export function formatCompact(n: number): string {
  return new Intl.NumberFormat('en-US', {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(n);
}

export function formatDate(iso: string, pattern = 'MMM d, yyyy'): string {
  try {
    return format(parseISO(iso), pattern);
  } catch {
    return iso;
  }
}

export function formatTime(time: string): string {
  const [h, m] = time.split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
}

export function formatPercent(n: number, digits = 0): string {
  return `${n >= 0 ? '' : '−'}${Math.abs(n).toFixed(digits)}%`;
}

/** Relative-ish label for a date: Today / Yesterday / weekday / date. */
export function relativeDay(iso: string): string {
  const d = parseISO(iso);
  const today = new Date();
  const diff = Math.floor(
    (new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime() -
      new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()) /
      86_400_000,
  );
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  if (diff > 1 && diff < 7) return format(d, 'EEEE');
  return format(d, 'MMM d, yyyy');
}
