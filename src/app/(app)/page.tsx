"use client";

import Link from "next/link";
import { ArrowDownLeft, ArrowUpRight, PiggyBank, Plus, Sparkles, Wallet } from "lucide-react";
import { useMemo, useState } from "react";
import { useFinanceStore } from "@/stores/finance-store";
import { getMonthlyTotals, formatCurrency, monthLabel, monthKey } from "@/lib/finance";
import { StatCard } from "@/components/stat-card";
import { CashFlowChart } from "@/components/cash-flow-chart";
import { CategoryBreakdown } from "@/components/category-breakdown";
import { TransactionList } from "@/components/transaction-list";
import { BudgetPreview } from "@/components/budget-preview";
import { TransactionDialog } from "@/components/transaction-dialog";

export default function DashboardPage() {
  const transactions = useFinanceStore((state) => state.transactions);
  const currency = useFinanceStore((state) => state.currency);
  const user = useFinanceStore((state) => state.user);
  const [dialogOpen, setDialogOpen] = useState(false);
  const today = new Date();
  const month = monthKey(today);
  const totals = useMemo(() => getMonthlyTotals(transactions, month), [transactions, month]);
  const balance = transactions.reduce((sum, item) => sum + (item.type === "income" ? item.amount : -item.amount), 0);
  const savings = totals.income > 0 ? Math.max(0, (totals.income - totals.expense) / totals.income * 100) : 0;
  const recent = [...transactions].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)).slice(0, 5);
  const hour = today.getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const firstName = user?.name.trim().split(/\s+/)[0] || "there";

  return (
    <div className="dashboard-page">
      <section className="welcome-row"><div><div className="welcome-eyebrow"><Sparkles size={14} /> YOUR FINANCIAL SNAPSHOT</div><h2>{greeting}, {firstName} <span>✦</span></h2><p>Here’s what’s happening with your money this month.</p></div><button className="button button-primary welcome-add" onClick={() => setDialogOpen(true)}><Plus size={17} /> Add transaction</button></section>
      <section className="stats-grid" aria-label="Monthly financial summary">
        <StatCard label="Total balance" value={formatCurrency(balance, currency)} detail="Across all transactions" icon={Wallet} tone="green" footnote="All time" />
        <StatCard label="Income this month" value={formatCurrency(totals.income, currency)} detail="Money coming in" icon={ArrowDownLeft} tone="blue" footnote={monthLabel(month)} />
        <StatCard label="Expenses this month" value={formatCurrency(totals.expense, currency)} detail="Money going out" icon={ArrowUpRight} tone="orange" footnote={monthLabel(month)} />
        <StatCard label="Savings rate" value={`${savings.toFixed(0)}%`} detail="Of this month’s income" icon={PiggyBank} tone="violet" footnote={totals.income ? "Keep it up" : "Add income to begin"} />
      </section>
      <section className="main-grid">
        <div className="panel cashflow-panel"><div className="panel-heading"><div><span className="eyebrow">YOUR MONEY MOVEMENT</span><h2>Cash flow</h2><p>Income vs. expenses over the last 6 months</p></div><div className="chart-legend"><span><i className="legend-income" /> Income</span><span><i className="legend-expense" /> Expenses</span></div></div><CashFlowChart transactions={transactions} currency={currency} /></div>
        <div className="panel category-panel"><div className="panel-heading"><div><span className="eyebrow">WHERE IT GOES</span><h2>Spending breakdown</h2><p>{monthLabel(month)}</p></div></div><CategoryBreakdown transactions={transactions} currency={currency} /></div>
      </section>
      <section className="lower-grid">
        <div className="panel recent-panel"><div className="panel-heading"><div><span className="eyebrow">THE LATEST</span><h2>Recent transactions</h2></div><Link href="/transactions" className="text-link">View all <ArrowUpRight size={14} /></Link></div><TransactionList transactions={recent} compact emptyTitle="A fresh start" emptyDescription="Add your first income or expense to see it here." /></div>
        <BudgetPreview />
      </section>
      <div className="dashboard-note"><div className="note-mark"><Sparkles size={16} /></div><p><strong>A little awareness goes a long way.</strong> Spendwise keeps your finances simple, so you can focus on what matters.</p><span>YOU’VE GOT THIS</span></div>
      <TransactionDialog open={dialogOpen} onClose={() => setDialogOpen(false)} />
    </div>
  );
}
