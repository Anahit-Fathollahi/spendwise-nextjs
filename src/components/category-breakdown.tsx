"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { getCategoryTotals, formatCurrency } from "@/lib/finance";
import type { CurrencyCode, Transaction } from "@/types/finance";

const COLORS = ["#4ba982", "#77b9a2", "#e6ad76", "#8797c9", "#c18ec7", "#e28a78", "#83a8c9", "#b0b4a9"];

export function CategoryBreakdown({ transactions, currency }: { transactions: Transaction[]; currency: CurrencyCode }) {
  const data = getCategoryTotals(transactions);
  const total = data.reduce((sum, item) => sum + item.value, 0);
  return (
    <div className="category-breakdown">
      {data.length ? <>
        <div className="donut-wrap"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={data} dataKey="value" nameKey="name" innerRadius="68%" outerRadius="91%" paddingAngle={3} stroke="none">{data.map((item, index) => <Cell key={item.name} fill={COLORS[index % COLORS.length]} />)}</Pie><Tooltip formatter={(value) => formatCurrency(Number(value), currency)} contentStyle={{ background: "var(--surface-elevated)", border: "1px solid var(--border)", borderRadius: 10, color: "var(--text)" }} /></PieChart></ResponsiveContainer><div className="donut-center"><strong>{formatCurrency(total, currency)}</strong><span>Total spent</span></div></div>
        <div className="category-legend">{data.slice(0, 5).map((item, index) => <div className="legend-row" key={item.name}><span className="legend-dot" style={{ background: COLORS[index % COLORS.length] }} /><span className="legend-name">{item.name}</span><strong>{formatCurrency(item.value, currency)}</strong></div>)}</div>
      </> : <div className="chart-empty"><span>No expense data yet</span><small>Add a few expenses to see your breakdown.</small></div>}
    </div>
  );
}
