import { ImageResponse } from "next/og";

export const runtime = "edge";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Seedance Studio. Prompts into 15-second videos.";

export default async function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background:
            "radial-gradient(1200px 800px at 70% 30%, #1f1a4a 0%, #0e0e14 60%, #0b0b11 100%)",
          color: "white",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 16,
              background: "linear-gradient(135deg, #4a7fff 0%, #6a4aff 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "white",
              fontSize: 40,
              fontWeight: 700,
              letterSpacing: -2,
            }}
          >
            S
          </div>
          <div style={{ fontSize: 28, fontWeight: 600, letterSpacing: -0.5 }}>
            Seedance Studio
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div
            style={{
              fontSize: 84,
              fontWeight: 700,
              lineHeight: 1.05,
              letterSpacing: -3,
              maxWidth: 980,
            }}
          >
            Prompts into 15-second videos.
          </div>
          <div
            style={{
              fontSize: 32,
              color: "rgba(230, 232, 240, 0.75)",
              maxWidth: 900,
              lineHeight: 1.3,
            }}
          >
            Seedance 2.0 by ByteDance. 720p, native audio, 12-file refs. Bring your own fal.ai key.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 20,
            color: "rgba(200, 204, 220, 0.6)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <span style={{ color: "#8aa6ff" }}>seedance-studio</span>
            <span>/</span>
            <span>Built on fal.ai</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <span>Free</span>
            <span style={{ color: "rgba(200, 204, 220, 0.3)" }}>/</span>
            <span>MIT</span>
            <span style={{ color: "rgba(200, 204, 220, 0.3)" }}>/</span>
            <span>Open source</span>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
