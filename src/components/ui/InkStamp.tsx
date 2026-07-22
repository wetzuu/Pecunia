import { motion } from 'framer-motion';

interface InkStampProps {
  size?: number;
  tone?: 'clay' | 'ink' | 'moss';
}

const TONES: Record<string, string> = {
  clay: '#a6674a',
  moss: '#6f7a5a',
  ink: '#33302b',
};

/**
 * An ensō — the zen ink-brush circle — drawn in a single breath.
 * A quiet, wabi-sabi confirmation: imperfect, open, and complete in itself.
 */
export function InkStamp({ size = 104, tone = 'clay' }: InkStampProps) {
  const stroke = TONES[tone];
  // A near-closed circle with a deliberate opening — the ensō's gap.
  const d =
    'M74 30 C86 40 90 58 84 74 C78 90 60 96 44 92 C26 88 16 72 18 55 C20 38 34 24 52 22 C60 21 68 23 74 27';

  return (
    <div style={{ display: 'grid', placeItems: 'center' }} aria-hidden="true">
      <motion.svg
        width={size}
        height={size}
        viewBox="0 0 104 104"
        fill="none"
        initial={{ rotate: -12 }}
        animate={{ rotate: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        style={{ filter: 'drop-shadow(0 2px 5px rgba(51,48,43,0.14))' }}
      >
        {/* faint ink wash behind the stroke */}
        <motion.path
          d={d}
          stroke={stroke}
          strokeOpacity={0.14}
          strokeWidth={13}
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.62, ease: 'easeInOut' }}
        />
        {/* the brush stroke, tapering via width + dash draw */}
        <motion.path
          d={d}
          stroke={stroke}
          strokeWidth={7}
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0.4 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.62, ease: 'easeInOut' }}
        />
      </motion.svg>
    </div>
  );
}
