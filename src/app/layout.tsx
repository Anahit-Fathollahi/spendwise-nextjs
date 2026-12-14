import type { Metadata } from "next";
import "./globals.css";
import { AppProviders } from "@/components/app-providers";
import { AppShell } from "@/components/app-shell";

export const metadata: Metadata = {
  title: { default: "Spendwise — Personal Finance", template: "%s · Spendwise" },
  description: "A thoughtful personal finance dashboard for tracking income, expenses and budgets.",
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body><AppProviders><AppShell>{children}</AppShell></AppProviders></body>
    </html>
  );
}
