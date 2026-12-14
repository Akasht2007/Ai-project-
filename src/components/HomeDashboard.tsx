import { useMemo, useState } from 'react';
import {
  formatCurrency,
  getToneClasses,
  HISTORICAL_MONTHS,
  INITIAL_TOTAL_BY_DATE,
} from '../data/spendlyData';
import type { AppView, ChartPeriod, Expense } from '../types/expense';
import { MaterialIcon } from './MaterialIcon';

interface HomeDashboardProps {
  budget: number;
  startingBalance: number;
  monthlyIncome: number;
  transactions: Expense[];
  onNavigate: (view: AppView) => void;
  onEditExpense: (expense: Expense) => void;
  onUpdateBudget: (nextBudget: number) => void;
}

const BASE_WEEK_ITEMS = [
  { date: '2026-12-09', label: 'Mon', full: 'Monday, Dec 9', base: 42.1 },
  { date: '2026-12-10', label: 'Tue', full: 'Tuesday, Dec 10', base: 28.5 },
  { date: '2026-12-11', label: 'Wed', full: 'Wednesday, Dec 11', base: 89.4 },
  { date: '2026-12-12', label: 'Thu', full: 'Thursday, Dec 12', base: 51.25 },
  { date: '2026-12-13', label: 'Fri', full: 'Friday, Dec 13', base: 87.2 },
  { date: '2026-12-14', label: 'Sat', full: 'Saturday, Dec 14', base: 0 },
  { date: '2026-12-15', label: 'Sun', full: 'Sunday, Dec 15', base: 0 },
];

export function HomeDashboard({
  budget,
  startingBalance,
  monthlyIncome,
  transactions,
  onNavigate,
  onEditExpense,
  onUpdateBudget,
}: HomeDashboardProps) {
  const [period, setPeriod] = useState<ChartPeriod>('week');
  const [selectedBarIndex, setSelectedBarIndex] = useState<number>(5);
  const [isEditingBudget, setIsEditingBudget] = useState<boolean>(false);
  const [budgetDraft, setBudgetDraft] = useState<string>(budget.toFixed(2));
  const [budgetError, setBudgetError] = useState<string | null>(null);

  const totals = useMemo(() => {
    const spent = transactions.reduce((sum, t) => sum + t.amount, 0);
    const remaining = Math.max(0, budget - spent);
    const overAmount = Math.max(0, spent - budget);
    const balance = startingBalance - spent;
    const pct =
      budget > 0 ? Math.min(100, Math.round((spent / budget) * 100)) : 100;
    const rawPct = budget > 0 ? Math.round((spent / budget) * 100) : 100;
    const overBudget = spent > budget;
    return {
      spent,
      remaining,
      overAmount,
      balance,
      pct,
      rawPct,
      overBudget,
    };
  }, [transactions, budget, startingBalance]);

  const chartItems = useMemo(() => {
    const currentByDate: Record<string, number> = {};
    transactions.forEach((t) => {
      currentByDate[t.date] = (currentByDate[t.date] || 0) + t.amount;
    });

    if (period === 'week') {
      const items = BASE_WEEK_ITEMS.map((day) => {
        if (day.date === '2026-12-14') {
          return {
            label: day.label,
            full: day.full,
            amount: currentByDate[day.date] || 0,
          };
        }
        const initialSum = INITIAL_TOTAL_BY_DATE[day.date] || 0;
        const currentSum = currentByDate[day.date] || 0;
        const delta = currentSum - initialSum;
        return {
          label: day.label,
          full: day.full,
          amount: Math.max(0, day.base + delta),
        };
      });
      const weekTotal = items.reduce((s, item) => s + item.amount, 0);
      return {
        subtitle: `Dec 8 – Dec 14 · ${formatCurrency(weekTotal)} total`,
        items,
      };
    }

    const sixMonthTotal =
      HISTORICAL_MONTHS.reduce((s, m) => s + m.amount, 0) + totals.spent;
    const sixMonthAvg = sixMonthTotal / 6;
    const items = [
      ...HISTORICAL_MONTHS.map((m) => ({
        label: m.short,
        full: m.full,
        amount: m.amount,
      })),
      { label: 'Dec', full: 'December 2026', amount: totals.spent },
      { label: 'Avg', full: '6-Month Avg', amount: sixMonthAvg },
    ];
    return {
      subtitle: `Jul – Dec 2026 · ${formatCurrency(totals.spent)} this month`,
      items,
    };
  }, [period, transactions, totals.spent]);

  const maxBarValue = useMemo(
    () => Math.max(...chartItems.items.map((i) => i.amount), 1),
    [chartItems.items],
  );

  const activeBar = chartItems.items[selectedBarIndex] || chartItems.items[5];

  const handleBudgetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseFloat(budgetDraft);
    if (Number.isNaN(parsed) || parsed <= 0) {
      setBudgetError('Enter a monthly budget greater than $0.00.');
      return;
    }
    onUpdateBudget(Math.round(parsed * 100) / 100);
    setBudgetError(null);
    setIsEditingBudget(false);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Balance Hero + Monthly Budget */}
      <div className="flex flex-col gap-5">
        <section aria-label="Total balance">
          <article className="w-full bg-primary text-on-primary rounded-xl p-5 flex flex-col gap-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-col gap-1 min-w-0">
                <span className="text-label-sm text-on-primary-container">
                  Total balance
                </span>
                <h1 className="text-display-lg-mobile text-on-primary tabular-nums truncate">
                  {formatCurrency(totals.balance)}
                </h1>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('add')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-full bg-primary-soft text-on-primary-soft text-label-sm transition-colors duration-150 hover:bg-secondary-container shrink-0 whitespace-nowrap"
              >
                <MaterialIcon name="add" className="text-[16px]" />
                <span>Add</span>
              </button>
            </div>

            <div className="pt-3 border-t border-primary-container flex items-center justify-between gap-3">
              <span className="text-body-sm text-on-primary-container">
                Available across 2 accounts
              </span>
              <span className="text-mono-sm text-on-primary-container tabular-nums shrink-0">
                +{formatCurrency(monthlyIncome)} in
              </span>
            </div>
          </article>
        </section>

        <section
          aria-label="Monthly budget overview"
          className="flex flex-col gap-3"
        >
          <div className="grid grid-cols-2 items-stretch gap-3">
            <article className="h-full bg-surface-container-lowest border border-outline-variant rounded-2xl p-3.5 sm:p-4 flex flex-col justify-between gap-2 min-w-0">
              <div className="flex items-center justify-between gap-1 min-w-0">
                <span className="text-[11px] sm:text-label-sm text-on-surface-variant truncate">
                  Monthly spending
                </span>
                <MaterialIcon
                  name="trending_up"
                  className="text-[16px] text-tertiary shrink-0"
                />
              </div>
              <p className="text-[21px] sm:text-headline-lg font-headline font-semibold text-on-surface tabular-nums truncate">
                {formatCurrency(totals.spent)}
              </p>
              <span className="text-body-sm text-on-surface-variant truncate">
                {totals.rawPct}% of budget
              </span>
            </article>

            <article className="h-full bg-surface-container-lowest border border-outline-variant rounded-2xl p-3.5 sm:p-4 flex flex-col justify-between gap-2 min-w-0">
              <div className="flex items-center justify-between gap-1 min-w-0">
                <span className="text-[11px] sm:text-label-sm text-on-surface-variant truncate">
                  Remaining budget
                </span>
                <MaterialIcon
                  name={totals.overBudget ? 'warning' : 'savings'}
                  className={`text-[16px] shrink-0 ${
                    totals.overBudget ? 'text-error' : 'text-success'
                  }`}
                />
              </div>
              <p
                className={`text-[21px] sm:text-headline-lg font-headline font-semibold tabular-nums truncate ${
                  totals.overBudget ? 'text-error' : 'text-primary'
                }`}
              >
                {formatCurrency(totals.remaining)}
              </p>
              <div className="flex items-center justify-between gap-1.5 min-w-0">
                <span className="text-body-sm text-on-surface-variant truncate">
                  of {formatCurrency(budget)}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setBudgetDraft(budget.toFixed(2));
                    setBudgetError(null);
                    setIsEditingBudget((prev) => !prev);
                  }}
                  aria-label="Edit monthly budget limit"
                  className="text-label-sm text-primary hover:underline shrink-0 py-0.5"
                >
                  Edit
                </button>
              </div>
            </article>
          </div>

          {isEditingBudget && (
            <form
              onSubmit={handleBudgetSubmit}
              className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-4 flex flex-col gap-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-label-sm text-on-surface">
                  Set monthly budget
                </span>
                <div className="flex items-center gap-1.5">
                  {[2000, 2850, 3500].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setBudgetDraft(preset.toFixed(2));
                        setBudgetError(null);
                      }}
                      className="px-2.5 py-1 rounded-full bg-surface-container-low text-body-sm text-on-surface-variant hover:bg-primary-soft hover:text-on-primary-soft transition-colors"
                    >
                      ${preset.toLocaleString()}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex items-end gap-2">
                <label className="flex-1 flex flex-col gap-1">
                  <span className="sr-only">Monthly budget limit ($)</span>
                  <input
                    type="number"
                    min="1"
                    step="0.01"
                    value={budgetDraft}
                    onChange={(e) => {
                      setBudgetDraft(e.target.value);
                      setBudgetError(null);
                    }}
                    className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-3 py-2.5 text-body-md text-on-surface tabular-nums focus:bg-surface-container-lowest focus:border-primary focus:outline-none"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => setIsEditingBudget(false)}
                  className="px-3 py-2.5 min-h-[42px] rounded-xl text-label-sm text-on-surface-variant hover:bg-surface-container-low"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2.5 min-h-[42px] rounded-xl bg-primary text-on-primary text-label-sm hover:bg-primary-container"
                >
                  Save
                </button>
              </div>
              {budgetError && (
                <p className="text-body-sm text-error" role="alert">
                  {budgetError}
                </p>
              )}
            </form>
          )}

          {/* Budget Progress Strip */}
          <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl px-4 py-3 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-body-sm text-on-surface-variant">
                {totals.overBudget
                  ? `Over budget by ${formatCurrency(totals.overAmount)}`
                  : '17 days left in December'}
              </span>
              <span
                className={`text-label-sm tabular-nums ${
                  totals.overBudget ? 'text-error' : 'text-primary'
                }`}
              >
                {totals.overBudget
                  ? 'Limit exceeded'
                  : `${formatCurrency(totals.remaining / 17)} / day left`}
              </span>
            </div>
            <div
              className="w-full h-2 rounded-full bg-surface-container-high overflow-hidden"
              role="progressbar"
              aria-valuenow={totals.pct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Monthly budget used"
            >
              <div
                style={{ width: `${totals.pct}%` }}
                className={`h-full rounded-full transition-all duration-300 ${
                  totals.overBudget ? 'bg-error' : 'bg-primary'
                }`}
              />
            </div>
          </div>
        </section>
      </div>

      {/* Spending Chart + Recent Expenses */}
      <div className="flex flex-col gap-5">
        <section aria-label="Spending chart">
          <article className="w-full bg-surface-container-lowest border border-outline-variant rounded-2xl p-5 flex flex-col gap-4">
            <header className="flex items-center justify-between gap-3">
              <div className="flex flex-col gap-1 min-w-0">
                <h2 className="text-title-md text-on-surface">
                  Spending activity
                </h2>
                <p className="text-body-sm text-on-surface-variant tabular-nums truncate">
                  {chartItems.subtitle}
                </p>
              </div>
              <div
                className="inline-flex items-center p-1 rounded-full bg-surface-container-low border border-outline-variant shrink-0"
                role="tablist"
                aria-label="Chart timeframe"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={period === 'week'}
                  onClick={() => {
                    setPeriod('week');
                    setSelectedBarIndex(5);
                  }}
                  className={`px-3 py-1 rounded-full text-label-sm transition-colors duration-150 whitespace-nowrap ${
                    period === 'week'
                      ? 'bg-primary text-on-primary'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  Week
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={period === 'month'}
                  onClick={() => {
                    setPeriod('month');
                    setSelectedBarIndex(5);
                  }}
                  className={`px-3 py-1 rounded-full text-label-sm transition-colors duration-150 whitespace-nowrap ${
                    period === 'month'
                      ? 'bg-primary text-on-primary'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  Month
                </button>
              </div>
            </header>

            <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-surface-container-low">
              <span className="text-label-sm text-on-surface-variant">
                {activeBar.full}
              </span>
              <span className="text-title-md text-primary tabular-nums">
                {formatCurrency(activeBar.amount)}
              </span>
            </div>

            <div className="grid grid-cols-7 items-end gap-2 h-36 pt-3">
              {chartItems.items.map((item, idx) => {
                const isSelected = idx === selectedBarIndex;
                const barPct =
                  item.amount === 0
                    ? 6
                    : Math.max(10, Math.round((item.amount / maxBarValue) * 100));

                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => setSelectedBarIndex(idx)}
                    aria-label={`${item.full}: ${formatCurrency(item.amount)}`}
                    className="flex flex-col items-center justify-end gap-1 h-full group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-md"
                  >
                    <div className="w-full flex-1 flex items-end justify-center">
                      <div
                        style={{ height: `${barPct}%` }}
                        className={`w-full max-w-[28px] rounded-t-sm transition-colors duration-150 ${
                          isSelected
                            ? 'bg-primary'
                            : 'bg-secondary-container group-hover:bg-primary-container'
                        }`}
                      />
                    </div>
                    <span
                      className={`text-label-sm ${
                        isSelected ? 'text-primary' : 'text-on-surface-variant'
                      }`}
                    >
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </article>
        </section>

        <section aria-label="Recent expenses" className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-title-md text-on-surface">Recent expenses</h2>
            <button
              type="button"
              onClick={() => onNavigate('expenses')}
              className="inline-flex items-center gap-1 text-label-lg text-primary hover:underline whitespace-nowrap"
            >
              <span>View all</span>
              <MaterialIcon name="arrow_forward" className="text-[16px]" />
            </button>
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl divide-y divide-surface-container overflow-hidden">
            {transactions.length === 0 ? (
              <div className="p-6 flex flex-col items-center text-center gap-2">
                <p className="text-title-md text-on-surface">
                  No expenses yet
                </p>
                <p className="text-body-sm text-on-surface-variant">
                  Log your first expense to track your monthly spending.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('add')}
                  className="mt-1 px-4 py-2 rounded-full bg-primary text-on-primary text-label-sm hover:bg-primary-container transition-colors"
                >
                  Add expense
                </button>
              </div>
            ) : (
              transactions.slice(0, 3).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onEditExpense(item)}
                  className="w-full text-left px-4 py-3.5 min-h-[60px] flex items-center justify-between gap-3 hover:bg-surface-container-low transition-colors duration-150"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-10 h-10 rounded-full ${getToneClasses(
                        item.tone,
                      )} inline-flex items-center justify-center shrink-0`}
                    >
                      <MaterialIcon name={item.icon} className="text-[20px]" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-title-md text-on-surface truncate">
                        {item.merchant}
                      </p>
                      <p className="text-body-sm text-on-surface-variant truncate">
                        {item.category} ·{' '}
                        {item.dateGroup
                          .replace(', Dec 14', '')
                          .replace(', Dec 13', '')}
                      </p>
                    </div>
                  </div>
                  <span className="text-title-md text-on-surface tabular-nums shrink-0">
                    -{formatCurrency(item.amount)}
                  </span>
                </button>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
