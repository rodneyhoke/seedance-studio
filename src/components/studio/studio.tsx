"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import {
  ImageIcon,
  Sparkles,
  StopCircle,
  Type,
  X,
} from "lucide-react";
import {
  buildInput,
  estimateCost,
  estimateWaitSeconds,
  EXAMPLE_PROMPTS,
  formatCost,
  pickEndpoint,
  type StudioParams,
} from "@/lib/seedance";
import { falRun, MissingKeyError, type FalStatus, type SeedanceOutput } from "@/lib/fal";
import { addHistoryEntry, type HistoryEntry } from "@/lib/history";
import { getUserKey, subscribeUserKey } from "@/lib/user-key";
import { showToast } from "@/lib/toast";
import { ParamControls } from "./param-controls";
import { ImageUploader } from "./image-uploader";
import { HistoryStrip } from "./history-strip";
import { PreviewPanel, type PreviewState } from "./preview-panel";
import { WhyFailedModal } from "./why-failed";
import { NoKeyCard } from "./no-key-card";
import { useSettings } from "../settings-provider";

const DEFAULT_PARAMS: StudioParams = {
  prompt: "",
  mode: "text-to-video",
  duration: "5",
  resolution: "720p",
  aspectRatio: "16:9",
  generateAudio: true,
  fastMode: false,
  seed: null,
  imageUrl: null,
};

function randomId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function Studio() {
  const [params, setParamsState] = useState<StudioParams>(DEFAULT_PARAMS);
  const [imageName, setImageName] = useState<string | null>(null);
  const [hasKey, setHasKey] = useState(false);
  const [preview, setPreview] = useState<PreviewState>({ kind: "idle" });
  const [whyOpen, setWhyOpen] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { open: openSettings } = useSettings();

  useEffect(() => {
    setHasKey(!!getUserKey());
    return subscribeUserKey(setHasKey);
  }, []);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(Math.max(el.scrollHeight, 112), 320)}px`;
  }, [params.prompt]);

  const setParams = useCallback((next: Partial<StudioParams>) => {
    setParamsState((prev) => {
      const merged = { ...prev, ...next } as StudioParams;
      if (merged.mode === "image-to-video") {
        // image-to-video has no fast tier endpoint
        merged.fastMode = false;
      }
      return merged;
    });
  }, []);

  const running = preview.kind === "running";
  const durationSec = Number(params.duration);
  const cost = useMemo(
    () => estimateCost(durationSec, params.fastMode),
    [durationSec, params.fastMode],
  );

  const canSubmit =
    hasKey &&
    !running &&
    params.prompt.trim().length > 0 &&
    (params.mode === "text-to-video" || !!params.imageUrl);

  const cancel = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setPreview({ kind: "idle" });
    showToast("Generation canceled.", { kind: "info" });
  }, []);

  const runGeneration = useCallback(async () => {
    if (!hasKey) {
      showToast("Add your fal API key first.", { kind: "error" });
      openSettings();
      return;
    }
    if (params.prompt.trim().length === 0) return;
    if (params.mode === "image-to-video" && !params.imageUrl) {
      showToast("Upload a reference image first.", { kind: "error" });
      return;
    }

    const startedAt = Date.now();
    const estimate = estimateWaitSeconds(params.mode, params.fastMode, durationSec);
    setPreview({
      kind: "running",
      startedAt,
      status: null,
      estimateSeconds: estimate,
    });

    const controller = new AbortController();
    abortRef.current = controller;
    const endpoint = pickEndpoint(params.mode, params.fastMode);
    const input = buildInput(params);
    const snapshot = { ...params };

    try {
      const result = await falRun<SeedanceOutput>({
        endpoint,
        input,
        signal: controller.signal,
        pollIntervalMs: 2000,
        onStatus: (status: FalStatus) => {
          setPreview((prev) =>
            prev.kind === "running"
              ? { ...prev, status }
              : prev,
          );
        },
      });
      const videoUrl = result.video?.url;
      if (!videoUrl) {
        throw new Error("The model did not return a video URL.");
      }
      const finishedAt = Date.now();
      setPreview({
        kind: "done",
        videoUrl,
        prompt: snapshot.prompt,
        finishedAt,
        seed: result.seed,
      });

      const entry: HistoryEntry = {
        id: randomId(),
        videoUrl,
        prompt: snapshot.prompt,
        params: snapshot,
        createdAt: finishedAt,
        durationSeconds: durationSec,
        costUsd: estimateCost(durationSec, snapshot.fastMode),
        seed: result.seed,
      };
      addHistoryEntry(entry);
      showToast("Video ready.", { kind: "success" });
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      if (err instanceof MissingKeyError) {
        setPreview({ kind: "error", message: err.message });
        openSettings();
        return;
      }
      const message = err instanceof Error ? err.message : "Generation failed.";
      setPreview({ kind: "error", message });
      showToast("Generation failed.", { kind: "error" });
    } finally {
      abortRef.current = null;
    }
  }, [hasKey, params, durationSec, openSettings]);

  const onTextareaKey = (e: ReactKeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      if (canSubmit) void runGeneration();
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && running) {
        cancel();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [running, cancel]);

  const restoreFromHistory = useCallback((entry: HistoryEntry) => {
    setParamsState(entry.params);
    setImageName(null);
    setPreview({
      kind: "done",
      videoUrl: entry.videoUrl,
      prompt: entry.prompt,
      finishedAt: entry.createdAt,
      seed: entry.seed,
    });
    showToast("Loaded previous prompt.", { kind: "info" });
  }, []);

  const applyExample = (prompt: string) => {
    setParamsState((prev) => ({ ...prev, prompt }));
    textareaRef.current?.focus();
  };

  const clearPrompt = () => {
    setParamsState((prev) => ({ ...prev, prompt: "" }));
    textareaRef.current?.focus();
  };

  return (
    <>
      <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-6 md:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-8 lg:py-10">
        <section aria-label="Controls" className="flex flex-col gap-4">
          {!hasKey ? <NoKeyCard /> : null}

          <div role="tablist" aria-label="Generation mode" className="grid grid-cols-2 rounded-xl border p-1" style={{ borderColor: "var(--border)", background: "var(--surface)" }}>
            <ModeTab
              active={params.mode === "text-to-video"}
              onClick={() => setParams({ mode: "text-to-video" })}
              icon={<Type className="size-4" />}
              label="Text to video"
            />
            <ModeTab
              active={params.mode === "image-to-video"}
              onClick={() => setParams({ mode: "image-to-video" })}
              icon={<ImageIcon className="size-4" />}
              label="Image to video"
            />
          </div>

          {params.mode === "image-to-video" ? (
            <ImageUploader
              value={params.imageUrl}
              onChange={(url) => setParams({ imageUrl: url })}
              previewName={imageName}
              onPreviewNameChange={setImageName}
            />
          ) : null}

          <div className="relative">
            <label htmlFor="prompt" className="mb-2 flex items-center justify-between text-xs font-medium text-[color:var(--muted)]">
              <span>Prompt</span>
              <span className="mono-num text-[10px] uppercase tracking-wider text-[color:var(--muted-2)]">
                {params.prompt.length} chars
              </span>
            </label>
            <textarea
              id="prompt"
              ref={textareaRef}
              value={params.prompt}
              onChange={(e) => setParamsState((p) => ({ ...p, prompt: e.target.value }))}
              onKeyDown={onTextareaKey}
              placeholder={
                params.mode === "image-to-video"
                  ? "Describe the motion and action. For example: slow dolly in, subject turns their head and smiles..."
                  : "Describe the scene, the camera, the mood, the audio. Be specific about light and motion."
              }
              rows={5}
              className="field autosize-textarea pr-10"
            />
            {params.prompt.length > 0 ? (
              <button
                type="button"
                onClick={clearPrompt}
                aria-label="Clear prompt"
                className="absolute right-2 top-9 btn btn-ghost btn-icon btn-sm focus-ring"
              >
                <X className="size-3.5" />
              </button>
            ) : null}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {EXAMPLE_PROMPTS.map((ex) => (
              <button
                key={ex.label}
                type="button"
                onClick={() => applyExample(ex.prompt)}
                className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors focus-ring"
                style={{
                  borderColor: "var(--border)",
                  background: "var(--surface)",
                  color: "var(--muted)",
                }}
              >
                <Sparkles className="size-3" />
                {ex.label}
              </button>
            ))}
          </div>

          <ParamControls params={params} setParams={setParams} disabled={running} />

          <div
            className="flex items-center justify-between gap-3 rounded-xl border p-3"
            style={{ borderColor: "var(--border)", background: "var(--surface-2)" }}
          >
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-[color:var(--muted)]">
                Estimated cost
              </p>
              <p className="mt-1 text-lg font-semibold mono-num">
                {formatCost(cost)}
                <span className="ml-1.5 text-xs font-normal text-[color:var(--muted)]">
                  per render
                </span>
              </p>
            </div>
            <div className="text-right text-xs text-[color:var(--muted)]">
              <p className="mono-num">{durationSec}s / {params.resolution}</p>
              <p className="mono-num mt-0.5">
                {params.fastMode ? "Fast tier" : "Standard"} / {params.aspectRatio}
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            {running ? (
              <button
                type="button"
                onClick={cancel}
                className="btn btn-secondary btn-lg flex-1 focus-ring"
              >
                <StopCircle className="size-4" />
                Cancel
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void runGeneration()}
                disabled={!canSubmit}
                className="btn btn-primary btn-lg flex-1 focus-ring"
              >
                <Sparkles className="size-4" />
                Generate
              </button>
            )}
          </div>

          <p className="text-center text-xs text-[color:var(--muted)]">
            <kbd className="rounded border px-1.5 py-0.5 text-[10px] font-mono" style={{ borderColor: "var(--border)", background: "var(--surface)" }}>Ctrl</kbd>
            {" "}+{" "}
            <kbd className="rounded border px-1.5 py-0.5 text-[10px] font-mono" style={{ borderColor: "var(--border)", background: "var(--surface)" }}>Enter</kbd>
            {" "}to generate.{" "}
            <kbd className="rounded border px-1.5 py-0.5 text-[10px] font-mono" style={{ borderColor: "var(--border)", background: "var(--surface)" }}>Esc</kbd>
            {" "}to cancel.
          </p>
        </section>

        <section aria-label="Preview" className="flex flex-col gap-4">
          <PreviewPanel
            state={preview}
            onRetry={() => void runGeneration()}
            onOpenWhyFailed={() => setWhyOpen(true)}
          />
          <HistoryStrip onRestore={restoreFromHistory} />
        </section>
      </div>
      <WhyFailedModal open={whyOpen} onClose={() => setWhyOpen(false)} />
    </>
  );
}

function ModeTab({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className="flex h-9 items-center justify-center gap-1.5 rounded-lg px-3 text-sm font-medium transition-colors focus-ring"
      style={{
        background: active ? "var(--surface-2)" : "transparent",
        color: active ? "var(--foreground)" : "var(--muted)",
        boxShadow: active ? "inset 0 0 0 1px var(--border)" : undefined,
      }}
    >
      {icon}
      {label}
    </button>
  );
}
