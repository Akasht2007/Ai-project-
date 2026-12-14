import { useEffect, useState } from 'react';
import {
  ALL_CATEGORIES,
  CATEGORY_CONFIG,
  formatCurrency,
  formatDateGroupLabel,
  PAYMENT_METHODS,
} from '../data/spendlyData';
import type {
  AppView,
  Expense,
  ExpenseCategory,
  PaymentMethod,
} from '../types/expense';
import { MaterialIcon } from './MaterialIcon';

interface AddExpenseViewProps {
  editingExpense: Expense | null;
  onAddExpense: (expense: Expense) => void;
  onUpdateExpense: (expense: Expense) => void;
  onDeleteExpense: (id: string) => void;
  onCancel: () => void;
  onNavigate: (view: AppView) => void;
}

export function AddExpenseView({
  editingExpense,
  onAddExpense,
  onUpdateExpense,
  onDeleteExpense,
  onCancel,
  onNavigate,
}: AddExpenseViewProps) {
  const isEditing = editingExpense !== null;

  const [amountInput, setAmountInput] = useState<string>(
    editingExpense ? editingExpense.amount.toFixed(2) : '24.50',
  );
  const [category, setCategory] = useState<ExpenseCategory>(
    editingExpense ? editingExpense.category : 'Dining',
  );
  const [date, setDate] = useState<string>(
    editingExpense ? editingExpense.date : '2026-12-14',
  );
  const [note, setNote] = useState<string>(
    editingExpense ? editingExpense.merchant : 'Lunch at Sweetgreen',
  );
  const [method, setMethod] = useState<PaymentMethod>(
    editingExpense ? editingExpense.method : 'Apple Pay',
  );
  const [savedBanner, setSavedBanner] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (editingExpense) {
      setAmountInput(editingExpense.amount.toFixed(2));
      setCategory(editingExpense.category);
      setDate(editingExpense.date);
      setNote(editingExpense.merchant);
      setMethod(editingExpense.method);
      setSavedBanner(null);
      setErrorMessage(null);
    } else {
      setAmountInput('24.50');
      setCategory('Dining');
      setDate('2026-12-14');
      setNote('Lunch at Sweetgreen');
      setMethod('Apple Pay');
      setErrorMessage(null);
    }
  }, [editingExpense]);

  const handlePresetAdd = (addValue: number) => {
    const current = parseFloat(amountInput || '0');
    const next = (Number.isNaN(current) ? 0 : current) + addValue;
    setAmountInput(next.toFixed(2));
    setErrorMessage(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(amountInput);
    if (Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      setErrorMessage('Enter an amount greater than $0.00.');
      return;
    }
    if (!date) {
      setErrorMessage('Select a valid date for this expense.');
      return;
    }

    const cleanNote = note.trim() || `${category} expense`;
    const meta = CATEGORY_CONFIG[category];
    const roundedAmount = Math.round(parsedAmount * 100) / 100;

    if (isEditing && editingExpense) {
      onUpdateExpense({
        ...editingExpense,
        date,
        dateGroup: formatDateGroupLabel(date),
        merchant: cleanNote,
        category,
        method,
        amount: roundedAmount,
        icon: meta.icon,
        tone: meta.tone,
      });
      return;
    }

    const newExpense: Expense = {
      id: `tx-${Date.now()}`,
      date,
      dateGroup: formatDateGroupLabel(date),
      merchant: cleanNote,
      category,
      method,
      amount: roundedAmount,
      icon: meta.icon,
      tone: meta.tone,
    };

    onAddExpense(newExpense);
    setErrorMessage(null);
    setSavedBanner(`Added ${formatCurrency(newExpense.amount)} (${cleanNote}).`);
    setAmountInput('');
    setNote('');
  };

  return (
    <div className="flex flex-col gap-5 w-full">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            aria-label="Go back"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-container-lowest border border-outline-variant text-on-surface transition-colors duration-150 hover:bg-surface-container-low"
          >
            <MaterialIcon name="arrow_back" className="text-[20px]" />
          </button>
          <h1 className="text-headline-lg text-on-surface">
            {isEditing ? 'Edit expense' : 'Add expense'}
          </h1>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="text-label-lg text-on-surface-variant hover:text-on-surface px-2 py-1"
        >
          Cancel
        </button>
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        {/* Amount Card */}
        <section
          aria-label="Expense amount"
          className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-5 flex flex-col items-center gap-3"
        >
          <label
            htmlFor="amount-input"
            className="text-label-sm text-on-surface-variant"
          >
            Amount
          </label>
          <div className="flex items-baseline justify-center gap-1 w-full">
            <span className="text-headline-lg text-on-surface-variant">$</span>
            <input
              id="amount-input"
              type="number"
              step="0.01"
              min="0.01"
              required
              placeholder="0.00"
              inputMode="decimal"
              value={amountInput}
              onChange={(e) => {
                setAmountInput(e.target.value);
                setErrorMessage(null);
              }}
              className="w-full max-w-[180px] text-center bg-transparent border-0 border-b-2 border-outline-variant focus:border-primary focus:ring-0 focus:outline-none text-display-lg-mobile text-on-surface tabular-nums p-1"
            />
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            {[10, 25, 50].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => handlePresetAdd(preset)}
                className="px-3.5 py-1.5 min-h-[36px] rounded-full bg-surface-container-low border border-outline-variant text-on-surface-variant text-label-sm hover:bg-primary-soft hover:text-on-primary-soft transition-colors duration-150"
              >
                +${preset}
              </button>
            ))}
          </div>
          {errorMessage && (
            <p className="text-body-sm text-error" role="alert">
              {errorMessage}
            </p>
          )}
        </section>

        {/* Category Selector Grid */}
        <section aria-label="Category" className="flex flex-col gap-3">
          <span className="text-label-sm text-on-surface-variant">
            Category
          </span>
          <div className="grid grid-cols-2 gap-2.5">
            {ALL_CATEGORIES.map((cat) => {
              const active = category === cat;
              const meta = CATEGORY_CONFIG[cat];
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCategory(cat)}
                  className={`px-3.5 py-3 min-h-[48px] rounded-xl border flex items-center gap-2.5 transition-colors duration-150 min-w-0 ${
                    active
                      ? 'bg-primary border-primary text-on-primary'
                      : 'bg-surface-container-lowest border-outline-variant text-on-surface hover:bg-surface-container-low'
                  }`}
                >
                  <MaterialIcon
                    name={meta.icon}
                    className={`text-[20px] shrink-0 ${
                      active ? 'text-on-primary' : 'text-primary'
                    }`}
                  />
                  <span className="text-label-lg truncate">{cat}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Details Card */}
        <section
          aria-label="Details"
          className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-4 sm:p-5 flex flex-col gap-4"
        >
          <label className="w-full flex flex-col gap-1.5">
            <span className="text-label-sm text-on-surface-variant">Date</span>
            <div className="relative flex items-center">
              <MaterialIcon
                name="calendar_today"
                className="text-[20px] text-on-surface-variant absolute left-3.5 pointer-events-none"
              />
              <input
                type="date"
                required
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  setErrorMessage(null);
                }}
                className="w-full rounded-xl bg-surface-container-low border border-outline-variant pl-11 pr-4 py-3 text-body-md text-on-surface focus:bg-surface-container-lowest focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>
          </label>

          <label className="w-full flex flex-col gap-1.5">
            <span className="text-label-sm text-on-surface-variant">
              Merchant / Note
            </span>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="What was this for?"
              className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-4 py-3 text-body-md text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </label>
        </section>

        {/* Payment Method Selector */}
        <section aria-label="Payment method" className="flex flex-col gap-3">
          <span className="text-label-sm text-on-surface-variant">
            Payment method
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {PAYMENT_METHODS.map((pm) => {
              const active = method === pm.label;
              return (
                <button
                  key={pm.label}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setMethod(pm.label)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-full text-label-sm transition-colors duration-150 whitespace-nowrap ${
                    active
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container-lowest border border-outline-variant text-on-surface hover:bg-surface-container-low'
                  }`}
                >
                  <MaterialIcon
                    name={pm.icon}
                    className={`text-[16px] ${
                      active ? 'text-on-primary' : 'text-primary'
                    }`}
                  />
                  <span>{pm.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Confirmation Banner */}
        {savedBanner && (
          <div
            role="status"
            className="rounded-xl bg-success-container text-on-success-container px-4 py-3 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2 min-w-0">
              <MaterialIcon
                name="check_circle"
                className="text-[20px] shrink-0"
              />
              <span className="text-body-md truncate">{savedBanner}</span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('expenses')}
              className="text-label-sm underline shrink-0 whitespace-nowrap"
            >
              View
            </button>
          </div>
        )}

        {/* Primary CTA & Optional Delete in Edit Mode */}
        <div className="flex flex-col gap-2.5">
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 min-h-[52px] rounded-full bg-primary text-on-primary text-label-lg transition-colors duration-150 hover:bg-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 active:scale-[0.99]"
          >
            <span>{isEditing ? 'Update expense' : 'Save expense'}</span>
          </button>

          {isEditing && editingExpense && (
            <button
              type="button"
              onClick={() => onDeleteExpense(editingExpense.id)}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[48px] rounded-full bg-error-container text-on-error-container text-label-lg transition-colors duration-150 hover:opacity-90"
            >
              <MaterialIcon name="delete" className="text-[18px]" />
              <span>Delete expense</span>
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
