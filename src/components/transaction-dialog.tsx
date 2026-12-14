"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { X, ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, type Transaction } from "@/types/finance";
import { localDateString } from "@/lib/finance";
import { transactionSchema } from "@/lib/validation";
import { useFinanceStore } from "@/stores/finance-store";

interface Props {
  open: boolean;
  onClose: () => void;
  transaction?: Transaction | null;
}

export function TransactionDialog({ open, onClose, transaction }: Props) {
  const addTransaction = useFinanceStore((state) => state.addTransaction);
  const updateTransaction = useFinanceStore((state) => state.updateTransaction);
  const currency = useFinanceStore((state) => state.currency);
  const [type, setType] = useState<"income" | "expense">("expense");
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<string>(EXPENSE_CATEGORIES[0]);
  const [date, setDate] = useState(localDateString());
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const categories = useMemo(() => type === "expense" ? EXPENSE_CATEGORIES : INCOME_CATEGORIES, [type]);

  useEffect(() => {
    if (!open) return;
    setType(transaction?.type ?? "expense");
    setTitle(transaction?.title ?? "");
    setAmount(transaction ? String(transaction.amount) : "");
    setCategory(transaction?.category ?? EXPENSE_CATEGORIES[0]);
    setDate(transaction?.date ?? localDateString());
    setNote(transaction?.note ?? "");
    setError("");
  }, [open, transaction]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = transactionSchema.safeParse({
      title,
      amount: Number(amount),
      type,
      category,
      date,
      note: note.trim(),
    });
    if (!result.success) {
      setError(result.error.issues[0]?.message ?? "Check your information and try again.");
      return;
    }
    if (transaction) updateTransaction(transaction.id, result.data);
    else addTransaction(result.data);
    onClose();
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="transaction-dialog-title">
        <div className="modal-heading">
          <div><span className="eyebrow">YOUR MONEY, YOUR WAY</span><h2 id="transaction-dialog-title">{transaction ? "Edit transaction" : "Add a transaction"}</h2><p>Keep your financial picture up to date.</p></div>
          <button className="icon-button" onClick={onClose} aria-label="Close dialog"><X size={19} /></button>
        </div>
        <form onSubmit={handleSubmit} className="transaction-form">
          <div className="type-switch" role="group" aria-label="Transaction type">
            <button type="button" className={type === "expense" ? "type-option type-expense active" : "type-option"} onClick={() => { setType("expense"); setCategory(EXPENSE_CATEGORIES[0]); }}><ArrowUpRight size={16} /> Expense</button>
            <button type="button" className={type === "income" ? "type-option type-income active" : "type-option"} onClick={() => { setType("income"); setCategory(INCOME_CATEGORIES[0]); }}><ArrowDownLeft size={16} /> Income</button>
          </div>
          <label className="form-field"><span>What was it for?</span><input autoFocus required value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Weekly groceries" maxLength={60} /></label>
          <div className="form-grid">
            <label className="form-field"><span>Amount ({currency})</span><div className="amount-input"><span>{currency === "USD" ? "$" : currency === "EUR" ? "€" : "£"}</span><input required type="number" min="0.01" step="0.01" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="0.00" /></div></label>
            <label className="form-field"><span>Date</span><input required type="date" value={date} onChange={(event) => setDate(event.target.value)} /></label>
          </div>
          <label className="form-field"><span>Category</span><select value={category} onChange={(event) => setCategory(event.target.value)}>{categories.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
          <label className="form-field"><span>Note <em>Optional</em></span><textarea rows={2} value={note} onChange={(event) => setNote(event.target.value)} placeholder="Add a little context..." maxLength={180} /></label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="modal-actions"><button type="button" className="button button-ghost" onClick={onClose}>Cancel</button><button type="submit" className="button button-primary">{transaction ? "Save changes" : "Save transaction"}</button></div>
        </form>
      </section>
    </div>
  );
}
