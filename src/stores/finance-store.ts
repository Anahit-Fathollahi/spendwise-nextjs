import { create } from "zustand";
import type { AuthUser } from "@/types/auth";
import type { BudgetMap, CurrencyCode, FinanceData, ThemeMode, Transaction, TransactionInput } from "@/types/finance";
import { DEFAULT_BUDGETS, getDemoTransactions } from "@/lib/finance";
import { storeTheme } from "@/lib/theme";

export type SyncStatus = "idle" | "saving" | "saved" | "error";

interface FinanceStore {
  user: AuthUser | null;
  transactions: Transaction[];
  budgets: BudgetMap;
  theme: ThemeMode;
  currency: CurrencyCode;
  syncStatus: SyncStatus;
  syncError: string;
  hydrate: (user: AuthUser, data: FinanceData) => void;
  reset: () => void;
  addTransaction: (input: TransactionInput) => void;
  updateTransaction: (id: string, input: TransactionInput) => void;
  deleteTransaction: (id: string) => void;
  updateBudget: (category: keyof BudgetMap, amount: number) => void;
  setTheme: (theme: ThemeMode) => void;
  setCurrency: (currency: CurrencyCode) => void;
  clearTransactions: () => void;
  restoreDemoData: () => void;
}

const SYNC_DELAY_MS = 500;

let syncTimer: ReturnType<typeof setTimeout> | null = null;
let syncInFlight = false;
let syncQueued = false;

function setSyncStatus(syncStatus: SyncStatus, syncError = ""): void {
  useFinanceStore.setState({ syncStatus, syncError });
}

function scheduleSync(): void {
  if (typeof window === "undefined") return;
  setSyncStatus("saving");
  if (syncTimer) clearTimeout(syncTimer);
  syncTimer = setTimeout(() => {
    syncTimer = null;
    void flushFinanceSync();
  }, SYNC_DELAY_MS);
}

/**
 * Pushes the whole finance snapshot of the signed-in user to the server.
 * Requests are debounced and never overlap; a change made while a request is
 * in flight schedules one more run, so the last edit always wins.
 */
export async function flushFinanceSync(): Promise<void> {
  if (typeof window === "undefined") return;
  const state = useFinanceStore.getState();
  if (!state.user) return;

  if (syncTimer) {
    clearTimeout(syncTimer);
    syncTimer = null;
  }

  if (syncInFlight) {
    syncQueued = true;
    return;
  }

  syncInFlight = true;
  setSyncStatus("saving");

  try {
    const payload: FinanceData = {
      transactions: state.transactions,
      budgets: state.budgets,
      currency: state.currency,
    };
    const response = await fetch("/api/finance", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: true,
    });
    if (!response.ok) throw new Error(`Request failed with status ${response.status}`);
    setSyncStatus("saved");
  } catch (error) {
    setSyncStatus("error", error instanceof Error ? error.message : "Unknown error");
  } finally {
    syncInFlight = false;
    if (syncQueued) {
      syncQueued = false;
      scheduleSync();
    }
  }
}

export const useFinanceStore = create<FinanceStore>()((set) => ({
  user: null,
  transactions: [],
  budgets: { ...DEFAULT_BUDGETS },
  currency: "USD",
  theme: "light",
  syncStatus: "idle",
  syncError: "",
  hydrate: (user, data) => set({
    user,
    transactions: data.transactions,
    budgets: data.budgets,
    currency: data.currency,
    syncStatus: "idle",
    syncError: "",
  }),
  reset: () => set({
    user: null,
    transactions: [],
    budgets: { ...DEFAULT_BUDGETS },
    currency: "USD",
    syncStatus: "idle",
    syncError: "",
  }),
  addTransaction: (input) => {
    set((state) => ({
      transactions: [{ ...input, id: crypto.randomUUID(), createdAt: new Date().toISOString() }, ...state.transactions],
    }));
    scheduleSync();
  },
  updateTransaction: (id, input) => {
    set((state) => ({
      transactions: state.transactions.map((transaction) =>
        transaction.id === id ? { ...transaction, ...input } : transaction,
      ),
    }));
    scheduleSync();
  },
  deleteTransaction: (id) => {
    set((state) => ({
      transactions: state.transactions.filter((transaction) => transaction.id !== id),
    }));
    scheduleSync();
  },
  updateBudget: (category, amount) => {
    set((state) => ({
      budgets: { ...state.budgets, [category]: Math.max(0, amount) },
    }));
    scheduleSync();
  },
  setTheme: (theme) => {
    set({ theme });
    storeTheme(theme);
  },
  setCurrency: (currency) => {
    set({ currency });
    scheduleSync();
  },
  clearTransactions: () => {
    set({ transactions: [] });
    scheduleSync();
  },
  restoreDemoData: () => {
    set({ transactions: getDemoTransactions() });
    scheduleSync();
  },
}));
