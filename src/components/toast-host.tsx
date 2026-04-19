"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Info, XCircle } from "lucide-react";
import { subscribeToasts, type ToastPayload } from "@/lib/toast";

type Active = ToastPayload & { exiting?: boolean };

export function ToastHost() {
  const [items, setItems] = useState<Active[]>([]);

  useEffect(() => {
    const unsub = subscribeToasts((payload) => {
      setItems((prev) => [...prev, payload]);
      const id = payload.id;
      const startExit = window.setTimeout(() => {
        setItems((prev) =>
          prev.map((x) => (x.id === id ? { ...x, exiting: true } : x)),
        );
      }, payload.durationMs);
      const remove = window.setTimeout(
        () => setItems((prev) => prev.filter((x) => x.id !== id)),
        payload.durationMs + 200,
      );
      return () => {
        window.clearTimeout(startExit);
        window.clearTimeout(remove);
      };
    });
    return () => unsub();
  }, []);

  if (items.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed inset-x-0 top-4 z-[60] flex flex-col items-center gap-2 px-4"
    >
      {items.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm shadow-lg ${
            t.exiting ? "toast-exit" : "toast-enter"
          }`}
          style={{
            background: "var(--surface)",
            borderColor: "var(--border)",
            color: "var(--foreground)",
            boxShadow: "var(--shadow-md)",
            maxWidth: 440,
          }}
          role={t.kind === "error" ? "alert" : "status"}
        >
          {t.kind === "success" ? (
            <CheckCircle2 className="size-4 shrink-0" style={{ color: "var(--success)" }} />
          ) : t.kind === "error" ? (
            <XCircle className="size-4 shrink-0" style={{ color: "var(--danger)" }} />
          ) : (
            <Info className="size-4 shrink-0 text-[color:var(--muted)]" />
          )}
          <span className="leading-snug">{t.message}</span>
        </div>
      ))}
    </div>
  );
}
