"use client";

import { useCallback, useEffect, useState } from "react";
import { ExternalLink, Eye, EyeOff, KeyRound, Shield, X } from "lucide-react";
import {
  clearUserKey,
  getUserKey,
  isValidKeyShape,
  setUserKey,
} from "@/lib/user-key";
import { showToast } from "@/lib/toast";

type Props = {
  open: boolean;
  onClose: () => void;
};

export function SettingsDialog({ open, onClose }: Props) {
  const [value, setValue] = useState("");
  const [reveal, setReveal] = useState(false);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (!open) return;
    setValue(getUserKey() ?? "");
    setTouched(false);
    setReveal(false);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const handleSave = useCallback(() => {
    const trimmed = value.trim();
    if (!trimmed) {
      clearUserKey();
      showToast("API key cleared.", { kind: "info" });
      onClose();
      return;
    }
    if (!isValidKeyShape(trimmed)) {
      setTouched(true);
      showToast("That does not look like a fal key.", { kind: "error" });
      return;
    }
    setUserKey(trimmed);
    showToast("API key saved.", { kind: "success" });
    onClose();
  }, [value, onClose]);

  const handleClear = useCallback(() => {
    clearUserKey();
    setValue("");
    showToast("API key cleared.", { kind: "info" });
  }, []);

  if (!open) return null;

  const invalid = touched && value.trim().length > 0 && !isValidKeyShape(value);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <button
        type="button"
        aria-label="Close settings"
        onClick={onClose}
        className="absolute inset-0 bg-black/55 backdrop-blur-sm backdrop-enter"
      />
      <div
        className="modal-enter relative w-full max-w-md rounded-2xl border bg-[color:var(--surface)] p-6 shadow-2xl"
        style={{ borderColor: "var(--border)", boxShadow: "var(--shadow-lg)" }}
      >
        <div className="mb-4 flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <span
              className="flex size-8 items-center justify-center rounded-lg"
              style={{ background: "var(--accent-soft)", color: "var(--accent)" }}
            >
              <KeyRound className="size-4" />
            </span>
            <div>
              <h2 id="settings-title" className="text-base font-semibold">
                API key
              </h2>
              <p className="text-xs text-[color:var(--muted)]">
                Required to generate videos.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="btn btn-ghost btn-icon btn-sm focus-ring"
          >
            <X className="size-4" />
          </button>
        </div>

        <label htmlFor="fal-key" className="mb-2 block text-sm font-medium">
          fal API key
        </label>
        <div className="relative">
          <input
            id="fal-key"
            type={reveal ? "text" : "password"}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onBlur={() => setTouched(true)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleSave();
              }
            }}
            placeholder="fal_..."
            spellCheck={false}
            autoComplete="off"
            className="field pr-11 font-mono text-[13px]"
            style={invalid ? { borderColor: "var(--danger)" } : undefined}
            aria-invalid={invalid || undefined}
          />
          <button
            type="button"
            onClick={() => setReveal((r) => !r)}
            aria-label={reveal ? "Hide API key" : "Show API key"}
            className="absolute right-2 top-1/2 -translate-y-1/2 btn btn-ghost btn-icon btn-sm focus-ring"
          >
            {reveal ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
        {invalid ? (
          <p className="mt-2 text-xs text-[color:var(--danger)]">
            Keys start with <span className="font-mono">fal_</span> followed by at least 20 characters.
          </p>
        ) : null}

        <div
          className="mt-4 flex items-start gap-2.5 rounded-lg border p-3"
          style={{ borderColor: "var(--border)", background: "var(--surface-2)" }}
        >
          <Shield className="mt-0.5 size-4 shrink-0 text-[color:var(--muted)]" />
          <p className="text-xs leading-relaxed text-[color:var(--muted)]">
            Stored only in your browser&apos;s localStorage. It is forwarded to fal.ai
            through a thin server proxy on each request, and never logged or persisted
            anywhere else.
          </p>
        </div>

        <a
          href="https://fal.ai/dashboard/keys"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[color:var(--accent)] hover:underline"
        >
          Get a key at fal.ai/dashboard/keys
          <ExternalLink className="size-3" />
        </a>

        <div className="mt-6 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={handleClear}
            className="btn btn-ghost btn-sm focus-ring"
          >
            Clear
          </button>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-secondary btn-sm focus-ring"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="btn btn-primary btn-sm focus-ring"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
