"use client";

import { useEffect, type ReactNode } from "react";
import { useFinanceStore } from "@/stores/finance-store";

export function AppProviders({ children }: { children: ReactNode }) {
  useEffect(() => {
    void useFinanceStore.persist.rehydrate();
  }, []);

  return children;
}
