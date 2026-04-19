"use client";

import { useEffect, useState } from "react";
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  ExternalLink,
  HelpCircle,
  Loader2,
  Sparkles,
  Wand2,
} from "lucide-react";
import type { FalStatus } from "@/lib/fal";
import { isContentPolicyError } from "@/lib/seedance";
import { showToast } from "@/lib/toast";

export type PreviewState =
  | { kind: "idle" }
  | {
      kind: "running";
      startedAt: number;
      status: FalStatus | null;
      estimateSeconds: number;
    }
  | {
      kind: "done";
      videoUrl: string;
      prompt: string;
      finishedAt: number;
      seed?: number;
    }
  | { kind: "error"; message: string };

type Props = {
  state: PreviewState;
  onRetry: () => void;
  onOpenWhyFailed: () => void;
};

export function PreviewPanel({ state, onRetry, onOpenWhyFailed }: Props) {
  return (
    <div
      className="relative flex h-full min-h-[480px] flex-col overflow-hidden rounded-2xl border"
      style={{
        borderColor: "var(--border)",
        background: "var(--surface)",
        boxShadow: "var(--shadow-sm)",
      }}
    >
      {state.kind === "idle" ? <IdleBody /> : null}
      {state.kind === "running" ? <RunningBody state={state} /> : null}
      {state.kind === "done" ? <DoneBody state={state} /> : null}
      {state.kind === "error" ? (
        <ErrorBody state={state} onRetry={onRetry} onOpenWhyFailed={onOpenWhyFailed} />
      ) : null}
    </div>
  );
}

function IdleBody() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center p-10 text-center">
      <span
        className="flex size-14 items-center justify-center rounded-2xl"
        style={{ background: "var(--accent-soft)", color: "var(--accent)" }}
      >
        <Sparkles className="size-6" />
      </span>
      <h3 className="mt-5 text-lg font-semibold">Enter a prompt and hit Generate</h3>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-[color:var(--muted)]">
        Your rendered video will appear here. Fast tier ships in about a minute; the
        standard tier takes up to three.
      </p>
    </div>
  );
}

function RunningBody({ state }: { state: Extract<PreviewState, { kind: "running" }> }) {
  const [now, setNow] = useState<number>(() => Date.now());
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);
  const elapsed = Math.max(0, Math.floor((now - state.startedAt) / 1000));
  const pct = Math.min(95, Math.round((elapsed / state.estimateSeconds) * 100));
  const statusLabel = formatStatus(state.status, elapsed);
  return (
    <>
      <div className="relative flex-1">
        <div
          className="skeleton absolute inset-0"
          style={{ borderRadius: 0 }}
        />
        <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
          <div className="flex items-center gap-2 text-sm font-medium text-[color:var(--foreground)]">
            <Loader2 className="size-4 animate-spin text-[color:var(--accent)]" />
            {statusLabel}
          </div>
          <p className="mt-2 text-xs text-[color:var(--muted)]">
            Expected up to ~{state.estimateSeconds}s. You can cancel anytime.
          </p>
        </div>
      </div>
      <div
        className="border-t p-3"
        style={{ borderColor: "var(--border)", background: "var(--surface-2)" }}
      >
        <div className="flex items-center justify-between text-xs">
          <span className="mono-num text-[color:var(--muted)]">
            {elapsed}s elapsed
          </span>
          <span className="mono-num text-[color:var(--muted)]">{pct}%</span>
        </div>
        <div
          className="mt-2 h-1.5 overflow-hidden rounded-full"
          style={{ background: "var(--surface-3)" }}
        >
          <div
            className="h-full rounded-full transition-[width] duration-500"
            style={{
              width: `${pct}%`,
              background: "var(--accent)",
            }}
          />
        </div>
      </div>
    </>
  );
}

function formatStatus(status: FalStatus | null, elapsed: number): string {
  if (!status) return `Queued... ${elapsed}s`;
  if (status.status === "IN_QUEUE") {
    const pos = status.queue_position;
    if (typeof pos === "number" && pos > 0) return `In queue, position ${pos}`;
    return "Queued...";
  }
  if (status.status === "IN_PROGRESS") return `Rendering (${elapsed}s elapsed)`;
  if (status.status === "COMPLETED") return "Finalizing...";
  return `Working (${elapsed}s elapsed)`;
}

function DoneBody({ state }: { state: Extract<PreviewState, { kind: "done" }> }) {
  const [copied, setCopied] = useState(false);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(state.videoUrl);
      setCopied(true);
      showToast("Link copied.", { kind: "success" });
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      showToast("Copy failed.", { kind: "error" });
    }
  };

  return (
    <>
      <div className="relative flex-1 bg-black">
        <video
          key={state.videoUrl}
          src={state.videoUrl}
          autoPlay
          muted
          loop
          playsInline
          controls
          className="size-full object-contain"
        />
      </div>
      <div
        className="flex flex-col gap-2.5 border-t p-3"
        style={{ borderColor: "var(--border)", background: "var(--surface-2)" }}
      >
        <p className="line-clamp-2 text-sm leading-snug text-[color:var(--foreground)]">
          {state.prompt}
        </p>
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[color:var(--muted)]">
          <div className="flex items-center gap-3 mono-num">
            <span>Finished {formatTime(state.finishedAt)}</span>
            {typeof state.seed === "number" ? <span>Seed {state.seed}</span> : null}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={copyLink}
              className="btn btn-secondary btn-sm focus-ring"
            >
              {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
              Copy link
            </button>
            <a
              href={state.videoUrl}
              download="seedance.mp4"
              className="btn btn-secondary btn-sm focus-ring"
            >
              <Download className="size-3.5" />
              Download
            </a>
            <a
              href={state.videoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-ghost btn-sm focus-ring"
              aria-label="Open in new tab"
            >
              <ExternalLink className="size-3.5" />
            </a>
          </div>
        </div>
      </div>
    </>
  );
}

function formatTime(timestamp: number): string {
  const d = new Date(timestamp);
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

function ErrorBody({
  state,
  onRetry,
  onOpenWhyFailed,
}: {
  state: Extract<PreviewState, { kind: "error" }>;
  onRetry: () => void;
  onOpenWhyFailed: () => void;
}) {
  const isPolicy = isContentPolicyError(state.message);
  return (
    <div
      className="flex flex-1 flex-col items-center justify-center p-8 text-center"
      style={{ background: "var(--danger-soft)" }}
    >
      <span
        className="flex size-12 items-center justify-center rounded-2xl"
        style={{
          background: "color-mix(in oklab, var(--danger) 18%, var(--surface))",
          color: "var(--danger)",
        }}
      >
        <AlertTriangle className="size-5" />
      </span>
      <h3 className="mt-4 text-base font-semibold">
        {isPolicy ? "Blocked by the content filter" : "Generation failed"}
      </h3>
      {isPolicy ? (
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-[color:var(--muted)]">
          Seedance 2.0 runs a ByteDance-side filter that rejects some prompts and
          reference frames, especially ones involving recognizable real-world faces.
          Try rewording or using a stylized reference.
        </p>
      ) : (
        <p className="mt-2 max-w-md break-words text-sm leading-relaxed text-[color:var(--muted)]">
          {state.message}
        </p>
      )}
      <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
        <button type="button" onClick={onRetry} className="btn btn-primary btn-sm focus-ring">
          <Wand2 className="size-3.5" />
          Try again
        </button>
        {isPolicy ? (
          <button
            type="button"
            onClick={onOpenWhyFailed}
            className="btn btn-secondary btn-sm focus-ring"
          >
            <HelpCircle className="size-3.5" />
            Why did this fail?
          </button>
        ) : null}
      </div>
    </div>
  );
}
