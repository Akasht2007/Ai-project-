import { useMemo, useState } from 'react';
import {
  ALL_CATEGORIES,
  formatCurrency,
  getToneClasses,
  isWithinLast7Days,
} from '../data/spendlyData';
import type { AppView, Expense, ExpenseCategory } from '../types/expense';
import { MaterialIcon } from './MaterialIcon';

interface ExpensesViewProps {
  transactions: Expense[];
  onNavigate: (view: AppView) => void;
  onEditExpense: (expense: Expense) => void;
  onDeleteExpense: (id: string) => void;
}

type FilterOption = 'All' | ExpenseCategory;
type DateFilterPreset = 'all' | 'today' | 'yesterday' | 'week' | 'custom';

const FILTER_OPTIONS: FilterOption[] = ['All', ...ALL_CATEGORIES];

const DATE_PRESETS: Array<{ id: DateFilterPreset; label: string }> = [
  { id: 'all', label: 'All dates' },
  { id: 'today', label: 'Today' },
  { id: 'yesterday', label: 'Yesterday' },
  { id: 'week', label: 'Last 7 days' },
];

export function ExpensesView({
  transactions,
  onNavigate,
  onEditExpense,
  onDeleteExpense,
}: ExpensesViewProps) {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeFilter, setActiveFilter] = useState<FilterOption>('All');
  const [dateFilter, setDateFilter] = useState<DateFilterPreset>('all');
  const [customDate, setCustomDate] = useState<string>('2026-12-14');

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return transactions
      .filter((t) => {
        const matchesCat =
          activeFilter === 'All' || t.category === activeFilter;
        const matchesQ =
          !q ||
          t.merchant.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q) ||
          t.method.toLowerCase().includes(q);
        let matchesDate = true;
        if (dateFilter === 'today') {
          matchesDate = t.date === '2026-12-14';
        } else if (dateFilter === 'yesterday') {
          matchesDate = t.date === '2026-12-13';
        } else if (dateFilter === 'week') {
          matchesDate = isWithinLast7Days(t.date);
        } else if (dateFilter === 'custom' && customDate) {
          matchesDate = t.date === customDate;
        }
        return matchesCat && matchesQ && matchesDate;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [transactions, activeFilter, searchQuery, dateFilter, customDate]);

  const filteredTotal = useMemo(
    () => filtered.reduce((sum, t) => sum + t.amount, 0),
    [filtered],
  );

  const groupedByDate = useMemo(() => {
    const groups: Array<{ label: string; items: Expense[] }> = [];
    const indexMap = new Map<string, number>();

    filtered.forEach((item) => {
      const existingIdx = indexMap.get(item.dateGroup);
      if (existingIdx === undefined) {
        indexMap.set(item.dateGroup, groups.length);
        groups.push({ label: item.dateGroup, items: [item] });
      } else {
        groups[existingIdx].items.push(item);
      }
    });

    return groups;
  }, [filtered]);

  const isFiltered =
    activeFilter !== 'All' ||
    searchQuery.trim().length > 0 ||
    dateFilter !== 'all';

  const resetFilters = () => {
    setActiveFilter('All');
    setSearchQuery('');
    setDateFilter('all');
  };

  return (
    <div className="flex flex-col gap-4 w-full">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-headline-lg text-on-surface">Expenses</h1>
        <button
          type="button"
          onClick={() => onNavigate('add')}
          className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-full bg-primary text-on-primary text-label-sm transition-colors duration-150 hover:bg-primary-container whitespace-nowrap shrink-0"
        >
          <MaterialIcon name="add" className="text-[16px]" />
          <span>New</span>
        </button>
      </div>

      {/* Search Field */}
      <label className="w-full flex flex-col gap-1">
        <span className="sr-only">Search expenses</span>
        <div className="relative flex items-center">
          <MaterialIcon
            name="search"
            className="text-[20px] text-on-surface-variant absolute left-3.5 pointer-events-none"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search merchant, category, or card"
            className="w-full rounded-full bg-surface-container-lowest border border-outline-variant pl-11 pr-4 py-3 text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
          />
        </div>
      </label>

      {/* Category Filter Controls */}
      <div
        className="flex items-center gap-2 overflow-x-auto pb-1"
        role="group"
        aria-label="Filter by category"
      >
        {FILTER_OPTIONS.map((filter) => {
          const active = activeFilter === filter;
          return (
            <button
              key={filter}
              type="button"
              aria-pressed={active}
              onClick={() => setActiveFilter(filter)}
              className={`shrink-0 px-4 py-2 min-h-[38px] rounded-full text-label-sm transition-colors duration-150 whitespace-nowrap ${
                active
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container-lowest border border-outline-variant text-on-surface-variant hover:bg-surface-container-low'
              }`}
            >
              {filter}
            </button>
          );
        })}
      </div>

      {/* Date Filter Controls */}
      <div
        className="flex items-center gap-2 overflow-x-auto pb-1"
        role="group"
        aria-label="Filter by date"
      >
        {DATE_PRESETS.map((preset) => {
          const active = dateFilter === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              aria-pressed={active}
              onClick={() => setDateFilter(preset.id)}
              className={`shrink-0 px-3 py-1.5 min-h-[34px] rounded-full text-body-sm font-medium transition-colors duration-150 whitespace-nowrap ${
                active
                  ? 'bg-primary-soft text-on-primary-soft border border-primary/30'
                  : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
              }`}
            >
              {preset.label}
            </button>
          );
        })}
        <label className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1 min-h-[34px] rounded-full bg-surface-container-low border border-outline-variant text-body-sm text-on-surface-variant">
          <MaterialIcon
            name="calendar_today"
            className="text-[14px] text-primary"
          />
          <span className="sr-only">Pick specific date</span>
          <input
            type="date"
            value={customDate}
            onChange={(e) => {
              setCustomDate(e.target.value);
              setDateFilter(e.target.value ? 'custom' : 'all');
            }}
            aria-label="Filter by specific date"
            className={`bg-transparent border-0 p-0 text-body-sm focus:ring-0 focus:outline-none ${
              dateFilter === 'custom'
                ? 'text-primary font-semibold'
                : 'text-on-surface-variant'
            }`}
          />
        </label>
      </div>

      {/* Summary Strip */}
      <div className="flex items-center justify-between gap-2 px-1">
        <span className="text-body-sm text-on-surface-variant tabular-nums">
          {filtered.length} {filtered.length === 1 ? 'expense' : 'expenses'} ·{' '}
          {formatCurrency(filteredTotal)}
        </span>
        {isFiltered && (
          <button
            type="button"
            onClick={resetFilters}
            className="text-label-sm text-primary hover:underline whitespace-nowrap"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Transaction Groups or Empty State */}
      {transactions.length === 0 ? (
        <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-8 flex flex-col items-center text-center gap-3">
          <span className="w-12 h-12 rounded-full bg-primary-soft text-on-primary-soft inline-flex items-center justify-center">
            <MaterialIcon name="receipt_long" className="text-[24px]" />
          </span>
          <div className="flex flex-col gap-1">
            <p className="text-title-md text-on-surface">No expenses yet</p>
            <p className="text-body-sm text-on-surface-variant">
              Add your first expense to start tracking your budget.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('add')}
            className="mt-1 px-5 py-2.5 rounded-full bg-primary text-on-primary text-label-sm hover:bg-primary-container transition-colors"
          >
            Add expense
          </button>
        </div>
      ) : groupedByDate.length === 0 ? (
        <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-8 flex flex-col items-center text-center gap-3">
          <span className="w-12 h-12 rounded-full bg-surface-container-low text-on-surface-variant inline-flex items-center justify-center">
            <MaterialIcon name="search_off" className="text-[24px]" />
          </span>
          <div className="flex flex-col gap-1">
            <p className="text-title-md text-on-surface">No matching expenses</p>
            <p className="text-body-sm text-on-surface-variant">
              Try another keyword or clear your active filters.
            </p>
          </div>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-1 px-4 py-2 rounded-full bg-primary-soft text-on-primary-soft text-label-sm hover:bg-secondary-container transition-colors"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {groupedByDate.map((group) => (
            <section key={group.label} className="flex flex-col gap-2">
              <h2 className="text-label-sm text-on-surface-variant px-1">
                {group.label}
              </h2>
              <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl divide-y divide-surface-container overflow-hidden">
                {group.items.map((item) => (
                  <div
                    key={item.id}
                    className="px-4 py-3 min-h-[64px] flex items-center justify-between gap-2 hover:bg-surface-container-low/60 transition-colors duration-150"
                  >
                    <button
                      type="button"
                      onClick={() => onEditExpense(item)}
                      className="flex-1 flex items-center gap-3 min-w-0 text-left py-1 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                      <span
                        className={`w-10 h-10 rounded-full ${getToneClasses(
                          item.tone,
                        )} inline-flex items-center justify-center shrink-0`}
                      >
                        <MaterialIcon
                          name={item.icon}
                          className="text-[20px]"
                        />
                      </span>
                      <div className="min-w-0">
                        <p className="text-title-md text-on-surface truncate">
                          {item.merchant}
                        </p>
                        <p className="text-body-sm text-on-surface-variant truncate">
                          {item.category} · {item.method}
                        </p>
                      </div>
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      <span className="text-title-md text-on-surface tabular-nums mr-1">
                        -{formatCurrency(item.amount)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onEditExpense(item)}
                        aria-label={`Edit ${item.merchant}`}
                        title="Edit expense"
                        className="w-9 h-9 rounded-full inline-flex items-center justify-center text-on-surface-variant hover:text-primary hover:bg-primary-soft/60 transition-colors duration-150"
                      >
                        <MaterialIcon name="edit" className="text-[18px]" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteExpense(item.id)}
                        aria-label={`Delete ${item.merchant}`}
                        title="Delete expense"
                        className="w-9 h-9 rounded-full inline-flex items-center justify-center text-outline hover:text-error hover:bg-error-container/50 transition-colors duration-150"
                      >
                        <MaterialIcon name="delete" className="text-[18px]" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
