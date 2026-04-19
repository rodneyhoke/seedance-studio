"use client";

/**
 * Browser-side helper for the user's fal API key.
 *
 * The key lives in localStorage under a stable slot. Studio and proxy layer
 * read from here before making a request. No server-side path exists; if
 * the visitor does not set a key, the studio renders a "no key" card.
 */

const STORAGE_KEY = "seedance-studio-fal-key";
const KEY_SHAPE = /^fal_[A-Za-z0-9_-]{20,}$/;

export function getUserKey(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const trimmed = raw.trim();
    if (KEY_SHAPE.test(trimmed)) return trimmed;
    return null;
  } catch {
    return null;
  }
}

export function setUserKey(key: string): void {
  if (typeof window === "undefined") return;
  const trimmed = key.trim();
  try {
    if (!trimmed) {
      localStorage.removeItem(STORAGE_KEY);
    } else {
      localStorage.setItem(STORAGE_KEY, trimmed);
    }
  } catch {
    /* quota exceeded or storage disabled */
  }
  try {
    window.dispatchEvent(new Event("seedance-user-key-change"));
  } catch {
    /* older browsers */
  }
}

export function clearUserKey(): void {
  setUserKey("");
}

export function hasUserKey(): boolean {
  return !!getUserKey();
}

export function isValidKeyShape(candidate: string): boolean {
  return KEY_SHAPE.test(candidate.trim());
}

export function subscribeUserKey(cb: (present: boolean) => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => cb(hasUserKey());
  window.addEventListener("seedance-user-key-change", handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener("seedance-user-key-change", handler);
    window.removeEventListener("storage", handler);
  };
}
