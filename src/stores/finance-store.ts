import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { BudgetMap, CurrencyCode, ThemeMode, Transaction, TransactionInput } from "@/types/finance";
import { DEFAULT_BUDGETS, getDemoTransactions } from "@/lib/finance";

interface FinanceStore {
  transactions: Transaction[];
  budgets: BudgetMap;
  theme: ThemeMode;
  currency: CurrencyCode;
  hasHydrated: boolean;
  setHasHydrated: (value: boolean) => void;
  addTransaction: (input: TransactionInput) => void;
  updateTransaction: (id: string, input: TransactionInput) => void;
  deleteTransaction: (id: string) => void;
  updateBudget: (category: keyof BudgetMap, amount: number) => void;
  setTheme: (theme: ThemeMode) => void;
  setCurrency: (currency: CurrencyCode) => void;
  clearTransactions: () => void;
  restoreDemoData: () => void;
}

export const useFinanceStore = create<FinanceStore>()(
  persist(
    (set) => ({
      transactions: getDemoTransactions(),
      budgets: DEFAULT_BUDGETS,
      theme: "light",
      currency: "USD",
      hasHydrated: false,
      setHasHydrated: (value) => set({ hasHydrated: value }),
      addTransaction: (input) => set((state) => ({
        transactions: [{ ...input, id: crypto.randomUUID(), createdAt: new Date().toISOString() }, ...state.transactions],
      })),
      updateTransaction: (id, input) => set((state) => ({
        transactions: state.transactions.map((transaction) =>
          transaction.id === id ? { ...transaction, ...input } : transaction,
        ),
      })),
      deleteTransaction: (id) => set((state) => ({
        transactions: state.transactions.filter((transaction) => transaction.id !== id),
      })),
      updateBudget: (category, amount) => set((state) => ({
        budgets: { ...state.budgets, [category]: Math.max(0, amount) },
      })),
      setTheme: (theme) => set({ theme }),
      setCurrency: (currency) => set({ currency }),
      clearTransactions: () => set({ transactions: [] }),
      restoreDemoData: () => set({ transactions: getDemoTransactions() }),
    }),
    {
      name: "spendwise-finance-v1",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (state) => ({
        transactions: state.transactions,
        budgets: state.budgets,
        theme: state.theme,
        currency: state.currency,
      }),
      onRehydrateStorage: () => (state) => state?.setHasHydrated(true),
    },
  ),
);
