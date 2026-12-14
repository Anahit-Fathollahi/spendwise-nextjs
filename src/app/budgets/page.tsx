"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, PiggyBank, Save, Sparkles } from "lucide-react";
import { EXPENSE_CATEGORIES } from "@/types/finance";
import { useFinanceStore } from "@/stores/finance-store";
import { formatCurrency, getCategoryTotals, getMonthlyTotals, monthKey, monthLabel } from "@/lib/finance";

const categoryColors = ["#4ba982", "#e6ad76", "#8797c9", "#c18ec7", "#e28a78", "#83a8c9", "#9ba87c", "#b0b4a9"];

export default function BudgetsPage() {
  const transactions = useFinanceStore((state) => state.transactions);
  const budgets = useFinanceStore((state) => state.budgets);
  const updateBudget = useFinanceStore((state) => state.updateBudget);
  const currency = useFinanceStore((state) => state.currency);
  const month = monthKey(new Date());
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const totals = getMonthlyTotals(transactions, month);
  const categoryTotals = useMemo(() => new Map(getCategoryTotals(transactions, month).map((item) => [item.name, item.value])), [transactions, month]);
  const totalBudget = Object.values(budgets).reduce((sum, value) => sum + value, 0);
  const remaining = totalBudget - totals.expense;

  function saveBudget(category: (typeof EXPENSE_CATEGORIES)[number]) {
    const parsed = Number(drafts[category]);
    if (Number.isFinite(parsed) && parsed >= 0) updateBudget(category, parsed);
    setDrafts((current) => { const next = { ...current }; delete next[category]; return next; });
  }

  return (
    <div className="content-page">
      <section className="page-intro-row"><div><span className="eyebrow">PLAN WITH PURPOSE</span><h2>Your monthly budgets</h2><p>Give your spending a gentle boundary, not a hard limit.</p></div><div className="month-pill"><span className="online-dot" /> {monthLabel(month)}</div></section>
      <section className="budget-hero-grid"><article className="budget-hero-card"><div className="budget-hero-icon"><PiggyBank size={20} /></div><span>Monthly budget</span><strong>{formatCurrency(totalBudget, currency)}</strong><small>Across {EXPENSE_CATEGORIES.length} categories</small></article><article className="budget-hero-card budget-hero-spent"><div className="budget-hero-icon"><ArrowUpRight size={20} /></div><span>Spent this month</span><strong>{formatCurrency(totals.expense, currency)}</strong><small>{totalBudget ? `${Math.round(totals.expense / totalBudget * 100)}% of your plan` : "Set a budget to begin"}</small></article><article className="budget-hero-card budget-hero-left"><div className="budget-hero-icon"><Sparkles size={20} /></div><span>Budget remaining</span><strong>{formatCurrency(remaining, currency)}</strong><small>{remaining >= 0 ? "You are within your plan" : "You are over your plan"}</small></article></section>
      <section className="panel budget-editor-panel"><div className="panel-heading"><div><span className="eyebrow">CATEGORY PLANNER</span><h2>Set your limits</h2><p>Adjust each category to match your priorities.</p></div></div><div className="budget-editor-list">{EXPENSE_CATEGORIES.map((category, index) => {
        const spent = categoryTotals.get(category) ?? 0;
        const budget = budgets[category];
        const pct = budget > 0 ? Math.min(100, spent / budget * 100) : spent > 0 ? 100 : 0;
        const over = spent > budget;
        return <div className="budget-editor-row" key={category}><div className="budget-category-icon" style={{ background: `${categoryColors[index]}22`, color: categoryColors[index] }}>{category.slice(0, 1)}</div><div className="budget-category-main"><div className="budget-category-title"><strong>{category}</strong><span>{formatCurrency(spent, currency)} <i>spent</i></span></div><div className="progress-track"><div className={`progress-fill ${over ? "progress-over" : ""}`} style={{ width: `${pct}%`, background: over ? "#df806d" : categoryColors[index] }} /></div><small>{budget > 0 ? `${formatCurrency(Math.max(0, budget - spent), currency)} remaining` : "No budget set"}</small></div><div className="budget-edit-input"><span>{currency === "USD" ? "$" : currency === "EUR" ? "€" : "£"}</span><input aria-label={`${category} monthly budget`} type="number" min="0" step="1" value={drafts[category] ?? String(budget)} onChange={(event) => setDrafts((current) => ({ ...current, [category]: event.target.value }))} onKeyDown={(event) => { if (event.key === "Enter") saveBudget(category); }} /><button className="icon-button save-budget" aria-label={`Save ${category} budget`} onClick={() => saveBudget(category)} disabled={drafts[category] === undefined || drafts[category] === String(budget)}><Save size={16} /></button></div></div>;
      })}</div></section>
      <div className="budget-tip"><Sparkles size={17} /><p><strong>Make room for real life.</strong> Budgets are guides. Adjust them as your priorities change.</p></div>
    </div>
  );
}
