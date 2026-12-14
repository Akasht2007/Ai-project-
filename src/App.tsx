import { useEffect, useState } from 'react';
import { AddExpenseView } from './components/AddExpenseView';
import { ExpensesView } from './components/ExpensesView';
import { HomeDashboard } from './components/HomeDashboard';
import { MaterialIcon } from './components/MaterialIcon';
import { OfflineBanner } from './components/OfflineBanner';
import { PWAInstallButton } from './components/PWAInstallButton';
import { StatisticsView } from './components/StatisticsView';
import { loadSpendlyState, saveSpendlyState } from './data/spendlyData';
import type { AppView, Expense, SpendlyPersistedData } from './types/expense';

const NAV_ITEMS: Array<{ id: AppView; label: string; icon: string }> = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'expenses', label: 'Expenses', icon: 'receipt_long' },
  { id: 'add', label: 'Add', icon: 'add_circle' },
  { id: 'stats', label: 'Stats', icon: 'bar_chart' },
];

export default function App() {
  const [view, setView] = useState<AppView>('home');
  const [returnView, setReturnView] = useState<AppView>('expenses');
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [data, setData] = useState<SpendlyPersistedData>(() =>
    loadSpendlyState(),
  );
  const [deletedUndo, setDeletedUndo] = useState<{
    expense: Expense;
    index: number;
  } | null>(null);

  useEffect(() => {
    saveSpendlyState(data);
  }, [data]);

  const handleNavigate = (nextView: AppView) => {
    if (nextView === 'add') {
      setEditingExpense(null);
    }
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleStartEdit = (expense: Expense) => {
    setReturnView(view === 'home' ? 'home' : 'expenses');
    setEditingExpense(expense);
    setView('add');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleCancelEdit = () => {
    const target = editingExpense ? returnView : 'home';
    setEditingExpense(null);
    setView(target);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleAddExpense = (expense: Expense) => {
    setData((prev) => ({
      ...prev,
      transactions: [expense, ...prev.transactions],
    }));
  };

  const handleUpdateExpense = (updated: Expense) => {
    setData((prev) => ({
      ...prev,
      transactions: prev.transactions.map((t) =>
        t.id === updated.id ? updated : t,
      ),
    }));
    setEditingExpense(null);
    setView(returnView);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleDeleteExpense = (id: string) => {
    setData((prev) => {
      const idx = prev.transactions.findIndex((t) => t.id === id);
      if (idx === -1) return prev;
      const target = prev.transactions[idx];
      setDeletedUndo({ expense: target, index: idx });
      return {
        ...prev,
        transactions: prev.transactions.filter((t) => t.id !== id),
      };
    });
    if (editingExpense && editingExpense.id === id) {
      setEditingExpense(null);
      setView(returnView);
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  };

  const handleUndoDelete = () => {
    if (!deletedUndo) return;
    const { expense, index } = deletedUndo;
    setData((prev) => {
      const next = [...prev.transactions];
      next.splice(Math.min(index, next.length), 0, expense);
      return { ...prev, transactions: next };
    });
    setDeletedUndo(null);
  };

  const handleUpdateBudget = (nextBudget: number) => {
    setData((prev) => ({
      ...prev,
      budget: nextBudget,
    }));
  };

  return (
    <div className="min-h-screen w-full bg-surface-container-low text-on-surface flex justify-center">
      <div className="min-h-screen w-full max-w-md flex flex-col bg-surface pb-20 sm:border-x sm:border-outline-variant/60 sm:shadow-sm">
        {/* Shared Top Header */}
        <header className="sticky top-0 z-20 bg-surface border-b border-outline-variant px-4 py-3 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => handleNavigate('home')}
            className="flex items-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg"
          >
            <span className="w-8 h-8 rounded-lg bg-primary text-on-primary inline-flex items-center justify-center shrink-0">
              <MaterialIcon
                name="account_balance_wallet"
                filled
                className="text-[18px]"
              />
            </span>
            <span className="text-headline-md text-on-surface">Spendly</span>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton />
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-low border border-outline-variant text-on-surface-variant text-label-sm whitespace-nowrap">
              <MaterialIcon
                name="calendar_today"
                className="text-[14px] text-primary"
              />
              <span>Dec 2026</span>
            </span>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 px-4 pt-5 pb-6 flex flex-col">
          {view === 'home' && (
            <HomeDashboard
              budget={data.budget}
              startingBalance={data.startingBalance}
              monthlyIncome={data.monthlyIncome}
              transactions={data.transactions}
              onNavigate={handleNavigate}
              onEditExpense={handleStartEdit}
              onUpdateBudget={handleUpdateBudget}
            />
          )}

          {view === 'expenses' && (
            <ExpensesView
              transactions={data.transactions}
              onNavigate={handleNavigate}
              onEditExpense={handleStartEdit}
              onDeleteExpense={handleDeleteExpense}
            />
          )}

          {view === 'add' && (
            <AddExpenseView
              editingExpense={editingExpense}
              onAddExpense={handleAddExpense}
              onUpdateExpense={handleUpdateExpense}
              onDeleteExpense={handleDeleteExpense}
              onCancel={handleCancelEdit}
              onNavigate={handleNavigate}
            />
          )}

          {view === 'stats' && (
            <StatisticsView
              transactions={data.transactions}
              onNavigate={handleNavigate}
            />
          )}
        </main>

        {/* Undo Delete Toast */}
        {deletedUndo && (
          <div
            role="status"
            className="fixed bottom-16 inset-x-4 max-w-md mx-auto z-40 rounded-xl bg-inverse-surface text-inverse-on-surface px-4 py-3 flex items-center justify-between gap-3 shadow-lg"
          >
            <span className="text-body-sm truncate">
              Removed {deletedUndo.expense.merchant}
            </span>
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={handleUndoDelete}
                className="text-label-sm text-on-primary-container hover:underline"
              >
                Undo
              </button>
              <button
                type="button"
                onClick={() => setDeletedUndo(null)}
                aria-label="Dismiss notification"
                className="text-inverse-on-surface/70 hover:text-inverse-on-surface"
              >
                <MaterialIcon name="close" className="text-[18px]" />
              </button>
            </div>
          </div>
        )}

        {/* Offline Mode Indicator */}
        <OfflineBanner />

        {/* Shared Bottom Navigation */}
        <nav
          aria-label="Main navigation"
          className="fixed bottom-0 inset-x-0 z-30 max-w-md mx-auto bg-surface-container-lowest border-t border-outline-variant px-3 py-1.5"
        >
          <div className="grid grid-cols-4 items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex flex-col items-center justify-center gap-0.5 py-1 min-h-[44px] rounded-md transition-colors duration-150 ${
                    active
                      ? 'text-primary'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  <MaterialIcon
                    name={item.icon}
                    filled={active}
                    className="text-[22px]"
                  />
                  <span className="text-label-sm whitespace-nowrap">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
