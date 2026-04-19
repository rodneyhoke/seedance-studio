"use client";

/**
 * Barebones event-driven toast system. Call `showToast(...)` from anywhere;
 * the `<ToastHost />` in the layout picks it up and renders. Keeps toast
 * state out of the component tree.
 */

export type ToastKind = "info" | "success" | "error";

export type ToastPayload = {
  id: string;
  kind: ToastKind;
  message: string;
  durationMs: number;
};

const EVENT_NAME = "seedance-toast";

export function showToast(
  message: string,
  opts: { kind?: ToastKind; durationMs?: number } = {},
): void {
  if (typeof window === "undefined") return;
  const payload: ToastPayload = {
    id: Math.random().toString(36).slice(2) + Date.now().toString(36),
    kind: opts.kind ?? "info",
    message,
    durationMs: opts.durationMs ?? 3200,
  };
  try {
    window.dispatchEvent(new CustomEvent<ToastPayload>(EVENT_NAME, { detail: payload }));
  } catch {
    /* ignore */
  }
}

export function subscribeToasts(cb: (payload: ToastPayload) => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = (e: Event) => {
    const ce = e as CustomEvent<ToastPayload>;
    if (ce.detail) cb(ce.detail);
  };
  window.addEventListener(EVENT_NAME, handler);
  return () => window.removeEventListener(EVENT_NAME, handler);
}
