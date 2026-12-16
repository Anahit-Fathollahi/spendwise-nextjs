export const EXPENSE_CATEGORIES = [
  "Housing",
  "Food & dining",
  "Transport",
  "Shopping",
  "Health",
  "Entertainment",
  "Education",
  "Other",
] as const;

export const INCOME_CATEGORIES = [
  "Salary",
  "Freelance",
  "Investment",
  "Other income",
] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];
export type IncomeCategory = (typeof INCOME_CATEGORIES)[number];
export type TransactionType = "income" | "expense";
export type ThemeMode = "light" | "dark";
export type CurrencyCode = "USD" | "EUR" | "GBP";

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: TransactionType;
  category: string;
  date: string;
  note?: string;
  createdAt: string;
}

export type TransactionInput = Omit<Transaction, "id" | "createdAt">;

export type BudgetMap = Record<ExpenseCategory, number>;

export interface FinanceData {
  transactions: Transaction[];
  budgets: BudgetMap;
  currency: CurrencyCode;
}
