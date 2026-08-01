import { motion } from 'framer-motion';

interface InkStampProps {
  size?: number;
  tone?: 'clay' | 'ink' | 'moss';
  label?: string;
}

const TONES: Record<string, string> = {
  clay: '#7d3b3b',
  moss: '#2f5241',
  ink: '#23201c',
};

/**
 * A rubber stamp pressed onto the page to confirm an entry. It lands
 * slightly off-square and a touch heavy, then settles — the way a real
 * stamp does when you lift your hand off it.
 */
export function InkStamp({ size = 132, tone = 'clay', label = 'Recorded' }: InkStampProps) {
  const colour = TONES[tone];

  return (
    <motion.div
      aria-hidden="true"
      initial={{ scale: 1.5, opacity: 0, rotate: -9 }}
      animate={{ scale: 1, opacity: 0.88, rotate: -3.5 }}
      transition={{ type: 'spring', stiffness: 520, damping: 26, mass: 0.7 }}
      style={{
        width: size,
        display: 'grid',
        placeItems: 'center',
        gap: 6,
        padding: '14px 10px',
        color: colour,
        border: `2px solid ${colour}`,
        borderRadius: 3,
        fontFamily: "'Inter', sans-serif",
        fontSize: 11,
        fontWeight: 600,
        letterSpacing: '0.24em',
        textTransform: 'uppercase',
      }}
    >
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M5 12.5 L9.5 17 L19 7"
          stroke={colour}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {label}
    </motion.div>
  );
}
