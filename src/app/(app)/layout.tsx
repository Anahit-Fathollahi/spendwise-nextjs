import type { ReactNode } from "react";
import { AppShell } from "@/components/app-shell";
import { FinanceProvider } from "@/components/finance-provider";
import { requireUser } from "@/lib/server/auth";
import { getUserFinanceData } from "@/lib/server/finance-service";

// Every page in this group depends on the session cookie of the visitor.
export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();
  const data = await getUserFinanceData(user.id);

  return (
    <FinanceProvider user={user} data={data}>
      <AppShell user={user}>{children}</AppShell>
    </FinanceProvider>
  );
}
