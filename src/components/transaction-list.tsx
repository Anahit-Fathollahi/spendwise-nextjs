"use client";

import { Pencil, Trash2, Wallet } from "lucide-react";
import type { Transaction } from "@/types/finance";
import { formatCurrency, formatShortDate } from "@/lib/finance";
import { useFinanceStore } from "@/stores/finance-store";

const categoryIcons: Record<string, string> = {
  Housing: "⌂", "Food & dining": "⌁", Transport: "↗", Shopping: "◇", Health: "+",
  Entertainment: "♫", Education: "✳", Salary: "$", Freelance: "✦", Investment: "↗", "Other income": "＋", Other: "○",
};

interface Props {
  transactions: Transaction[];
  onEdit?: (transaction: Transaction) => void;
  compact?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
}

export function TransactionList({ transactions, onEdit, compact = false, emptyTitle = "No transactions yet", emptyDescription = "Add your first transaction to start tracking your money." }: Props) {
  const currency = useFinanceStore((state) => state.currency);
  const deleteTransaction = useFinanceStore((state) => state.deleteTransaction);

  if (!transactions.length) {
    return <div className="empty-state"><div className="empty-icon"><Wallet size={22} /></div><strong>{emptyTitle}</strong><p>{emptyDescription}</p></div>;
  }

  return (
    <div className={`transaction-list ${compact ? "transaction-list-compact" : ""}`}>
      {transactions.map((transaction) => (
        <div className="transaction-row" key={transaction.id}>
          <div className={`transaction-icon ${transaction.type === "income" ? "transaction-icon-income" : "transaction-icon-expense"}`}><span>{categoryIcons[transaction.category] ?? "•"}</span></div>
          <div className="transaction-main"><strong>{transaction.title}</strong><span>{transaction.category} <i>·</i> {formatShortDate(transaction.date)}</span></div>
          <div className={`transaction-amount ${transaction.type === "income" ? "amount-positive" : ""}`}>{transaction.type === "income" ? "+" : "−"}{formatCurrency(transaction.amount, currency)}</div>
          {!compact && <div className="transaction-actions"><button className="icon-button small-icon" onClick={() => onEdit?.(transaction)} aria-label={`Edit ${transaction.title}`}><Pencil size={15} /></button><button className="icon-button small-icon danger-hover" onClick={() => { if (window.confirm(`Delete “${transaction.title}”?`)) deleteTransaction(transaction.id); }} aria-label={`Delete ${transaction.title}`}><Trash2 size={15} /></button></div>}
        </div>
      ))}
    </div>
  );
}
