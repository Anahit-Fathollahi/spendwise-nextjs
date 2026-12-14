"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { getSixMonthTrend, formatCurrency } from "@/lib/finance";
import type { Transaction, CurrencyCode } from "@/types/finance";

export function CashFlowChart({ transactions, currency }: { transactions: Transaction[]; currency: CurrencyCode }) {
  const data = getSixMonthTrend(transactions);
  return (
    <div className="chart-wrap">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 8, left: -18, bottom: 0 }}>
          <defs>
            <linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#35a77a" stopOpacity={0.19} /><stop offset="95%" stopColor="#35a77a" stopOpacity={0} /></linearGradient>
            <linearGradient id="expenseFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#ed9b66" stopOpacity={0.15} /><stop offset="95%" stopColor="#ed9b66" stopOpacity={0} /></linearGradient>
          </defs>
          <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="4 5" vertical={false} />
          <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "var(--muted)", fontSize: 11 }} dy={10} />
          <YAxis axisLine={false} tickLine={false} tick={{ fill: "var(--muted)", fontSize: 10 }} tickFormatter={(value: number) => value >= 1000 ? `$${(value / 1000).toFixed(1)}k` : `$${value}`} />
          <Tooltip contentStyle={{ background: "var(--surface-elevated)", border: "1px solid var(--border)", borderRadius: 12, color: "var(--text)", boxShadow: "var(--shadow-soft)" }} formatter={(value) => formatCurrency(Number(value), currency)} labelStyle={{ color: "var(--muted)", marginBottom: 5 }} />
          <Area type="monotone" dataKey="income" name="Income" stroke="#35a77a" strokeWidth={2.5} fill="url(#incomeFill)" activeDot={{ r: 5, strokeWidth: 0 }} />
          <Area type="monotone" dataKey="expenses" name="Expenses" stroke="#ed9b66" strokeWidth={2.5} fill="url(#expenseFill)" activeDot={{ r: 5, strokeWidth: 0 }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
