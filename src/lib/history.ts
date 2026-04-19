"use client";

/**
 * LocalStorage-backed history of the visitor's recent generations.
 *
 * Capped at 10 entries. We store the final video URL, the prompt, the
 * resolved parameters, and the timestamp, so re-loading a past render
 * into the form is a single click. Nothing is sent to any server.
 */

import type { StudioParams } from "./seedance";

const STORAGE_KEY = "seedance-studio-history";
const MAX_ENTRIES = 10;

export type HistoryEntry = {
  id: string;
  videoUrl: string;
  prompt: string;
  params: StudioParams;
  createdAt: number;
  durationSeconds: number;
  costUsd: number;
  seed?: number;
};

function safeRead(): HistoryEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((x): x is HistoryEntry => {
      return (
        x &&
        typeof x === "object" &&
        typeof x.id === "string" &&
        typeof x.videoUrl === "string" &&
        typeof x.prompt === "string" &&
        typeof x.createdAt === "number"
      );
    });
  } catch {
    return [];
  }
}

function safeWrite(entries: HistoryEntry[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    window.dispatchEvent(new Event("seedance-history-change"));
  } catch {
    /* quota */
  }
}

export function getHistory(): HistoryEntry[] {
  return safeRead();
}

export function addHistoryEntry(entry: HistoryEntry): void {
  const existing = safeRead();
  const next = [entry, ...existing].slice(0, MAX_ENTRIES);
  safeWrite(next);
}

export function removeHistoryEntry(id: string): void {
  const existing = safeRead();
  const next = existing.filter((e) => e.id !== id);
  safeWrite(next);
}

export function clearHistory(): void {
  safeWrite([]);
}

export function subscribeHistory(cb: (entries: HistoryEntry[]) => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => cb(safeRead());
  window.addEventListener("seedance-history-change", handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener("seedance-history-change", handler);
    window.removeEventListener("storage", handler);
  };
}
