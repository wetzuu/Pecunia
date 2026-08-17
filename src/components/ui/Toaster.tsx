import { AnimatePresence, motion } from 'framer-motion';
import { useToastStore } from '@/store/useToastStore';
import { Icon } from './Icon';
import { cx } from '@/lib/utils';

export function Toaster() {
  const toasts = useToastStore((s) => s.toasts);
  return (
    <div className="toast-wrap" role="status" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            className={cx(
              'toast',
              t.tone === 'income' && 'toast--income',
              t.tone === 'danger' && 'toast--danger',
            )}
            initial={{ opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            <Icon
              name={t.tone === 'danger' ? 'trash' : 'check'}
              size={18}
              className="toast__seal"
            />
            <span>{t.message}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
