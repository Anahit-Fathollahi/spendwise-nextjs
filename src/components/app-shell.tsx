"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  ArrowUpRight, ChartNoAxesCombined, ChevronDown, LayoutDashboard,
  Menu, Moon, Plus, Settings, Sun, Wallet, X, PiggyBank, ArrowLeftRight,
} from "lucide-react";
import { useFinanceStore } from "@/stores/finance-store";
import { TransactionDialog } from "@/components/transaction-dialog";

const navigation = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/transactions", label: "Transactions", icon: ArrowLeftRight },
  { href: "/budgets", label: "Budgets", icon: PiggyBank },
];

const pageTitles: Record<string, { title: string; subtitle: string }> = {
  "/": { title: "Overview", subtitle: "Your money, at a glance." },
  "/transactions": { title: "Transactions", subtitle: "Track every dollar coming in and going out." },
  "/budgets": { title: "Budgets", subtitle: "Give every dollar a thoughtful plan." },
  "/settings": { title: "Settings", subtitle: "Make Spendwise feel like yours." },
};

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const theme = useFinanceStore((state) => state.theme);
  const hasHydrated = useFinanceStore((state) => state.hasHydrated);
  const setTheme = useFinanceStore((state) => state.setTheme);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  useEffect(() => setMobileOpen(false), [pathname]);

  if (!hasHydrated) {
    return (
      <div className="loading-screen">
        <div className="loading-mark"><Wallet size={23} /></div>
        <div className="loading-name">spendwise</div>
        <div className="loading-line" />
      </div>
    );
  }

  const page = pageTitles[pathname] ?? pageTitles["/"];

  return (
    <div className="app-layout">
      {mobileOpen && <button className="mobile-scrim" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <div className="brand-row">
          <div className="brand-mark"><Wallet size={21} strokeWidth={2.2} /></div>
          <span className="brand-name">spendwise<span>.</span></span>
          <button className="mobile-close icon-button" aria-label="Close menu" onClick={() => setMobileOpen(false)}><X size={19} /></button>
        </div>
        <div className="workspace-switcher">
          <div className="workspace-avatar">A</div>
          <div className="workspace-copy"><strong>Personal space</strong><span>Free plan</span></div>
          <ChevronDown size={16} className="muted-icon" />
        </div>
        <div className="nav-caption">WORKSPACE</div>
        <nav className="side-nav" aria-label="Main navigation">
          {navigation.map((item) => {
            const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link className={`nav-link ${active ? "nav-link-active" : ""}`} href={item.href} key={item.href}>
                <Icon size={18} strokeWidth={1.9} /><span>{item.label}</span>
                {item.href === "/" && active ? <span className="nav-indicator" /> : null}
              </Link>
            );
          })}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <div className="tip-icon"><ChartNoAxesCombined size={17} /></div>
            <strong>Small steps add up.</strong>
            <p>A little awareness today makes a big difference tomorrow.</p>
            <Link href="/budgets">Explore budgets <ArrowUpRight size={13} /></Link>
          </div>
          <Link className={`nav-link ${pathname === "/settings" ? "nav-link-active" : ""}`} href="/settings">
            <Settings size={18} /><span>Settings</span>
          </Link>
          <div className="sidebar-footer"><span className="online-dot" /> All data saved on this device</div>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div className="topbar-left">
            <button className="mobile-menu icon-button" aria-label="Open menu" onClick={() => setMobileOpen(true)}><Menu size={20} /></button>
            <div><h1>{page.title}</h1><p>{page.subtitle}</p></div>
          </div>
          <div className="topbar-actions">
            <button className="icon-button theme-toggle" onClick={() => setTheme(theme === "light" ? "dark" : "light")} aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`} title="Toggle theme">
              {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
            </button>
            <button className="button button-primary top-add" onClick={() => setDialogOpen(true)}><Plus size={17} /> Add transaction</button>
            <div className="profile-avatar" title="Personal account">A</div>
          </div>
        </header>
        <div className="page-content">{children}</div>
        <footer className="app-footer"><span>Made for mindful money habits.</span><span>Spendwise © {new Date().getFullYear()}</span></footer>
      </main>
      <TransactionDialog open={dialogOpen} onClose={() => setDialogOpen(false)} />
    </div>
  );
}
