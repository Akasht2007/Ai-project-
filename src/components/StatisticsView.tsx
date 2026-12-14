import { useMemo, useState } from 'react';
import {
  ALL_CATEGORIES,
  CATEGORY_CONFIG,
  formatCurrency,
  HISTORICAL_MONTHS,
} from '../data/spendlyData';
import type { AppView, Expense, ExpenseCategory } from '../types/expense';
import { MaterialIcon } from './MaterialIcon';

interface StatisticsViewProps {
  transactions: Expense[];
  onNavigate: (view: AppView) => void;
}

const CIRCUMFERENCE = 2 * Math.PI * 46; // ~289.03

export function StatisticsView({
  transactions,
  onNavigate,
}: StatisticsViewProps) {
  const [selectedTrendIndex, setSelectedTrendIndex] = useState<number>(5);
  const [highlightedCategory, setHighlightedCategory] =
    useState<ExpenseCategory | null>(null);

  const totalSpent = useMemo(
    () => transactions.reduce((sum, t) => sum + t.amount, 0),
    [transactions],
  );

  const novSpend = 2035.4;
  const vsNovDeltaPct = useMemo(() => {
    const diff = ((totalSpent - novSpend) / novSpend) * 100;
    return {
      absPct: Math.abs(diff).toFixed(1),
      isLower: diff <= 0,
    };
  }, [totalSpent]);

  const categoryBreakdown = useMemo(() => {
    const totals: Record<ExpenseCategory, number> = {
      Groceries: 0,
      Dining: 0,
      Transport: 0,
      Bills: 0,
      Shopping: 0,
      Health: 0,
    };

    transactions.forEach((t) => {
      totals[t.category] = (totals[t.category] || 0) + t.amount;
    });

    const items = ALL_CATEGORIES.map((cat) => {
      const amount = totals[cat];
      const pct = totalSpent > 0 ? Math.round((amount / totalSpent) * 100) : 0;
      return {
        name: cat,
        amount,
        pct,
        meta: CATEGORY_CONFIG[cat],
      };
    })
      .filter((c) => c.amount > 0)
      .sort((a, b) => b.amount - a.amount);

    let runningOffset = 0;
    return items.map((cat) => {
      const dash = totalSpent > 0 ? (cat.amount / totalSpent) * CIRCUMFERENCE : 0;
      const segment = {
        ...cat,
        dash,
        offset: runningOffset,
      };
      runningOffset += dash;
      return segment;
    });
  }, [transactions, totalSpent]);

  const monthlySeries = useMemo(() => {
    const months = [
      ...HISTORICAL_MONTHS,
      { short: 'Dec', full: 'December 2026', amount: totalSpent },
    ];
    const avg =
      months.reduce((sum, m) => sum + m.amount, 0) / months.length;
    const maxVal = Math.max(...months.map((m) => m.amount), 1);
    return { months, avg, maxVal };
  }, [totalSpent]);

  const selectedMonth =
    monthlySeries.months[selectedTrendIndex] || monthlySeries.months[5];

  const activeCenterLabel = highlightedCategory || 'December';
  const activeCenterValue = highlightedCategory
    ? formatCurrency(
        categoryBreakdown.find((c) => c.name === highlightedCategory)?.amount ||
          0,
      )
    : formatCurrency(totalSpent);

  return (
    <div className="flex flex-col gap-5">
      {/* Header Summary */}
      <section
        aria-label="Statistics overview"
        className="flex flex-wrap items-end justify-between gap-3"
      >
        <div className="flex flex-col gap-1 min-w-0">
          <span className="text-label-sm text-on-surface-variant">
            Total spent in December
          </span>
          <h1 className="text-display-lg-mobile text-on-surface tabular-nums">
            {formatCurrency(totalSpent)}
          </h1>
        </div>
        <span
          className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-label-sm tabular-nums shrink-0 ${
            vsNovDeltaPct.isLower
              ? 'bg-success-container text-on-success-container'
              : 'bg-warning-container text-on-warning-container'
          }`}
        >
          <MaterialIcon
            name={vsNovDeltaPct.isLower ? 'arrow_downward' : 'arrow_upward'}
            className="text-[14px]"
          />
          <span>{vsNovDeltaPct.absPct}% vs Nov</span>
        </span>
      </section>

      {/* Stacked Phone Layout */}
      <div className="flex flex-col gap-5">
        {/* Spending by Category */}
        <section
          aria-label="Spending by category"
          className="flex"
        >
          <article className="w-full bg-surface-container-lowest border border-outline-variant rounded-2xl p-5 flex flex-col gap-5">
            <header className="flex items-center justify-between gap-3">
              <h2 className="text-title-md text-on-surface">
                Spending by category
              </h2>
              <span className="text-label-sm text-on-surface-variant whitespace-nowrap">
                {categoryBreakdown.length}{' '}
                {categoryBreakdown.length === 1 ? 'category' : 'categories'}
              </span>
            </header>

            <div className="flex items-center justify-center">
              <div className="relative w-44 h-44 flex items-center justify-center">
                <svg
                  viewBox="0 0 120 120"
                  className="w-full h-full -rotate-90"
                  aria-hidden="true"
                >
                  <circle
                    cx="60"
                    cy="60"
                    r="46"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="14"
                    className="text-surface-container"
                  />
                  {categoryBreakdown.map((cat) => {
                    const dimmed =
                      highlightedCategory !== null &&
                      highlightedCategory !== cat.name;
                    return (
                      <circle
                        key={cat.name}
                        cx="60"
                        cy="60"
                        r="46"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="14"
                        strokeDasharray={`${cat.dash.toFixed(1)} ${CIRCUMFERENCE.toFixed(1)}`}
                        strokeDashoffset={(-cat.offset).toFixed(1)}
                        className={`${cat.meta.colorClass} transition-opacity duration-150 ${
                          dimmed ? 'opacity-25' : 'opacity-100'
                        }`}
                      />
                    );
                  })}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3">
                  <span className="text-label-sm text-on-surface-variant truncate max-w-[110px]">
                    {activeCenterLabel}
                  </span>
                  <span className="text-headline-md text-on-surface tabular-nums">
                    {activeCenterValue}
                  </span>
                </div>
              </div>
            </div>

            {categoryBreakdown.length === 0 ? (
              <div className="py-4 flex flex-col items-center text-center gap-2">
                <p className="text-body-sm text-on-surface-variant">
                  No expenses logged for December yet.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('add')}
                  className="px-4 py-2 rounded-full bg-primary text-on-primary text-label-sm hover:bg-primary-container transition-colors"
                >
                  Add expense
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {categoryBreakdown.map((cat) => {
                  const isActive = highlightedCategory === cat.name;
                  return (
                    <button
                      key={cat.name}
                      type="button"
                      onClick={() =>
                        setHighlightedCategory((prev) =>
                          prev === cat.name ? null : cat.name,
                        )
                      }
                      className={`w-full text-left flex flex-col gap-1.5 p-2 -mx-2 rounded-xl transition-colors duration-150 ${
                        isActive
                          ? 'bg-surface-container-low'
                          : 'hover:bg-surface-container-low/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className={`w-3 h-3 rounded-full ${cat.meta.bgClass} shrink-0`}
                          />
                          <span className="text-body-md text-on-surface truncate">
                            {cat.name}
                          </span>
                        </div>
                        <span className="text-label-lg text-on-surface tabular-nums shrink-0">
                          {formatCurrency(cat.amount)} · {cat.pct}%
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-surface-container-low overflow-hidden">
                        <div
                          style={{ width: `${cat.pct}%` }}
                          className={`h-full rounded-full ${cat.meta.bgClass} transition-all duration-300`}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </article>
        </section>

        {/* Monthly Trends */}
        <section aria-label="Monthly trends" className="flex">
          <article className="w-full bg-surface-container-lowest border border-outline-variant rounded-2xl p-5 flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-4">
              <header className="flex items-center justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <h2 className="text-title-md text-on-surface">
                    Monthly trends
                  </h2>
                  <p className="text-body-sm text-on-surface-variant tabular-nums">
                    6-month avg: {formatCurrency(monthlySeries.avg)} / mo
                  </p>
                </div>
                <span className="text-label-sm text-primary whitespace-nowrap">
                  Jul – Dec
                </span>
              </header>

              <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-surface-container-low">
                <span className="text-label-sm text-on-surface-variant">
                  {selectedMonth.full}
                </span>
                <span className="text-title-md text-primary tabular-nums">
                  {formatCurrency(selectedMonth.amount)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-6 items-end gap-3 h-36 pt-4">
              {monthlySeries.months.map((m, idx) => {
                const isSelected = idx === selectedTrendIndex;
                const pct =
                  m.amount === 0
                    ? 6
                    : Math.max(
                        10,
                        Math.round((m.amount / monthlySeries.maxVal) * 100),
                      );
                return (
                  <button
                    key={m.short}
                    type="button"
                    onClick={() => setSelectedTrendIndex(idx)}
                    aria-label={`${m.full}: ${formatCurrency(m.amount)}`}
                    className="flex flex-col items-center justify-end gap-1.5 h-full group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-md"
                  >
                    <div className="w-full flex-1 flex items-end justify-center">
                      <div
                        style={{ height: `${pct}%` }}
                        className={`w-full max-w-[36px] rounded-t-sm transition-colors duration-150 ${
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
                      {m.short}
                    </span>
                  </button>
                );
              })}
            </div>
          </article>
        </section>
      </div>
    </div>
  );
}
