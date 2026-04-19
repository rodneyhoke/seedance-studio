"use client";

import { ExternalLink, KeyRound } from "lucide-react";
import { useSettings } from "../settings-provider";

export function NoKeyCard() {
  const { open } = useSettings();
  return (
    <div
      className="rounded-xl border p-4"
      style={{ borderColor: "var(--border)", background: "var(--accent-soft)" }}
    >
      <div className="flex items-start gap-3">
        <span
          className="flex size-9 shrink-0 items-center justify-center rounded-lg"
          style={{ background: "var(--surface)", color: "var(--accent)" }}
        >
          <KeyRound className="size-4" />
        </span>
        <div className="flex-1">
          <p className="text-sm font-semibold">Add your fal API key to start</p>
          <p className="mt-0.5 text-xs leading-relaxed text-[color:var(--muted)]">
            Studio routes every request through your own key. Stored in your browser
            only. Nothing is billed to anyone else.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button type="button" onClick={open} className="btn btn-primary btn-sm focus-ring">
              Add key in Settings
            </button>
            <a
              href="https://fal.ai/dashboard/keys"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium text-[color:var(--accent)] hover:underline"
            >
              Get a key
              <ExternalLink className="size-3" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
