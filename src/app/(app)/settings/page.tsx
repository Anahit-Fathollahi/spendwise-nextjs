"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Download, LogOut, Moon, Sun, Trash2, UserRound } from "lucide-react";
import { flushFinanceSync, useFinanceStore } from "@/stores/finance-store";
import { toCsv } from "@/lib/finance";
import type { CurrencyCode, ThemeMode } from "@/types/finance";

export default function SettingsPage() {
  const router = useRouter();
  const user = useFinanceStore((state) => state.user);
  const theme = useFinanceStore((state) => state.theme);
  const setTheme = useFinanceStore((state) => state.setTheme);
  const currency = useFinanceStore((state) => state.currency);
  const setCurrency = useFinanceStore((state) => state.setCurrency);
  const transactions = useFinanceStore((state) => state.transactions);
  const clearTransactions = useFinanceStore((state) => state.clearTransactions);
  const restoreDemoData = useFinanceStore((state) => state.restoreDemoData);
  const [notice, setNotice] = useState("");
  const [signingOut, setSigningOut] = useState(false);

  function exportBackup() {
    const blob = new Blob([JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), transactions }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "spendwise-backup.json";
    anchor.click();
    URL.revokeObjectURL(url);
    setNotice("Your backup is ready.");
  }

  function exportCsv() {
    const blob = new Blob(["\uFEFF", toCsv(transactions)], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "spendwise-transactions.csv";
    anchor.click();
    URL.revokeObjectURL(url);
    setNotice("Your CSV export is ready.");
  }

  async function signOut() {
    setSigningOut(true);
    try {
      await flushFinanceSync();
      await fetch("/api/auth/logout", { method: "POST" });
      useFinanceStore.getState().reset();
      router.replace("/login");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <div className="content-page settings-page">
      <section className="page-intro-row"><div><span className="eyebrow">YOUR PREFERENCES</span><h2>Make it yours</h2><p>A few small choices to make your money space feel right.</p></div></section>
      <section className="panel settings-panel"><div className="settings-section-heading"><div><span className="settings-icon"><UserRound size={18} /></span><div><h3>Account</h3><p>The account this workspace belongs to.</p></div></div></div><div className="data-actions"><div><strong>{user?.name}</strong><small>{user?.email}</small></div><div className="data-action-buttons"><button className="button button-secondary" onClick={signOut} disabled={signingOut}><LogOut size={15} /> {signingOut ? "Signing out..." : "Sign out"}</button></div></div></section>
      <section className="panel settings-panel"><div className="settings-section-heading"><div><span className="settings-icon"><Sun size={18} /></span><div><h3>Appearance</h3><p>Choose the look that feels comfortable.</p></div></div></div><div className="settings-options"><button className={`appearance-option ${theme === "light" ? "selected" : ""}`} onClick={() => setTheme("light" as ThemeMode)}><span className="appearance-preview preview-light"><Sun size={20} /></span><span><strong>Light mode</strong><small>Bright, airy and clear</small></span>{theme === "light" && <Check size={17} className="selected-check" />}</button><button className={`appearance-option ${theme === "dark" ? "selected" : ""}`} onClick={() => setTheme("dark" as ThemeMode)}><span className="appearance-preview preview-dark"><Moon size={20} /></span><span><strong>Dark mode</strong><small>Easy on the eyes</small></span>{theme === "dark" && <Check size={17} className="selected-check" />}</button></div></section>
      <section className="panel settings-panel"><div className="settings-section-heading"><div><span className="settings-icon"><span className="currency-sign">$</span></span><div><h3>Currency</h3><p>Choose how amounts are displayed across Spendwise.</p></div></div></div><div className="currency-settings"><label htmlFor="currency">Display currency</label><select id="currency" value={currency} onChange={(event) => setCurrency(event.target.value as CurrencyCode)}><option value="USD">USD — US Dollar ($)</option><option value="EUR">EUR — Euro (€)</option><option value="GBP">GBP — British Pound (£)</option></select><small>This changes display formatting only. It does not convert transaction amounts or exchange rates.</small></div></section>
      <section className="panel settings-panel"><div className="settings-section-heading"><div><span className="settings-icon"><Download size={18} /></span><div><h3>Your data</h3><p>Keep a copy of your transactions whenever you need one.</p></div></div></div><div className="data-actions"><div><strong>{transactions.length} transactions stored</strong><small>Saved to your account on this server.</small></div><div className="data-action-buttons"><button className="button button-secondary" onClick={exportCsv}>Export CSV</button><button className="button button-secondary" onClick={exportBackup}>Download backup</button></div></div></section>
      <section className="panel settings-panel danger-zone"><div className="settings-section-heading"><div><span className="settings-icon danger-settings-icon"><Trash2 size={18} /></span><div><h3>Reset demo data</h3><p>Remove your current transactions or restore the sample set.</p></div></div></div><div className="data-actions"><div><strong>Start fresh</strong><small>This affects the data saved to your account.</small></div><div className="data-action-buttons"><button className="button button-ghost danger-button" onClick={() => { if (window.confirm("Delete all transactions from your account?")) { clearTransactions(); setNotice("All transactions were removed."); } }}>Clear transactions</button><button className="button button-secondary" onClick={() => { if (window.confirm("Replace your transactions with the sample demo data?")) { restoreDemoData(); setNotice("Demo transactions restored."); } }}>Restore sample data</button></div></div></section>
      {notice && <p className="settings-notice" role="status">{notice}</p>}
      <p className="privacy-hint">Spendwise saves your data on this server, tied to your account. Signed-in users can only see their own transactions.</p>
    </div>
  );
}
