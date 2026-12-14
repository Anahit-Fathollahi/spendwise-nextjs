import { describe, expect, it } from "vitest";
import { formatCurrency, getCategoryTotals, getMonthlyTotals, toCsv } from "@/lib/finance";
import type { Transaction } from "@/types/finance";

const sample: Transaction[] = [
  { id: "1", title: "Pay", amount: 2000, type: "income", category: "Salary", date: "2026-12-01", createdAt: "2026-12-01T10:00:00.000Z" },
  { id: "2", title: "Rent", amount: 900, type: "expense", category: "Housing", date: "2026-12-02", createdAt: "2026-12-02T10:00:00.000Z" },
  { id: "3", title: "Coffee", amount: 12, type: "expense", category: "Food & dining", date: "2026-11-02", createdAt: "2026-11-02T10:00:00.000Z" },
];

describe("finance utilities", () => {
  it("calculates income and expense totals for a selected month", () => {
    expect(getMonthlyTotals(sample, "2026-12")).toEqual({ income: 2000, expense: 900 });
  });

  it("groups current-month expenses by category", () => {
    expect(getCategoryTotals(sample, "2026-12")).toEqual([{ name: "Housing", value: 900 }]);
  });

  it("formats USD values", () => {
    expect(formatCurrency(1250, "USD")).toBe("$1,250.00");
  });

  it("escapes CSV cells", () => {
    const result = toCsv([{ ...sample[0], title: 'Client "A"' }]);
    expect(result).toContain('"Client ""A"""');
  });
});
