import type { ThemeMode } from "@/types/finance";

export const THEME_STORAGE_KEY = "spendwise-theme";

/** The theme is a device preference, so it stays in localStorage instead of the server. */
export function readStoredTheme(): ThemeMode | null {
  if (typeof window === "undefined") return null;
  try {
    const value = window.localStorage.getItem(THEME_STORAGE_KEY);
    return value === "dark" || value === "light" ? value : null;
  } catch {
    return null;
  }
}

export function storeTheme(theme: ThemeMode): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Private mode or a full quota should never break the app.
  }
}
