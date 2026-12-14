export type AppView = 'home' | 'expenses' | 'add' | 'stats';

export type ExpenseCategory =
  | 'Groceries'
  | 'Dining'
  | 'Transport'
  | 'Bills'
  | 'Shopping'
  | 'Health';

export type PaymentMethod =
  | 'Apple Pay'
  | 'Chase ••4821'
  | 'Debit ••1094'
  | 'Cash';

export type IconTone = 'primary' | 'tertiary' | 'neutral';

export type ChartPeriod = 'week' | 'month';

export interface Expense {
  id: string;
  date: string; // ISO YYYY-MM-DD
  dateGroup: string;
  merchant: string;
  category: ExpenseCategory;
  method: PaymentMethod;
  amount: number;
  icon: string;
  tone: IconTone;
}

export interface SpendlyPersistedData {
  budget: number;
  startingBalance: number;
  monthlyIncome: number;
  transactions: Expense[];
}
