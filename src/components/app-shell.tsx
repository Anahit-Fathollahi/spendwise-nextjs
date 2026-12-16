"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  ArrowUpRight, ChartNoAxesCombined, ChevronDown, LayoutDashboard, LogOut,
  Menu, Moon, Plus, Settings, Sun, Wallet, X, PiggyBank, ArrowLeftRight,
} from "lucide-react";
import type { AuthUser } from "@/types/auth";
import { flushFinanceSync, useFinanceStore } from "@/stores/finance-store";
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

export function AppShell({ children, user }: { children: ReactNode; user: AuthUser }) {
  const pathname = usePathname();
  const router = useRouter();
  const theme = useFinanceStore((state) => state.theme);
  const setTheme = useFinanceStore((state) => state.setTheme);
  const syncStatus = useFinanceStore((state) => state.syncStatus);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const initial = (user.name.trim().slice(0, 1) || user.email.slice(0, 1) || "S").toUpperCase();

  useEffect(() => setMobileOpen(false), [pathname]);
  useEffect(() => setProfileOpen(false), [pathname]);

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

  const syncLabel = syncStatus === "saving"
    ? "Saving changes..."
    : syncStatus === "error"
      ? "Couldn't save your changes"
      : "Synced with your account";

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
          <div className="workspace-avatar">{initial}</div>
          <div className="workspace-copy"><strong title={user.name}>{user.name}</strong><span title={user.email}>{user.email}</span></div>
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
          <button className="nav-link sidebar-signout" onClick={signOut} disabled={signingOut}>
            <LogOut size={18} /><span>{signingOut ? "Signing out..." : "Sign out"}</span>
          </button>
          <div className="sidebar-footer">
            <span className={`online-dot ${syncStatus === "error" ? "online-dot-error" : ""}`} /> {syncLabel}
            {syncStatus === "error" ? <button className="sync-retry" onClick={() => { void flushFinanceSync(); }}>Retry</button> : null}
          </div>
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
            <div className="profile-menu">
              <button className="profile-avatar profile-trigger" onClick={() => setProfileOpen((open) => !open)} aria-haspopup="menu" aria-expanded={profileOpen} title={`${user.name} — account menu`}>{initial}</button>
              {profileOpen ? (
                <>
                  <button className="profile-scrim" aria-label="Close account menu" onClick={() => setProfileOpen(false)} />
                  <div className="profile-dropdown" role="menu">
                    <div className="profile-dropdown-head"><strong>{user.name}</strong><span>{user.email}</span></div>
                    <Link href="/settings" className="profile-menu-item" role="menuitem" onClick={() => setProfileOpen(false)}><Settings size={15} /> Settings</Link>
                    <button className="profile-menu-item profile-menu-danger" role="menuitem" onClick={signOut} disabled={signingOut}><LogOut size={15} /> {signingOut ? "Signing out..." : "Sign out"}</button>
                  </div>
                </>
              ) : null}
            </div>
          </div>
        </header>
        <div className="page-content">{children}</div>
        <footer className="app-footer"><span>Made for mindful money habits.</span><span>Spendwise © {new Date().getFullYear()}</span></footer>
      </main>
      <TransactionDialog open={dialogOpen} onClose={() => setDialogOpen(false)} />
    </div>
  );
}
