"use client";

import { useCallback, useRef, useState, type DragEvent } from "react";
import { ImageIcon, Loader2, Upload, X } from "lucide-react";
import { falUpload } from "@/lib/fal";
import { showToast } from "@/lib/toast";

type Props = {
  value: string | null;
  onChange: (url: string | null) => void;
  previewName?: string | null;
  onPreviewNameChange?: (name: string | null) => void;
};

const MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp"]);

export function ImageUploader({
  value,
  onChange,
  previewName,
  onPreviewNameChange,
}: Props) {
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    async (file: File) => {
      if (!ALLOWED.has(file.type)) {
        showToast("Please choose a JPEG, PNG, or WebP image.", { kind: "error" });
        return;
      }
      if (file.size > MAX_BYTES) {
        showToast("Image is larger than 10 MB.", { kind: "error" });
        return;
      }
      setUploading(true);
      try {
        const url = await falUpload(file);
        onChange(url);
        onPreviewNameChange?.(file.name);
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Upload failed";
        showToast(msg, { kind: "error" });
      } finally {
        setUploading(false);
      }
    },
    [onChange, onPreviewNameChange],
  );

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) void handleFile(file);
    e.target.value = "";
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void handleFile(file);
  };

  const onDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(true);
  };

  const clear = () => {
    onChange(null);
    onPreviewNameChange?.(null);
  };

  if (value) {
    return (
      <div
        className="flex items-center gap-3 rounded-lg border p-2.5"
        style={{ borderColor: "var(--border)", background: "var(--surface-2)" }}
      >
        <div
          className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-md border"
          style={{ borderColor: "var(--border)", background: "var(--surface)" }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="Reference frame" className="size-full object-cover" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{previewName ?? "Reference image"}</p>
          <p className="mt-0.5 truncate text-xs text-[color:var(--muted)]">{value}</p>
        </div>
        <button
          type="button"
          onClick={clear}
          aria-label="Remove image"
          className="btn btn-ghost btn-icon btn-sm focus-ring"
        >
          <X className="size-4" />
        </button>
      </div>
    );
  }

  return (
    <div
      onDrop={onDrop}
      onDragOver={onDragOver}
      onDragLeave={() => setDragging(false)}
      className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition-colors ${
        dragging ? "bg-[color:var(--accent-soft)]" : ""
      }`}
      style={{
        borderColor: dragging ? "var(--accent)" : "var(--border-strong)",
        background: dragging ? undefined : "var(--surface-2)",
      }}
      onClick={() => inputRef.current?.click()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          inputRef.current?.click();
        }
      }}
      aria-label="Upload a reference image"
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={onInputChange}
        className="hidden"
      />
      <span
        className="flex size-10 items-center justify-center rounded-xl"
        style={{ background: "var(--surface)", color: "var(--muted)" }}
      >
        {uploading ? (
          <Loader2 className="size-5 animate-spin" />
        ) : (
          <ImageIcon className="size-5" />
        )}
      </span>
      <p className="mt-3 text-sm font-medium">
        {uploading ? "Uploading..." : "Drop an image or click to upload"}
      </p>
      <p className="mt-1 text-xs text-[color:var(--muted)]">
        JPEG, PNG, or WebP. Up to 10 MB.
      </p>
      <span
        className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[color:var(--accent)]"
      >
        <Upload className="size-3" />
        Choose file
      </span>
    </div>
  );
}
