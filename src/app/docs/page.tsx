import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookText, Code2, KeyRound, Zap } from "lucide-react";
import { TopBar } from "@/components/topbar";
import { Footer } from "@/components/footer";

export const metadata: Metadata = {
  title: "Docs",
  description:
    "How to use Seedance Studio. Setup, parameters, and the Seedance 2.0 API on fal.ai.",
  alternates: { canonical: "/docs" },
};

export default function DocsPage() {
  return (
    <>
      <TopBar active="docs" />
      <main className="mx-auto w-full max-w-3xl px-4 py-14 md:px-6 md:py-20">
        <div className="mb-10">
          <span
            className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium text-[color:var(--muted)]"
            style={{ borderColor: "var(--border)", background: "var(--surface)" }}
          >
            <BookText className="size-3" />
            Documentation
          </span>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight md:text-5xl">
            Using Seedance Studio
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-[color:var(--muted)]">
            A short guide to the studio&apos;s controls, the underlying Seedance 2.0 API on
            fal.ai, and how to read the estimated cost widget.
          </p>
        </div>

        <section className="space-y-6">
          <Card title="Add your fal API key" icon={<KeyRound className="size-4" />}>
            <p>
              The studio never ships with a server key. Open{" "}
              <strong>Settings</strong> from the gear icon in the top bar and paste a
              key from{" "}
              <a
                href="https://fal.ai/dashboard/keys"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[color:var(--accent)] hover:underline"
              >
                fal.ai/dashboard/keys
              </a>
              . The key lives in your browser&apos;s localStorage. On each generation it
              travels through a thin proxy route on our server that forwards it to
              fal.ai and nothing else.
            </p>
          </Card>

          <Card title="Pick a mode" icon={<Zap className="size-4" />}>
            <p>
              Seedance Studio supports two endpoints on the Seedance 2.0 family:
            </p>
            <ul className="mt-3 list-disc space-y-1.5 pl-5">
              <li>
                <strong>Text to video.</strong> Prompt only. Defaults to the standard
                tier at <code className="font-mono text-xs">0.014 USD/sec</code>.
                Toggle <strong>Fast tier</strong> to drop to{" "}
                <code className="font-mono text-xs">0.0112 USD/sec</code> at a small
                quality cost.
              </li>
              <li>
                <strong>Image to video.</strong> Upload a JPEG, PNG, or WebP up to
                10 MB. The model uses it as the opening keyframe and animates outward
                from it. Fast tier is not available in this mode.
              </li>
            </ul>
          </Card>

          <Card title="Parameters" icon={<Code2 className="size-4" />}>
            <div className="space-y-3">
              <Param name="duration" desc="4, 5, 6, 8, 10, 12, or 15 seconds. Pricing scales linearly; a 15s fast render costs about $0.17." />
              <Param name="resolution" desc="480p for faster iteration, 720p for final output. Cost is unchanged between the two." />
              <Param name="aspect_ratio" desc="auto, 21:9, 16:9, 4:3, 1:1, 3:4, or 9:16. Auto matches the reference image in image-to-video mode." />
              <Param name="generate_audio" desc="On by default. Produces ambient sound, effects, and lip-synced dialogue. Pricing does not change if disabled." />
              <Param name="seed" desc="Optional integer for reproducibility. Leave blank to get a fresh result each time." />
            </div>
          </Card>

          <Card title="API reference">
            <p>
              For full OpenAPI schemas and SDK samples, see the official Seedance 2.0
              page on fal.ai:
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <a
                href="https://fal.ai/models/fal-ai/seedance-2/text-to-video"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary btn-sm focus-ring"
              >
                Text to video
                <ArrowRight className="size-3.5" />
              </a>
              <a
                href="https://fal.ai/models/fal-ai/seedance-2/image-to-video"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary btn-sm focus-ring"
              >
                Image to video
                <ArrowRight className="size-3.5" />
              </a>
              <a
                href="https://fal.ai/models/fal-ai/seedance-2/fast/text-to-video"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary btn-sm focus-ring"
              >
                Fast text to video
                <ArrowRight className="size-3.5" />
              </a>
            </div>
          </Card>

          <div className="flex items-center justify-center pt-4">
            <Link href="/studio" className="btn btn-primary btn-lg focus-ring">
              Open Studio
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

function Card({
  title,
  icon,
  children,
}: {
  title: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div
      className="rounded-2xl border p-5 md:p-6"
      style={{ borderColor: "var(--border)", background: "var(--surface)" }}
    >
      <div className="mb-3 flex items-center gap-2">
        {icon ? (
          <span
            className="flex size-7 items-center justify-center rounded-lg"
            style={{ background: "var(--accent-soft)", color: "var(--accent)" }}
          >
            {icon}
          </span>
        ) : null}
        <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
      </div>
      <div className="text-sm leading-relaxed text-[color:var(--foreground)]">{children}</div>
    </div>
  );
}

function Param({ name, desc }: { name: string; desc: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-lg border p-3 md:flex-row md:items-baseline md:gap-4" style={{ borderColor: "var(--border)", background: "var(--surface-2)" }}>
      <code className="font-mono text-sm font-semibold text-[color:var(--accent)] md:w-40 md:shrink-0">
        {name}
      </code>
      <p className="text-sm text-[color:var(--muted)]">{desc}</p>
    </div>
  );
}
