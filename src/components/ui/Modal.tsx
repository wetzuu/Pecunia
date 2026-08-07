import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Icon } from './Icon';

/** Everything the keyboard can reach, in the order it reaches it. */
const REACHABLE =
  'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  wide?: boolean;
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  wide,
}: ModalProps) {
  const sheet = useRef<HTMLDivElement>(null);

  /* A sheet laid over the book takes the keyboard with it.
     ----------------------------------------------------------------
     Escape closed the dialog before, but Tab walked straight out of
     it and on through the page underneath — which is still there,
     still focusable, and by then behind a scrim. So: focus moves in
     when it opens, is kept inside while it is open, and is handed
     back to whatever was focused before when it closes. */
  useEffect(() => {
    if (!open) return;
    const returnTo = document.activeElement as HTMLElement | null;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key !== 'Tab' || !sheet.current) return;
      const stops = [...sheet.current.querySelectorAll<HTMLElement>(REACHABLE)];
      if (stops.length === 0) return;
      const first = stops[0];
      const last = stops[stops.length - 1];
      const on = document.activeElement;
      if (e.shiftKey && (on === first || !sheet.current.contains(on))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && on === last) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', onKey);
    /* after the sheet has been laid down, not during */
    const settle = requestAnimationFrame(() => {
      const stops = sheet.current?.querySelectorAll<HTMLElement>(REACHABLE);
      stops?.[0]?.focus();
    });

    return () => {
      window.removeEventListener('keydown', onKey);
      cancelAnimationFrame(settle);
      returnTo?.focus?.();
    };
  }, [open, onClose]);

  /* Rendered onto the body: the volume itself is transformed, and a
     sheet laid on the desk must not be caught inside that frame. */
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="modal__scrim"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onMouseDown={onClose}
          role="presentation"
        >
          <motion.div
            ref={sheet}
            className={wide ? 'modal modal--wide' : 'modal'}
            /* the sheet unfolds towards the reader */
            initial={{ opacity: 0, y: -10, rotateX: -6 }}
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            exit={{ opacity: 0, y: -8, rotateX: -4 }}
            transition={{ duration: 0.3, ease: [0.2, 0.7, 0.2, 1] }}
            style={{ transformPerspective: 1400, transformOrigin: 'top center' }}
            onMouseDown={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={title}
          >
            <div className="modal__head">
              <div>
                <h2 className="modal__title">{title}</h2>
                {subtitle && <p className="modal__sub">{subtitle}</p>}
              </div>
              <button
                className="btn btn--ghost btn--icon"
                onClick={onClose}
                aria-label="Close"
              >
                <Icon name="close" size={18} />
              </button>
            </div>
            <div className="modal__body">{children}</div>
            {footer && <div className="modal__foot">{footer}</div>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
