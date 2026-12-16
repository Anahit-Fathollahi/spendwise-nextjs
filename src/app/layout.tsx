import type { ReactNode } from "react";
import type { Metadata } from "next";
import "./globals.css";
import "./auth.css";
import { AppProviders } from "@/components/app-providers";
import { THEME_STORAGE_KEY } from "@/lib/theme";

export const metadata: Metadata = {
  title: { default: "Spendwise — Personal Finance", template: "%s · Spendwise" },
  description: "A thoughtful personal finance dashboard for tracking income, expenses and budgets.",
  icons: { icon: "/favicon.svg" },
};

// Applied before paint so a saved dark theme never flashes light on load.
const themeScript = `try{if(localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)})==="dark"){document.documentElement.classList.add("dark")}}catch(e){}`;

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
