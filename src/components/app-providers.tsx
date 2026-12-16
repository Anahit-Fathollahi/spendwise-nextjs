"use client";

import { useEffect, type ReactNode } from "react";
import { readStoredTheme } from "@/lib/theme";
import { useFinanceStore } from "@/stores/finance-store";

export function AppProviders({ children }: { children: ReactNode }) {
  useEffect(() => {
    const applyTheme = (theme: string) => {
      document.documentElement.classList.toggle("dark", theme === "dark");
    };

    const stored = readStoredTheme();
    if (stored && stored !== useFinanceStore.getState().theme) {
      useFinanceStore.getState().setTheme(stored);
      applyTheme(stored);
    } else {
      applyTheme(useFinanceStore.getState().theme);
    }

    const unsubscribe = useFinanceStore.subscribe((state, previous) => {
      if (state.theme !== previous.theme) applyTheme(state.theme);
    });

    return unsubscribe;
  }, []);

  return children;
}
