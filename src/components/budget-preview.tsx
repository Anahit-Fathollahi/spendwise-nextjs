"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { EXPENSE_CATEGORIES } from "@/types/finance";
import { formatCurrency, getCategoryTotals } from "@/lib/finance";
import { useFinanceStore } from "@/stores/finance-store";

export function BudgetPreview() {
  const transactions = useFinanceStore((state) => state.transactions);
  const budgets = useFinanceStore((state) => state.budgets);
  const currency = useFinanceStore((state) => state.currency);
  const spent = getCategoryTotals(transactions);
  const spentByCategory = new Map(spent.map((item) => [item.name, item.value]));
  const items = EXPENSE_CATEGORIES.map((category) => ({ category, amount: spentByCategory.get(category) ?? 0, budget: budgets[category] })).filter((item) => item.budget > 0).sort((a, b) => (b.amount / b.budget) - (a.amount / a.budget)).slice(0, 4);

  return (
    <section className="panel budget-preview-panel">
      <div className="panel-heading"><div><span className="eyebrow">STAY ON TRACK</span><h2>Budget check-in</h2></div><Link href="/budgets" className="text-link">View budgets <ArrowUpRight size={14} /></Link></div>
      <div className="budget-preview-list">{items.map((item) => {
        const percent = Math.min(100, item.amount / item.budget * 100);
        return <div className="budget-preview-item" key={item.category}><div className="budget-label-row"><span>{item.category}</span><span>{formatCurrency(item.amount, currency)} <i>of</i> {formatCurrency(item.budget, currency)}</span></div><div className="progress-track"><div className={`progress-fill ${percent >= 100 ? "progress-over" : ""}`} style={{ width: `${percent}%` }} /></div></div>;
      })}</div>
    </section>
  );
}
