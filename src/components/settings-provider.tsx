"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { SettingsDialog } from "./settings-dialog";

type SettingsCtx = {
  open: () => void;
  close: () => void;
  isOpen: boolean;
};

const Ctx = createContext<SettingsCtx | null>(null);

export function useSettings(): SettingsCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useSettings must be used inside SettingsProvider");
  return ctx;
}

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handler = () => setIsOpen(true);
    window.addEventListener("seedance-open-settings", handler);
    return () => window.removeEventListener("seedance-open-settings", handler);
  }, []);

  const value = useMemo<SettingsCtx>(
    () => ({
      open: () => setIsOpen(true),
      close: () => setIsOpen(false),
      isOpen,
    }),
    [isOpen],
  );

  return (
    <Ctx.Provider value={value}>
      {children}
      <SettingsDialog open={isOpen} onClose={() => setIsOpen(false)} />
    </Ctx.Provider>
  );
}

/**
 * Convenience helper for code outside the React tree (e.g. the studio's
 * "no key" card) to open the settings dialog.
 */
export function openSettingsDialog(): void {
  if (typeof window === "undefined") return;
  try {
    window.dispatchEvent(new Event("seedance-open-settings"));
  } catch {
    /* ignore */
  }
}
