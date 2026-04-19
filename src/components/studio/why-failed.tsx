"use client";

import { useEffect } from "react";
import { ExternalLink, HelpCircle, X } from "lucide-react";

type Props = {
  open: boolean;
  onClose: () => void;
};

export function WhyFailedModal({ open, onClose }: Props) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="why-failed-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 bg-black/55 backdrop-blur-sm backdrop-enter"
      />
      <div
        className="modal-enter relative w-full max-w-lg rounded-2xl border bg-[color:var(--surface)] p-6"
        style={{ borderColor: "var(--border)", boxShadow: "var(--shadow-lg)" }}
      >
        <div className="mb-3 flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <span
              className="flex size-8 items-center justify-center rounded-lg"
              style={{ background: "var(--accent-soft)", color: "var(--accent)" }}
            >
              <HelpCircle className="size-4" />
            </span>
            <h2 id="why-failed-title" className="text-base font-semibold">
              Why did this fail?
            </h2>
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
        <div className="space-y-3 text-sm leading-relaxed text-[color:var(--foreground)]">
          <p>
            Seedance 2.0 runs a content filter at ByteDance&apos;s side of the API. It is
            tuned to block, among other things, prompts and reference frames that could
            produce recognizable real-world faces or content the provider flags as
            sensitive.
          </p>
          <p>
            If your generation fails with a content policy message, the usual fixes are:
          </p>
          <ul className="list-disc space-y-1.5 pl-5 text-[color:var(--muted)]">
            <li>Describe people by role or wardrobe rather than by name or likeness.</li>
            <li>Use stylized characters or illustrated references instead of photos of
              identifiable humans.</li>
            <li>Remove political figures, celebrities, or branded imagery from the prompt.</li>
            <li>Soften violent, medical, or explicit wording.</li>
            <li>Try the same prompt with a fresh seed. Some filters fire non-deterministically.</li>
          </ul>
          <p className="text-xs text-[color:var(--muted)]">
            The filter is maintained by ByteDance, not by fal.ai. Neither this app nor the
            host routes read, store, or inspect the content of your prompts.
          </p>
          <a
            href="https://fal.ai/models/fal-ai/seedance-2/text-to-video"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[color:var(--accent)] hover:underline"
          >
            Seedance 2.0 on fal.ai
            <ExternalLink className="size-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
