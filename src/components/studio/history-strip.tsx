"use client";

import { useEffect, useState } from "react";
import { Clock, RotateCcw, Trash2 } from "lucide-react";
import {
  getHistory,
  removeHistoryEntry,
  subscribeHistory,
  type HistoryEntry,
} from "@/lib/history";
import { formatCost } from "@/lib/seedance";

type Props = {
  onRestore: (entry: HistoryEntry) => void;
};

export function HistoryStrip({ onRestore }: Props) {
  const [entries, setEntries] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    setEntries(getHistory());
    const unsub = subscribeHistory(setEntries);
    return () => unsub();
  }, []);

  if (entries.length === 0) {
    return (
      <div
        className="rounded-xl border p-4 text-sm text-[color:var(--muted)]"
        style={{ borderColor: "var(--border)", background: "var(--surface)" }}
      >
        <div className="flex items-center gap-2">
          <Clock className="size-4" />
          <span>Your recent generations will appear here.</span>
        </div>
      </div>
    );
  }

  return (
    <div
      className="rounded-xl border"
      style={{ borderColor: "var(--border)", background: "var(--surface)" }}
    >
      <div
        className="flex items-center justify-between border-b px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[color:var(--muted)]"
        style={{ borderColor: "var(--border)" }}
      >
        <span>Recent generations</span>
        <span className="font-mono normal-case tracking-normal">{entries.length}/10</span>
      </div>
      <ul className="divide-y" style={{ borderColor: "var(--border)" }}>
        {entries.map((e) => (
          <li
            key={e.id}
            className="flex items-center gap-3 px-3 py-2.5 text-sm"
            style={{ borderColor: "var(--border)" }}
          >
            <video
              src={e.videoUrl}
              muted
              playsInline
              preload="metadata"
              className="aspect-video h-14 shrink-0 rounded-md bg-black object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm">{e.prompt}</p>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[color:var(--muted)]">
                <span className="mono-num">{e.durationSeconds}s</span>
                <span>{e.params.resolution}</span>
                <span>{e.params.aspectRatio}</span>
                <span className="mono-num">{formatCost(e.costUsd)}</span>
                <span>{formatRelative(e.createdAt)}</span>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => onRestore(e)}
                className="btn btn-ghost btn-sm focus-ring"
                aria-label="Re-use this prompt and params"
                title="Re-use prompt and params"
              >
                <RotateCcw className="size-3.5" />
                <span className="hidden md:inline">Use</span>
              </button>
              <button
                type="button"
                onClick={() => removeHistoryEntry(e.id)}
                className="btn btn-ghost btn-icon btn-sm focus-ring text-[color:var(--muted)]"
                aria-label="Delete from history"
                title="Delete from history"
              >
                <Trash2 className="size-3.5" />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function formatRelative(timestamp: number): string {
  const diff = Math.max(0, Date.now() - timestamp);
  const s = Math.floor(diff / 1000);
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}
