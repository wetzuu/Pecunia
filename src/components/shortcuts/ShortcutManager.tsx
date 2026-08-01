import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { TextInput, Select } from '@/components/ui/Field';
import { Icon } from '@/components/ui/Icon';
import { CrestIcon, ALL_CRESTS } from '@/components/ui/CrestIcon';
import { useStore } from '@/store/useStore';
import { formatCurrency } from '@/lib/format';
import type { CrestId, Shortcut, TransactionType } from '@/types';
import { cx } from '@/lib/utils';

interface ShortcutManagerProps {
  open: boolean;
  onClose: () => void;
}

const emptyDraft = (categoryId: string, method: string) => ({
  label: '',
  amount: '',
  categoryId,
  paymentMethod: method,
  crest: 'coins' as CrestId,
  type: 'expense' as TransactionType,
});

export function ShortcutManager({ open, onClose }: ShortcutManagerProps) {
  const shortcuts = useStore((s) => s.shortcuts);
  const categories = useStore((s) => s.categories);
  const methods = useStore((s) => s.paymentMethods);
  const symbol = useStore((s) => s.settings.currencySymbol);
  const addShortcut = useStore((s) => s.addShortcut);
  const updateShortcut = useStore((s) => s.updateShortcut);
  const deleteShortcut = useStore((s) => s.deleteShortcut);
  const reorderShortcuts = useStore((s) => s.reorderShortcuts);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState(() =>
    emptyDraft(categories[0]?.id ?? '', methods[0] ?? 'Cash'),
  );
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  function startEdit(sc: Shortcut) {
    setEditingId(sc.id);
    setDraft({
      label: sc.label,
      amount: String(sc.amount),
      categoryId: sc.categoryId,
      paymentMethod: sc.paymentMethod,
      crest: sc.crest,
      type: sc.type,
    });
  }

  function resetDraft() {
    setEditingId(null);
    setDraft(emptyDraft(categories[0]?.id ?? '', methods[0] ?? 'Cash'));
  }

  function save() {
    const amount = parseFloat(draft.amount);
    if (!draft.label.trim() || !Number.isFinite(amount) || amount <= 0) return;
    const payload = {
      label: draft.label.trim(),
      amount: Math.round(amount * 100) / 100,
      categoryId: draft.categoryId,
      paymentMethod: draft.paymentMethod,
      crest: draft.crest,
      type: draft.type,
    };
    if (editingId) updateShortcut(editingId, payload);
    else addShortcut(payload);
    resetDraft();
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Standing entries"
      subtitle="Sums you set down again and again, kept ready to hand."
      wide
    >
      {/* Existing shortcuts, reorderable */}
      <div style={{ marginBottom: 22 }}>
        {shortcuts.length === 0 && (
          <p className="muted" style={{ fontSize: 13.5, marginBottom: 8 }}>
            None kept yet. Draw up the first below.
          </p>
        )}
        {shortcuts.map((sc, i) => (
          <div
            key={sc.id}
            className="shortcut-manage"
            draggable
            data-dragging={dragIndex === i}
            onDragStart={() => setDragIndex(i)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => {
              if (dragIndex !== null && dragIndex !== i) reorderShortcuts(dragIndex, i);
              setDragIndex(null);
            }}
            onDragEnd={() => setDragIndex(null)}
          >
            <span className="shortcut-manage__grip" aria-hidden="true">
              <Icon name="drag" size={18} />
            </span>
            <span className="shortcut__crest">
              <CrestIcon crest={sc.crest} size={17} />
            </span>
            <div className="shortcut-manage__body">
              <div className="shortcut-manage__label">{sc.label}</div>
              <div className="shortcut-manage__meta">
                {formatCurrency(sc.amount, symbol)} ·{' '}
                {categories.find((c) => c.id === sc.categoryId)?.name ?? 'None'} ·{' '}
                {sc.paymentMethod}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 2 }}>
              <button
                className="btn btn--ghost btn--icon btn--sm"
                onClick={() => i > 0 && reorderShortcuts(i, i - 1)}
                disabled={i === 0}
                aria-label="Move up"
              >
                <Icon name="arrowUp" size={15} />
              </button>
              <button
                className="btn btn--ghost btn--icon btn--sm"
                onClick={() => i < shortcuts.length - 1 && reorderShortcuts(i, i + 1)}
                disabled={i === shortcuts.length - 1}
                aria-label="Move down"
              >
                <Icon name="arrowDown" size={15} />
              </button>
              <button
                className="btn btn--ghost btn--icon btn--sm"
                onClick={() => startEdit(sc)}
                aria-label={`Edit ${sc.label}`}
              >
                <Icon name="edit" size={15} />
              </button>
              <button
                className="btn btn--ghost btn--icon btn--sm"
                onClick={() => {
                  if (editingId === sc.id) resetDraft();
                  deleteShortcut(sc.id);
                }}
                aria-label={`Delete ${sc.label}`}
              >
                <Icon name="trash" size={15} />
              </button>
            </div>
          </div>
        ))}
      </div>

      <hr className="rule" style={{ margin: '4px 0 20px' }} />

      {/* Draft editor */}
      <h3 style={{ fontSize: 16, marginBottom: 14 }}>
        {editingId ? 'Revise this entry' : 'Draw up an entry'}
      </h3>
      <div style={{ display: 'grid', gap: 14 }}>
        <div className="form-grid">
          <TextInput
            label="Name"
            placeholder="e.g. Jeepney fare"
            value={draft.label}
            onChange={(e) => setDraft({ ...draft, label: e.target.value })}
          />
          <TextInput
            label="Amount"
            prefix={symbol}
            inputMode="decimal"
            placeholder="0"
            value={draft.amount}
            onChange={(e) =>
              setDraft({ ...draft, amount: e.target.value.replace(/[^0-9.]/g, '') })
            }
          />
        </div>
        <div className="form-grid">
          <Select
            label="Category"
            value={draft.categoryId}
            onChange={(e) => setDraft({ ...draft, categoryId: e.target.value })}
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
          <Select
            label="Payment Method"
            value={draft.paymentMethod}
            onChange={(e) => setDraft({ ...draft, paymentMethod: e.target.value })}
          >
            {methods.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </Select>
        </div>

        <div className="field">
          <span className="field__label">Mark</span>
          <div className="crest-picker">
            {ALL_CRESTS.map((crest) => (
              <button
                key={crest}
                type="button"
                className="crest-picker__opt"
                data-active={draft.crest === crest}
                onClick={() => setDraft({ ...draft, crest })}
                aria-label={crest}
              >
                <CrestIcon crest={crest} size={20} />
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          {editingId && (
            <Button variant="ghost" onClick={resetDraft}>
              Cancel
            </Button>
          )}
          <Button
            variant="primary"
            onClick={save}
            disabled={!draft.label.trim() || !draft.amount}
          >
            <Icon name={editingId ? 'check' : 'plus'} size={16} />
            {editingId ? 'Save it' : 'Keep it'}
          </Button>
        </div>
      </div>
      <span className={cx('sr-only')} aria-live="polite" />
    </Modal>
  );
}
