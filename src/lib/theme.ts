"use client";

/**
 * Tiny theme helper. Default is dark; visitors can toggle to light.
 * The applied class persists in localStorage and sync across tabs.
 */

const STORAGE_KEY = "seedance-studio-theme";

export type Theme = "light" | "dark";

export function getStoredTheme(): Theme | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === "light" || raw === "dark") return raw;
    return null;
  } catch {
    return null;
  }
}

export function setStoredTheme(theme: Theme): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    /* ignore */
  }
  applyThemeClass(theme);
  try {
    window.dispatchEvent(new Event("seedance-theme-change"));
  } catch {
    /* ignore */
  }
}

export function applyThemeClass(theme: Theme): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if (theme === "dark") root.classList.add("dark");
  else root.classList.remove("dark");
}

export function subscribeTheme(cb: (theme: Theme) => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => {
    const t = getStoredTheme() ?? getInitialTheme();
    cb(t);
  };
  window.addEventListener("seedance-theme-change", handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener("seedance-theme-change", handler);
    window.removeEventListener("storage", handler);
  };
}

export function getInitialTheme(): Theme {
  const stored = getStoredTheme();
  if (stored) return stored;
  return "dark";
}
