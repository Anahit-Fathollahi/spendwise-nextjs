import type { FinanceData } from "@/types/finance";
import { DEFAULT_BUDGETS } from "@/lib/finance";
import { readDatabase, updateDatabase } from "@/lib/server/db";

export async function getUserFinanceData(userId: string): Promise<FinanceData> {
  const database = await readDatabase();
  const record = database.data[userId];

  if (!record) {
    return { transactions: [], budgets: { ...DEFAULT_BUDGETS }, currency: "USD" };
  }

  return {
    transactions: record.transactions,
    budgets: record.budgets,
    currency: record.currency,
  };
}

export async function saveUserFinanceData(userId: string, data: FinanceData): Promise<FinanceData> {
  return updateDatabase((database) => {
    const record = {
      transactions: data.transactions,
      budgets: data.budgets,
      currency: data.currency,
      updatedAt: new Date().toISOString(),
    };
    database.data[userId] = record;

    return {
      transactions: record.transactions,
      budgets: record.budgets,
      currency: record.currency,
    };
  });
}
