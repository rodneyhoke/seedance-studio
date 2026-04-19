"use client";

import { ChevronDown } from "lucide-react";
import {
  ASPECT_RATIO_OPTIONS,
  DURATION_OPTIONS,
  RESOLUTION_OPTIONS,
  type AspectRatioOption,
  type DurationOption,
  type ResolutionOption,
  type StudioParams,
} from "@/lib/seedance";

type Props = {
  params: StudioParams;
  setParams: (next: Partial<StudioParams>) => void;
  disabled: boolean;
};

export function ParamControls({ params, setParams, disabled }: Props) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <Field label="Duration" hint="seconds">
        <SelectNative
          value={params.duration}
          onChange={(v) => setParams({ duration: v as DurationOption })}
          disabled={disabled}
          aria-label="Duration"
        >
          {DURATION_OPTIONS.map((d) => (
            <option key={d} value={d}>
              {d}s
            </option>
          ))}
        </SelectNative>
      </Field>

      <Field label="Resolution">
        <SelectNative
          value={params.resolution}
          onChange={(v) => setParams({ resolution: v as ResolutionOption })}
          disabled={disabled}
          aria-label="Resolution"
        >
          {RESOLUTION_OPTIONS.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </SelectNative>
      </Field>

      <Field label="Aspect ratio" fullRow>
        <SelectNative
          value={params.aspectRatio}
          onChange={(v) => setParams({ aspectRatio: v as AspectRatioOption })}
          disabled={disabled}
          aria-label="Aspect ratio"
        >
          {ASPECT_RATIO_OPTIONS.map((a) => (
            <option key={a} value={a}>
              {a === "auto" ? "Auto (match input)" : a}
            </option>
          ))}
        </SelectNative>
      </Field>

      <div
        className="col-span-2 grid grid-cols-2 gap-3 rounded-xl border p-3"
        style={{ borderColor: "var(--border)", background: "var(--surface-2)" }}
      >
        <ToggleRow
          label="Native audio"
          description="Synthesize ambient audio and dialogue."
          checked={params.generateAudio}
          onChange={(v) => setParams({ generateAudio: v })}
          disabled={disabled}
        />
        <ToggleRow
          label="Fast tier"
          description="Lower latency, text-to-video only."
          checked={params.fastMode}
          onChange={(v) => setParams({ fastMode: v })}
          disabled={disabled || params.mode === "image-to-video"}
        />
      </div>

      <Field label="Seed" hint="blank = random" fullRow>
        <input
          type="number"
          value={params.seed ?? ""}
          onChange={(e) => {
            const raw = e.target.value.trim();
            if (!raw) {
              setParams({ seed: null });
              return;
            }
            const n = Number(raw);
            if (Number.isFinite(n)) setParams({ seed: Math.floor(n) });
          }}
          placeholder="e.g. 42"
          disabled={disabled}
          className="field font-mono"
          min={0}
          step={1}
        />
      </Field>
    </div>
  );
}

function Field({
  label,
  hint,
  fullRow,
  children,
}: {
  label: string;
  hint?: string;
  fullRow?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className={`flex flex-col gap-1.5 ${fullRow ? "col-span-2" : ""}`}>
      <span className="flex items-center justify-between text-xs font-medium text-[color:var(--muted)]">
        <span>{label}</span>
        {hint ? (
          <span className="text-[10px] uppercase tracking-wider text-[color:var(--muted-2)]">
            {hint}
          </span>
        ) : null}
      </span>
      {children}
    </label>
  );
}

function SelectNative({
  value,
  onChange,
  disabled,
  children,
  ...rest
}: {
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
  children: React.ReactNode;
  "aria-label"?: string;
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className="field appearance-none pr-9"
        {...rest}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[color:var(--muted)]" />
    </div>
  );
}

function ToggleRow({
  label,
  description,
  checked,
  onChange,
  disabled,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (next: boolean) => void;
  disabled: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      disabled={disabled}
      className="flex items-start gap-3 rounded-lg border p-2.5 text-left transition-colors focus-ring disabled:opacity-50"
      style={{
        borderColor: checked ? "var(--accent)" : "var(--border)",
        background: checked ? "var(--accent-soft)" : "var(--surface)",
      }}
    >
      <span
        className="relative mt-0.5 flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors"
        style={{
          background: checked ? "var(--accent)" : "var(--border-strong)",
        }}
      >
        <span
          className="size-4 rounded-full bg-white transition-transform"
          style={{ transform: checked ? "translateX(16px)" : "translateX(0)" }}
        />
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-medium">{label}</span>
        <span className="mt-0.5 block text-[11px] leading-snug text-[color:var(--muted)]">
          {description}
        </span>
      </span>
    </button>
  );
}
