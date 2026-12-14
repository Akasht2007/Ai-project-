import type {
  Expense,
  ExpenseCategory,
  IconTone,
  PaymentMethod,
  SpendlyPersistedData,
} from '../types/expense';

const STORAGE_KEY = 'spendly_app_state_v1';

export const CATEGORY_CONFIG: Record<
  ExpenseCategory,
  {
    icon: string;
    tone: IconTone;
    colorClass: string;
    bgClass: string;
    strokeHex: string;
  }
> = {
  Bills: {
    icon: 'receipt',
    tone: 'primary',
    colorClass: 'text-primary',
    bgClass: 'bg-primary',
    strokeHex: '#005C55',
  },
  Groceries: {
    icon: 'shopping_bag',
    tone: 'primary',
    colorClass: 'text-primary-container',
    bgClass: 'bg-primary-container',
    strokeHex: '#0F766E',
  },
  Dining: {
    icon: 'restaurant',
    tone: 'tertiary',
    colorClass: 'text-tertiary',
    bgClass: 'bg-tertiary',
    strokeHex: '#7F4025',
  },
  Transport: {
    icon: 'directions_subway',
    tone: 'neutral',
    colorClass: 'text-secondary',
    bgClass: 'bg-secondary',
    strokeHex: '#466460',
  },
  Shopping: {
    icon: 'checkroom',
    tone: 'tertiary',
    colorClass: 'text-tertiary-container',
    bgClass: 'bg-tertiary-container',
    strokeHex: '#9C573A',
  },
  Health: {
    icon: 'favorite',
    tone: 'neutral',
    colorClass: 'text-outline',
    bgClass: 'bg-outline',
    strokeHex: '#6B7574',
  },
};

export const ALL_CATEGORIES: ExpenseCategory[] = [
  'Groceries',
  'Dining',
  'Transport',
  'Bills',
  'Shopping',
  'Health',
];

export const PAYMENT_METHODS: Array<{ label: PaymentMethod; icon: string }> = [
  { label: 'Apple Pay', icon: 'contactless' },
  { label: 'Chase ••4821', icon: 'credit_card' },
  { label: 'Debit ••1094', icon: 'account_balance' },
  { label: 'Cash', icon: 'payments' },
];

export const INITIAL_TRANSACTIONS: Expense[] = [
  {
    id: 'tx-1',
    date: '2026-12-14',
    dateGroup: 'Today, Dec 14',
    merchant: "Trader Joe's",
    category: 'Groceries',
    method: 'Apple Pay',
    amount: 64.2,
    icon: 'shopping_bag',
    tone: 'primary',
  },
  {
    id: 'tx-2',
    date: '2026-12-14',
    dateGroup: 'Today, Dec 14',
    merchant: 'Blue Bottle Coffee',
    category: 'Dining',
    method: 'Apple Pay',
    amount: 6.75,
    icon: 'local_cafe',
    tone: 'tertiary',
  },
  {
    id: 'tx-3',
    date: '2026-12-14',
    dateGroup: 'Today, Dec 14',
    merchant: 'Tartine Bakery',
    category: 'Dining',
    method: 'Chase ••4821',
    amount: 43.25,
    icon: 'restaurant',
    tone: 'tertiary',
  },
  {
    id: 'tx-4',
    date: '2026-12-13',
    dateGroup: 'Yesterday, Dec 13',
    merchant: 'Metro Transit Pass',
    category: 'Transport',
    method: 'Apple Pay',
    amount: 33.0,
    icon: 'directions_subway',
    tone: 'neutral',
  },
  {
    id: 'tx-5',
    date: '2026-12-13',
    dateGroup: 'Yesterday, Dec 13',
    merchant: 'Whole Foods Market',
    category: 'Groceries',
    method: 'Chase ••4821',
    amount: 398.1,
    icon: 'shopping_bag',
    tone: 'primary',
  },
  {
    id: 'tx-6',
    date: '2026-12-11',
    dateGroup: 'Dec 11',
    merchant: 'Pacific Gas & Electric',
    category: 'Bills',
    method: 'Debit ••1094',
    amount: 112.4,
    icon: 'bolt',
    tone: 'neutral',
  },
  {
    id: 'tx-7',
    date: '2026-12-11',
    dateGroup: 'Dec 11',
    merchant: 'Spotify & Cloud',
    category: 'Bills',
    method: 'Chase ••4821',
    amount: 133.0,
    icon: 'music_note',
    tone: 'neutral',
  },
  {
    id: 'tx-8',
    date: '2026-12-10',
    dateGroup: 'Dec 10',
    merchant: 'Apt 4B Rent Share',
    category: 'Bills',
    method: 'Debit ••1094',
    amount: 839.4,
    icon: 'home',
    tone: 'primary',
  },
  {
    id: 'tx-9',
    date: '2026-12-09',
    dateGroup: 'Dec 09',
    merchant: 'Neighborhood Bistro',
    category: 'Dining',
    method: 'Chase ••4821',
    amount: 234.5,
    icon: 'restaurant',
    tone: 'tertiary',
  },
];

export const DEFAULT_PERSISTED_DATA: SpendlyPersistedData = {
  budget: 2850.0,
  startingBalance: 6150.0,
  monthlyIncome: 3650.0,
  transactions: INITIAL_TRANSACTIONS,
};

export function formatCurrency(amount: number): string {
  return (
    '$' +
    amount.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}

export function formatDateGroupLabel(isoDate: string): string {
  if (isoDate === '2026-12-14') return 'Today, Dec 14';
  if (isoDate === '2026-12-13') return 'Yesterday, Dec 13';
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
  const [year, month, day] = parts;
  const d = new Date(Date.UTC(year, month - 1, day));
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    timeZone: 'UTC',
  });
}

export function getToneClasses(tone: IconTone): string {
  if (tone === 'primary') return 'bg-primary-soft text-on-primary-soft';
  if (tone === 'tertiary') return 'bg-tertiary-soft text-on-tertiary-soft';
  return 'bg-surface-container text-on-surface-variant';
}

export function loadSpendlyState(): SpendlyPersistedData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PERSISTED_DATA;
    const parsed = JSON.parse(raw) as Partial<SpendlyPersistedData>;
    if (
      typeof parsed.budget === 'number' &&
      parsed.budget > 0 &&
      typeof parsed.startingBalance === 'number' &&
      Array.isArray(parsed.transactions)
    ) {
      const validTransactions = parsed.transactions.filter(
        (t): t is Expense =>
          Boolean(t) &&
          typeof t.id === 'string' &&
          typeof t.date === 'string' &&
          typeof t.merchant === 'string' &&
          typeof t.amount === 'number' &&
          Number.isFinite(t.amount) &&
          t.amount > 0,
      );
      return {
        budget: parsed.budget,
        startingBalance: parsed.startingBalance,
        monthlyIncome:
          typeof parsed.monthlyIncome === 'number'
            ? parsed.monthlyIncome
            : DEFAULT_PERSISTED_DATA.monthlyIncome,
        transactions: validTransactions,
      };
    }
  } catch {
    // Fallback to initial seed state
  }
  return DEFAULT_PERSISTED_DATA;
}

export function saveSpendlyState(data: SpendlyPersistedData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

export const INITIAL_TOTAL_BY_DATE: Record<string, number> =
  INITIAL_TRANSACTIONS.reduce<Record<string, number>>((acc, tx) => {
    acc[tx.date] = (acc[tx.date] || 0) + tx.amount;
    return acc;
  }, {});

export function isWithinLast7Days(isoDate: string): boolean {
  return isoDate >= '2026-12-08' && isoDate <= '2026-12-14';
}

export const HISTORICAL_MONTHS = [
  { short: 'Jul', full: 'July 2026', amount: 2140.0 },
  { short: 'Aug', full: 'August 2026', amount: 2390.5 },
  { short: 'Sep', full: 'September 2026', amount: 1980.2 },
  { short: 'Oct', full: 'October 2026', amount: 2215.8 },
  { short: 'Nov', full: 'November 2026', amount: 2035.4 },
];

