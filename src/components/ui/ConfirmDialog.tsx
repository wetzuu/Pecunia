import { Modal } from './Modal';
import { Button } from './Button';
import { Icon, ICON } from './Icon';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Withdraw',
  danger,
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            {cancelLabel}
          </Button>
          <Button
            variant={danger ? 'danger' : 'primary'}
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            {danger && <Icon name="trash" size={ICON.md} />}
            {confirmLabel}
          </Button>
        </>
      }
    >
      <p style={{ color: 'var(--ink-soft)', fontSize: 15, lineHeight: 1.6 }}>
        {message}
      </p>
    </Modal>
  );
}
