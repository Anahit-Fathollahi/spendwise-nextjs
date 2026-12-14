import type { BudgetMap, CurrencyCode, Transaction } from "@/types/finance";
import { EXPENSE_CATEGORIES } from "@/types/finance";

export const DEFAULT_BUDGETS: BudgetMap = {
  Housing: 1450,
  "Food & dining": 520,
  Transport: 220,
  Shopping: 260,
  Health: 140,
  Entertainment: 180,
  Education: 100,
  Other: 150,
};

export function localDateString(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function shiftDate(days: number, base = new Date()): string {
  const date = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  date.setDate(date.getDate() + days);
  return localDateString(date);
}

export function formatCurrency(amount: number, currency: CurrencyCode = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatShortDate(value: string): string {
  const date = new Date(`${value}T12:00:00`);
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(date);
}

export function monthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

export function monthLabel(key: string): string {
  const [year, month] = key.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(new Date(year, month - 1, 1));
}

export function getMonthlyTotals(transactions: Transaction[], month = monthKey(new Date())) {
  return transactions.reduce(
    (totals, transaction) => {
      if (transaction.date.slice(0, 7) === month) {
        totals[transaction.type] += transaction.amount;
      }
      return totals;
    },
    { income: 0, expense: 0 },
  );
}

export function getCategoryTotals(transactions: Transaction[], month = monthKey(new Date())) {
  const totals = new Map<string, number>();
  for (const transaction of transactions) {
    if (transaction.type === "expense" && transaction.date.slice(0, 7) === month) {
      totals.set(transaction.category, (totals.get(transaction.category) ?? 0) + transaction.amount);
    }
  }
  return EXPENSE_CATEGORIES.map((category) => ({
    name: category,
    value: totals.get(category) ?? 0,
  })).filter((item) => item.value > 0).sort((a, b) => b.value - a.value);
}

export function getSixMonthTrend(transactions: Transaction[], now = new Date()) {
  return Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1);
    const key = monthKey(date);
    const totals = getMonthlyTotals(transactions, key);
    return {
      month: new Intl.DateTimeFormat("en-US", { month: "short" }).format(date),
      income: totals.income,
      expenses: totals.expense,
    };
  });
}

export function getDemoTransactions(now = new Date()): Transaction[] {
  const make = (
    id: string,
    title: string,
    amount: number,
    type: Transaction["type"],
    category: string,
    daysAgo: number,
    note?: string,
  ): Transaction => ({
    id,
    title,
    amount,
    type,
    category,
    date: shiftDate(-daysAgo, now),
    note,
    createdAt: new Date(now.getTime() - daysAgo * 86_400_000).toISOString(),
  });

  return [
    make("demo-1", "Monthly salary", 4200, "income", "Salary", 2, "Main income"),
    make("demo-2", "Apartment rent", 1450, "expense", "Housing", 3),
    make("demo-3", "Weekly groceries", 86.4, "expense", "Food & dining", 1),
    make("demo-4", "Freelance project", 680, "income", "Freelance", 7),
    make("demo-5", "Metro pass", 59, "expense", "Transport", 5),
    make("demo-6", "Coffee with friends", 24.5, "expense", "Food & dining", 6),
    make("demo-7", "Running shoes", 112, "expense", "Shopping", 9),
    make("demo-8", "Streaming subscription", 14.99, "expense", "Entertainment", 11),
    make("demo-9", "Pharmacy", 28.75, "expense", "Health", 13),
    make("demo-10", "Online course", 49, "expense", "Education", 18),
    make("demo-11", "Side project payment", 320, "income", "Freelance", 36),
    make("demo-12", "Weekend trip", 210, "expense", "Entertainment", 42),
    make("demo-13", "Supermarket", 94, "expense", "Food & dining", 68),
    make("demo-14", "Salary", 4050, "income", "Salary", 71),
    make("demo-15", "Home supplies", 75, "expense", "Other", 91),
  ];
}

export function toCsv(transactions: Transaction[]): string {
  const header = ["Date", "Title", "Type", "Category", "Amount", "Note"];
  const rows = transactions.map((item) => [
    item.date,
    item.title,
    item.type,
    item.category,
    item.amount.toFixed(2),
    item.note ?? "",
  ]);
  return [header, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(","))
    .join("\r\n");
}
