/**
 * Constants and helpers for the Seedance 2.0 API on fal.ai.
 *
 * This centralizes the endpoint IDs, pricing rates, and parameter schema
 * so both the studio UI and the documentation can read from one source.
 * Updating a price or endpoint here is a single-file change.
 */

export const SEEDANCE_ENDPOINTS = {
  textToVideo: "bytedance/seedance-2.0/text-to-video",
  textToVideoFast: "bytedance/seedance-2.0/fast/text-to-video",
  imageToVideo: "bytedance/seedance-2.0/image-to-video",
} as const;

/**
 * Per-second rates quoted in USD. Source: fal.ai/pricing (seedance 2.0).
 * Standard quality runs at 0.014 per second at 720p. Fast tier drops to
 * 0.0112 per second. 480p is the same rate as 720p on both tiers.
 */
export const SEEDANCE_RATES = {
  standard: 0.014,
  fast: 0.0112,
} as const;

export const DURATION_OPTIONS = ["4", "5", "6", "8", "10", "12", "15"] as const;
export type DurationOption = (typeof DURATION_OPTIONS)[number];

export const RESOLUTION_OPTIONS = ["480p", "720p"] as const;
export type ResolutionOption = (typeof RESOLUTION_OPTIONS)[number];

export const ASPECT_RATIO_OPTIONS = [
  "auto",
  "21:9",
  "16:9",
  "4:3",
  "1:1",
  "3:4",
  "9:16",
] as const;
export type AspectRatioOption = (typeof ASPECT_RATIO_OPTIONS)[number];

export type StudioMode = "text-to-video" | "image-to-video";

export type StudioParams = {
  prompt: string;
  mode: StudioMode;
  duration: DurationOption;
  resolution: ResolutionOption;
  aspectRatio: AspectRatioOption;
  generateAudio: boolean;
  fastMode: boolean;
  seed: number | null;
  imageUrl: string | null;
};

export function estimateCost(durationSeconds: number, fastMode: boolean): number {
  const rate = fastMode ? SEEDANCE_RATES.fast : SEEDANCE_RATES.standard;
  return durationSeconds * rate;
}

export function formatCost(usd: number): string {
  if (usd < 0.01) return `$${usd.toFixed(4)}`;
  return `$${usd.toFixed(2)}`;
}

export function pickEndpoint(mode: StudioMode, fastMode: boolean): string {
  if (mode === "image-to-video") return SEEDANCE_ENDPOINTS.imageToVideo;
  return fastMode ? SEEDANCE_ENDPOINTS.textToVideoFast : SEEDANCE_ENDPOINTS.textToVideo;
}

/**
 * Build the request payload for fal's Seedance 2.0 endpoint.
 * Image-to-video does not accept the fast tier, so we force standard.
 */
export function buildInput(params: StudioParams): Record<string, unknown> {
  const base: Record<string, unknown> = {
    prompt: params.prompt.trim(),
    duration: params.duration,
    resolution: params.resolution,
    aspect_ratio: params.aspectRatio,
    generate_audio: params.generateAudio,
  };
  if (typeof params.seed === "number" && Number.isFinite(params.seed)) {
    base.seed = params.seed;
  }
  if (params.mode === "image-to-video" && params.imageUrl) {
    base.image_url = params.imageUrl;
  }
  return base;
}

/**
 * Heuristic estimate for how long the queue will take.
 * Fast tier: ~40-75s total. Standard: ~90-180s. Image-to-video: ~100-210s.
 * We surface the upper bound to set expectations honestly.
 */
export function estimateWaitSeconds(
  mode: StudioMode,
  fastMode: boolean,
  durationSeconds: number,
): number {
  if (mode === "image-to-video") return 100 + durationSeconds * 8;
  if (fastMode) return 40 + durationSeconds * 3;
  return 75 + durationSeconds * 7;
}

export const EXAMPLE_PROMPTS: Array<{ label: string; prompt: string }> = [
  {
    label: "Ocean drone shot",
    prompt:
      "A cinematic drone shot tracking across turquoise waves at sunrise, soft golden light hitting the surface, shallow depth of field, 35mm film grain, a lone surfer paddling out, gentle ambient ocean audio.",
  },
  {
    label: "Cafe pour-over",
    prompt:
      "Macro slow-motion shot of hot water pouring over ground coffee in a Hario V60, steam curling upward in soft window light, warm wood countertop blurred behind, 50mm lens, shallow depth of field.",
  },
  {
    label: "Night city pan",
    prompt:
      "A slow left-to-right pan across a rainy Tokyo street at night, neon signage reflected in wet pavement, pedestrians moving under umbrellas, steady cinematic motion, muffled city ambience and distant train horn.",
  },
  {
    label: "Product reveal",
    prompt:
      "A sleek matte-black wireless earbud case rotating on a circular platform, studio seamless white backdrop, soft key light from upper left, subtle rim light tracing the edge, ambient electronic pad underscore.",
  },
];

/**
 * Parse a seedance error string and decide whether to surface the
 * "content policy" explainer. ByteDance ships a strict face filter.
 */
export function isContentPolicyError(message: string): boolean {
  const m = message.toLowerCase();
  return (
    m.includes("content_policy_violation") ||
    m.includes("sensitive content") ||
    m.includes("content policy") ||
    m.includes("unsafe") ||
    m.includes("blocked by") ||
    m.includes("face filter")
  );
}
