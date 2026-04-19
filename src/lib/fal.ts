"use client";

/**
 * Thin fal.ai client layered on top of the `/api/fal/proxy` route.
 *
 * The proxy is the only path to fal from the browser. We never call
 * `fal.run` directly because that would leak the user's key into browser
 * network logs. Every request carries the key via a header the proxy
 * validates and strips.
 */

import { getUserKey, hasUserKey } from "./user-key";

export type FalSubmitResult = {
  request_id: string;
  status_url: string;
  response_url: string;
};

export type FalStatus = {
  status: "IN_QUEUE" | "IN_PROGRESS" | "COMPLETED" | "FAILED";
  queue_position?: number;
  logs?: Array<{ message?: string; timestamp?: string }>;
};

export type SeedanceOutput = {
  video?: { url: string; content_type?: string; file_name?: string; file_size?: number };
  seed?: number;
};

const PROXY_PATH = "/api/fal/proxy";

export class MissingKeyError extends Error {
  constructor() {
    super("Please add your fal API key in Settings.");
    this.name = "MissingKeyError";
  }
}

async function proxyFetch(targetUrl: string, init: RequestInit = {}): Promise<Response> {
  const key = getUserKey();
  if (!key) throw new MissingKeyError();

  const headers = new Headers(init.headers);
  if (!headers.has("Content-Type") && init.body) {
    headers.set("Content-Type", "application/json");
  }
  headers.set("x-fal-target-url", targetUrl);
  headers.set("x-fal-user-key", key);

  return fetch(PROXY_PATH, { ...init, headers });
}

async function readError(res: Response): Promise<string> {
  try {
    const body = await res.text();
    if (!body) return `Request failed with status ${res.status}`;
    try {
      const parsed = JSON.parse(body);
      if (typeof parsed === "object" && parsed !== null) {
        const p = parsed as Record<string, unknown>;
        if (typeof p.detail === "string") return p.detail;
        if (typeof p.error === "string") return p.error;
        if (typeof p.message === "string") return p.message;
        if (Array.isArray(p.detail)) {
          const joined = (p.detail as Array<Record<string, unknown>>)
            .map((d) => (typeof d.msg === "string" ? d.msg : JSON.stringify(d)))
            .join("; ");
          if (joined) return joined;
        }
      }
      return body;
    } catch {
      return body;
    }
  } catch {
    return `Request failed with status ${res.status}`;
  }
}

export async function falSubmit(
  endpoint: string,
  input: Record<string, unknown>,
): Promise<FalSubmitResult> {
  const res = await proxyFetch(`https://queue.fal.run/${endpoint}`, {
    method: "POST",
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error(await readError(res));
  return res.json();
}

export async function falStatus(statusUrl: string): Promise<FalStatus> {
  const res = await proxyFetch(`${statusUrl}?logs=1`);
  if (!res.ok) throw new Error(await readError(res));
  return res.json();
}

export async function falResult<T = unknown>(responseUrl: string): Promise<T> {
  const res = await proxyFetch(responseUrl);
  if (!res.ok) throw new Error(await readError(res));
  return res.json() as Promise<T>;
}

export type FalRunOptions = {
  endpoint: string;
  input: Record<string, unknown>;
  onStatus?: (status: FalStatus) => void;
  onQueued?: (submit: FalSubmitResult) => void;
  pollIntervalMs?: number;
  signal?: AbortSignal;
};

export async function falRun<T = unknown>({
  endpoint,
  input,
  onStatus,
  onQueued,
  pollIntervalMs = 2000,
  signal,
}: FalRunOptions): Promise<T> {
  const submit = await falSubmit(endpoint, input);
  onQueued?.(submit);
  while (true) {
    if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
    await new Promise((r) => setTimeout(r, pollIntervalMs));
    if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
    const status = await falStatus(submit.status_url);
    onStatus?.(status);
    if (status.status === "COMPLETED") break;
    if (status.status === "FAILED") {
      const last = status.logs?.at(-1)?.message;
      throw new Error(last ?? "Generation failed");
    }
  }
  return falResult<T>(submit.response_url);
}

export function isConfigured(): boolean {
  return hasUserKey();
}

/**
 * Upload a user-selected file to fal's storage via the standard REST route.
 * Returns a public URL we can pass as `image_url`. Matches the pattern the
 * `@fal-ai/client` SDK uses, but routed through our proxy so we never ship
 * the key to the browser.
 */
export async function falUpload(file: File): Promise<string> {
  const key = getUserKey();
  if (!key) throw new MissingKeyError();

  // Step 1: get an upload URL from rest.fal.ai
  const initRes = await proxyFetch("https://rest.fal.ai/storage/upload/initiate", {
    method: "POST",
    body: JSON.stringify({
      content_type: file.type || "application/octet-stream",
      file_name: file.name,
    }),
  });
  if (!initRes.ok) throw new Error(await readError(initRes));
  const initData = (await initRes.json()) as { upload_url: string; file_url: string };

  // Step 2: PUT the bytes directly to the signed upload URL.
  // This bypasses the proxy because signed URLs carry their own auth
  // and the proxy's allowlist would reject the dynamic host.
  const putRes = await fetch(initData.upload_url, {
    method: "PUT",
    headers: {
      "Content-Type": file.type || "application/octet-stream",
    },
    body: file,
  });
  if (!putRes.ok) {
    throw new Error(`Upload failed (HTTP ${putRes.status})`);
  }
  return initData.file_url;
}
