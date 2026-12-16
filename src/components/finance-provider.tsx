"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Wallet } from "lucide-react";
import type { AuthUser } from "@/types/auth";
import type { FinanceData } from "@/types/finance";
import { flushFinanceSync, useFinanceStore } from "@/stores/finance-store";

interface Props {
  user: AuthUser;
  data: FinanceData;
  children: ReactNode;
}

/**
 * Seeds the client store with the data the server loaded for this user and
 * flushes pending changes when the tab is closed. Renders the loading screen
 * until hydration has happened on the client, so server and client markup match.
 */
export function FinanceProvider({ user, data, children }: Props) {
  const [ready, setReady] = useState(false);
  const hydratedUserId = useRef<string | null>(null);

  useEffect(() => {
    if (hydratedUserId.current === user.id) return;
    hydratedUserId.current = user.id;
    useFinanceStore.getState().hydrate(user, data);
    setReady(true);
  }, [user, data]);

  useEffect(() => {
    const flush = () => { void flushFinanceSync(); };
    window.addEventListener("pagehide", flush);
    window.addEventListener("beforeunload", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      window.removeEventListener("beforeunload", flush);
    };
  }, []);

  if (!ready) {
    return (
      <div className="loading-screen">
        <div className="loading-mark"><Wallet size={23} /></div>
        <div className="loading-name">spendwise</div>
        <div className="loading-line" />
      </div>
    );
  }

  return children;
}
