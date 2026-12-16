"use client";

import { useMemo, useState } from "react";
import { Download, Plus, Search, SlidersHorizontal } from "lucide-react";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, type Transaction } from "@/types/finance";
import { useFinanceStore } from "@/stores/finance-store";
import { TransactionDialog } from "@/components/transaction-dialog";
import { TransactionList } from "@/components/transaction-list";
import { formatCurrency, toCsv } from "@/lib/finance";

export default function TransactionsPage() {
  const transactions = useFinanceStore((state) => state.transactions);
  const currency = useFinanceStore((state) => state.currency);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");
  const [category, setCategory] = useState("all");
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const filtered = useMemo(() => [...transactions]
    .filter((item) => type === "all" || item.type === type)
    .filter((item) => category === "all" || item.category === category)
    .filter((item) => `${item.title} ${item.category} ${item.note ?? ""}`.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)), [transactions, type, category, search]);
  const total = filtered.reduce((sum, item) => sum + (item.type === "income" ? item.amount : -item.amount), 0);

  function exportCsv() {
    const blob = new Blob(["\uFEFF", toCsv(filtered)], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "spendwise-transactions.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function openEdit(transaction: Transaction) { setEditing(transaction); setDialogOpen(true); }
  function closeDialog() { setDialogOpen(false); setEditing(null); }

  return (
    <div className="content-page">
      <section className="page-intro-row"><div><span className="eyebrow">YOUR MONEY STORY</span><h2>All transactions</h2><p>A clear view of every move your money makes.</p></div><div className="intro-actions"><button className="button button-secondary" onClick={exportCsv} disabled={!filtered.length}><Download size={16} /> Export CSV</button><button className="button button-primary" onClick={() => { setEditing(null); setDialogOpen(true); }}><Plus size={17} /> Add new</button></div></section>
      <section className="transaction-summary-strip"><div><span>Showing</span><strong>{filtered.length} transactions</strong></div><div><span>Net amount</span><strong className={total >= 0 ? "amount-positive" : "amount-negative"}>{formatCurrency(total, currency)}</strong></div><div><span>Total records</span><strong>{transactions.length}</strong></div></section>
      <section className="panel transactions-panel"><div className="filter-toolbar"><div className="search-box"><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search transactions..." aria-label="Search transactions" /></div><div className="filter-controls"><label className="select-wrap"><SlidersHorizontal size={15} /><select aria-label="Filter by type" value={type} onChange={(event) => setType(event.target.value)}><option value="all">All types</option><option value="income">Income</option><option value="expense">Expenses</option></select></label><label className="select-wrap"><select aria-label="Filter by category" value={category} onChange={(event) => setCategory(event.target.value)}><option value="all">All categories</option><optgroup label="Expenses">{EXPENSE_CATEGORIES.map((item) => <option key={item}>{item}</option>)}</optgroup><optgroup label="Income">{INCOME_CATEGORIES.map((item) => <option key={item}>{item}</option>)}</optgroup></select></label></div></div><div className="table-heading"><span>TRANSACTION</span><span>AMOUNT</span><span>ACTIONS</span></div><TransactionList transactions={filtered} onEdit={openEdit} emptyTitle="No matching transactions" emptyDescription="Try changing your filters or add a new transaction." /></section>
      <p className="privacy-hint">Your transactions are saved to your Spendwise account on this server — only you can see them.</p>
      <TransactionDialog open={dialogOpen} onClose={closeDialog} transaction={editing} />
    </div>
  );
}
