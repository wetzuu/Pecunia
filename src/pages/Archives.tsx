import { useRef, useState } from 'react';
import { Sheet, Section, WithAside, Stack } from '@/components/desk/Sheet';
import { Button } from '@/components/ui/Button';
import { Icon, ICON } from '@/components/ui/Icon';
import { TextInput } from '@/components/ui/Field';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { useStore } from '@/store/useStore';
import { useToast } from '@/store/useToast';

const CURRENCIES = [
  { symbol: '₱', code: 'PHP' },
  { symbol: '$', code: 'USD' },
  { symbol: '€', code: 'EUR' },
  { symbol: '£', code: 'GBP' },
  { symbol: '¥', code: 'JPY' },
  { symbol: '₹', code: 'INR' },
];

/**
 * Settings, set out as paperwork: a row per item, what it does
 * written beside it, and one action at the right.
 */
export function Archives() {
  const settings = useStore((s) => s.settings);
  const methods = useStore((s) => s.paymentMethods);
  const updateSettings = useStore((s) => s.updateSettings);
  const addPaymentMethod = useStore((s) => s.addPaymentMethod);
  const deletePaymentMethod = useStore((s) => s.deletePaymentMethod);
  const clearTransactions = useStore((s) => s.clearTransactions);
  const resetAll = useStore((s) => s.resetAll);
  const importState = useStore((s) => s.importState);
  const notify = useToast((s) => s.notify);

  const [newMethod, setNewMethod] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  function exportData() {
    const state = useStore.getState();
    const payload = {
      transactions: state.transactions,
      categories: state.categories,
      shortcuts: state.shortcuts,
      budgets: state.budgets,
      paymentMethods: state.paymentMethods,
      settings: state.settings,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pecunia-ledger-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Data exported.', 'gold');
  }

  function locateExport() {
    notify('Exports are saved to your browser’s Downloads folder.', 'gold');
  }

  function importData(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result));
        importState({
          transactions: data.transactions ?? [],
          categories: data.categories ?? undefined,
          shortcuts: data.shortcuts ?? undefined,
          budgets: data.budgets ?? undefined,
          paymentMethods: data.paymentMethods ?? undefined,
          settings: data.settings ?? undefined,
        });
        notify('Data imported.', 'gold');
      } catch {
        notify('That file could not be read.', 'danger');
      }
    };
    reader.readAsText(file);
  }

  return (
    <Sheet note="Profile, currency, payment methods, and your data.">
      <Stack>
        <WithAside
          aside={
            <>
              <Section title="Profile">
                <div style={{ display: 'grid', gap: 18 }}>
                  <TextInput
                    label="Your name"
                    value={settings.stewardName}
                    onChange={(e) => updateSettings({ stewardName: e.target.value })}
                  />
                  <TextInput
                    label="Ledger name"
                    value={settings.tagName}
                    onChange={(e) => updateSettings({ tagName: e.target.value })}
                  />
                </div>
              </Section>

              <Section title="Currency" note="Used for every amount shown.">
                <div style={{ display: 'grid', gap: 20 }}>
                  <div className="chips">
                    {CURRENCIES.map((c) => (
                      <button
                        key={c.code}
                        className="tag-chip"
                        data-active={settings.currencyCode === c.code}
                        onClick={() =>
                          updateSettings({
                            currencySymbol: c.symbol,
                            currencyCode: c.code,
                          })
                        }
                      >
                        <span style={{ fontSize: 14 }}>{c.symbol}</span> {c.code}
                      </button>
                    ))}
                  </div>
                  <div className="form-grid">
                    <TextInput
                      label="Monthly income target"
                      prefix={settings.currencySymbol}
                      inputMode="decimal"
                      value={String(settings.monthlyIncomeTarget)}
                      onChange={(e) =>
                        updateSettings({
                          monthlyIncomeTarget:
                            parseFloat(e.target.value.replace(/[^0-9.]/g, '')) || 0,
                        })
                      }
                    />
                    <TextInput
                      label="Savings rate target"
                      prefix="%"
                      inputMode="decimal"
                      value={String(settings.savingsRateTarget)}
                      onChange={(e) =>
                        updateSettings({
                          savingsRateTarget:
                            parseFloat(e.target.value.replace(/[^0-9.]/g, '')) || 0,
                        })
                      }
                    />
                  </div>
                </div>
              </Section>
            </>
          }
        >
          <Section
            title="Means of payment"
            note="Accounts and cards used for transactions."
          >
            <div className="chips" style={{ marginBottom: 18 }}>
              {methods.map((m) => (
                <span className="chip" key={m}>
                  {m}
                  <button
                    onClick={() => deletePaymentMethod(m)}
                    aria-label={`Remove ${m}`}
                    disabled={methods.length <= 1}
                  >
                    <Icon name="close" size={ICON.sm} />
                  </button>
                </span>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 10, maxWidth: 420 }}>
              <input
                className="input"
                placeholder="Add a payment method"
                aria-label="New payment method"
                value={newMethod}
                onChange={(e) => setNewMethod(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && newMethod.trim()) {
                    addPaymentMethod(newMethod.trim());
                    setNewMethod('');
                  }
                }}
              />
              <Button
                onClick={() => {
                  if (newMethod.trim()) {
                    addPaymentMethod(newMethod.trim());
                    setNewMethod('');
                  }
                }}
                disabled={!newMethod.trim()}
              >
                <Icon name="plus" size={ICON.sm} /> Add
              </Button>
            </div>
          </Section>

          <Section
            title="Data"
            note="Export, import, or reset everything stored in this browser."
          >
            <div className="admin-row">
              <div className="admin-row__text">
                <h4>Export data</h4>
                <p>Download everything as a JSON file you can keep or restore later.</p>
              </div>
              <Button onClick={exportData}>
                <Icon name="download" size={ICON.sm} /> Export
              </Button>
            </div>

            <div className="admin-row">
              <div className="admin-row__text">
                <h4>Find your export</h4>
                <p>Exports are saved to your browser’s Downloads folder.</p>
              </div>
              <Button onClick={locateExport}>
                <Icon name="search" size={ICON.sm} /> Show location
              </Button>
            </div>

            <div className="admin-row">
              <div className="admin-row__text">
                <h4>Import data</h4>
                <p>Load a saved file. This replaces everything currently stored.</p>
              </div>
              <Button onClick={() => fileRef.current?.click()}>
                <Icon name="upload" size={ICON.sm} /> Import
              </Button>
              <input
                ref={fileRef}
                type="file"
                accept="application/json"
                hidden
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) importData(f);
                  e.target.value = '';
                }}
              />
            </div>

            <div className="admin-row">
              <div className="admin-row__text">
                <h4>Clear transactions</h4>
                <p>
                  Delete every transaction. Categories, budgets and settings
                  are kept.
                </p>
              </div>
              <Button variant="danger" onClick={() => setConfirmClear(true)}>
                <Icon name="trash" size={ICON.sm} /> Clear transactions
              </Button>
            </div>

            <div className="admin-row">
              <div className="admin-row__text">
                <h4>Reset everything</h4>
                <p>Delete all data and restore the default settings.</p>
              </div>
              <Button variant="danger" onClick={() => setConfirmReset(true)}>
                <Icon name="repeat" size={ICON.sm} /> Reset everything
              </Button>
            </div>
          </Section>
        </WithAside>

        <p className="colophon">
          All data is stored locally in this browser. Nothing is sent anywhere.
        </p>
      </Stack>

      <ConfirmDialog
        open={confirmClear}
        title="Clear all transactions?"
        message="Every transaction will be deleted. Your categories, budgets and settings are kept. This cannot be undone."
        confirmLabel="Clear transactions"
        cancelLabel="Cancel"
        danger
        onConfirm={() => {
          clearTransactions();
          notify('All transactions deleted.', 'danger');
        }}
        onClose={() => setConfirmClear(false)}
      />
      <ConfirmDialog
        open={confirmReset}
        title="Reset everything?"
        message="All transactions, budgets, categories and settings will be deleted and restored to their defaults. This cannot be undone."
        confirmLabel="Reset everything"
        cancelLabel="Cancel"
        danger
        onConfirm={() => {
          resetAll();
          notify('Everything reset.', 'gold');
        }}
        onClose={() => setConfirmReset(false)}
      />
    </Sheet>
  );
}
