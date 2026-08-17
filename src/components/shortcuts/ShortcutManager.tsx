import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { TextInput, Select } from '@/components/ui/Field';
import { Icon, ICON } from '@/components/ui/Icon';
import { CategoryIcon, CATEGORY_ICONS } from '@/components/ui/CategoryIcon';
import { useFinanceStore } from '@/store/useFinanceStore';
import { formatCurrency } from '@/lib/format';
import type { CategoryIconId, Shortcut, TransactionType } from '@/types';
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
  icon: 'other' as CategoryIconId,
  type: 'expense' as TransactionType,
});

export function ShortcutManager({ open, onClose }: ShortcutManagerProps) {
  const shortcuts = useFinanceStore((s) => s.shortcuts);
  const categories = useFinanceStore((s) => s.categories);
  const methods = useFinanceStore((s) => s.paymentMethods);
  const symbol = useFinanceStore((s) => s.settings.currencySymbol);
  const addShortcut = useFinanceStore((s) => s.addShortcut);
  const updateShortcut = useFinanceStore((s) => s.updateShortcut);
  const deleteShortcut = useFinanceStore((s) => s.deleteShortcut);
  const reorderShortcuts = useFinanceStore((s) => s.reorderShortcuts);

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
      icon: sc.icon,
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
      icon: draft.icon,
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
      title="Quick add"
      subtitle="Transactions you record often, saved for one-click entry."
      wide
    >
      {}
      <div style={{ marginBottom: 22 }}>
        {shortcuts.length === 0 && (
          <p className="muted" style={{ fontSize: 13.5, marginBottom: 8 }}>
            None saved yet. Add one below.
          </p>
        )}
        {shortcuts.map((sc, i) => (
          <div
            key={sc.id}
            className="slip-row"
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
            <span className="slip-row__grip" aria-hidden="true">
              <Icon name="drag" size={ICON.lg} />
            </span>
            <span className="slip__mark">
              <CategoryIcon icon={sc.icon} size={18} />
            </span>
            <div className="slip-row__body">
              <div className="slip-row__label">{sc.label}</div>
              <div className="slip-row__meta">
                {formatCurrency(sc.amount, symbol)} ·{' '}
                {categories.find((c) => c.id === sc.categoryId)?.name ?? 'None'} ·{' '}
                {sc.paymentMethod}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 2 }}>
              <button
                className="btn btn--icon btn--sm"
                onClick={() => i > 0 && reorderShortcuts(i, i - 1)}
                disabled={i === 0}
                aria-label="Move up"
              >
                <Icon name="arrowUp" size={ICON.md} />
              </button>
              <button
                className="btn btn--icon btn--sm"
                onClick={() => i < shortcuts.length - 1 && reorderShortcuts(i, i + 1)}
                disabled={i === shortcuts.length - 1}
                aria-label="Move down"
              >
                <Icon name="arrowDown" size={ICON.md} />
              </button>
              <button
                className="btn btn--icon btn--sm"
                onClick={() => startEdit(sc)}
                aria-label={`Edit ${sc.label}`}
              >
                <Icon name="edit" size={ICON.md} />
              </button>
              <button
                className="btn btn--icon btn--sm"
                onClick={() => {
                  if (editingId === sc.id) resetDraft();
                  deleteShortcut(sc.id);
                }}
                aria-label={`Delete ${sc.label}`}
              >
                <Icon name="trash" size={ICON.md} />
              </button>
            </div>
          </div>
        ))}
      </div>

      <hr className="rule" style={{ margin: '4px 0 20px' }} />

      {}
      <h3 style={{ fontSize: 16, marginBottom: 14 }}>
        {editingId ? 'Edit shortcut' : 'New shortcut'}
      </h3>
      <div style={{ display: 'grid', gap: 14 }}>
        <div className="form-grid">
          <TextInput
            label="Name"
            placeholder="e.g. Morning coffee"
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
            label="Payment method"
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
          <span className="field__label">Icon</span>
          <div className="icon-picker">
            {CATEGORY_ICONS.map((id) => (
              <button
                key={id}
                type="button"
                className="icon-picker__opt"
                data-active={draft.icon === id}
                onClick={() => setDraft({ ...draft, icon: id })}
                aria-label={id}
              >
                <CategoryIcon icon={id} size={20} />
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
            <Icon name={editingId ? 'check' : 'plus'} size={ICON.sm} />
            {editingId ? 'Save changes' : 'Add shortcut'}
          </Button>
        </div>
      </div>
      <span className={cx('sr-only')} aria-live="polite" />
    </Modal>
  );
}
