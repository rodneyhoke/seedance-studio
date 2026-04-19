import Link from "next/link";
import {
  ArrowRight,
  AudioLines,
  Clapperboard,
  FileStack,
  Github,
  Sparkles,
  Timer,
} from "lucide-react";
import { TopBar } from "@/components/topbar";
import { Footer } from "@/components/footer";

const DEMO_VIDEO =
  "https://v3b.fal.media/files/b/0a96e7d6/7h17x4Yd4kzqyikCCFaPs_video.mp4";

const SITE_URL = "https://seedance-studio.vercel.app";

export default function HomePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Seedance Studio",
    url: SITE_URL,
    description:
      "A polished free tool for generating 4 to 15 second videos from prompts using ByteDance Seedance 2.0 on fal.ai.",
    applicationCategory: "MultimediaApplication",
    operatingSystem: "Web",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <TopBar active="home" />
      <main>
        <section className="relative overflow-hidden border-b" style={{ borderColor: "var(--border)" }}>
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 hero-grid opacity-[0.25]" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[520px]"
            style={{
              background:
                "radial-gradient(60% 50% at 50% 0%, color-mix(in oklab, var(--accent) 25%, transparent) 0%, transparent 80%)",
            }}
          />
          <div className="relative mx-auto grid w-full max-w-6xl grid-cols-1 gap-10 px-4 py-20 md:px-6 md:py-28 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-16">
            <div>
              <span
                className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium text-[color:var(--muted)]"
                style={{ borderColor: "var(--border)", background: "var(--surface)" }}
              >
                <Sparkles className="size-3" />
                <span>Seedance 2.0 by ByteDance</span>
                <span className="text-[color:var(--border-strong)]">/</span>
                <span>On fal.ai</span>
              </span>
              <h1 className="mt-5 text-5xl font-semibold leading-[1.05] tracking-tight md:text-6xl">
                Seedance Studio
              </h1>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-[color:var(--muted)] md:text-xl">
                Turn prompts into 15-second videos. Powered by ByteDance Seedance 2.0 on fal.ai.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/studio"
                  className="btn btn-primary btn-lg focus-ring"
                >
                  Open Studio
                  <ArrowRight className="size-4" />
                </Link>
                <a
                  href="https://github.com/rodneyhoke/seedance-studio"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary btn-lg focus-ring"
                >
                  <Github className="size-4" />
                  View on GitHub
                </a>
              </div>
              <p className="mt-6 text-xs text-[color:var(--muted)]">
                Bring your own fal key. Stored only in your browser. No account needed.
              </p>
            </div>

            <div className="relative">
              <div
                className="relative overflow-hidden rounded-2xl border shadow-xl"
                style={{
                  borderColor: "var(--border)",
                  boxShadow: "var(--shadow-lg)",
                  background: "var(--surface)",
                }}
              >
                <video
                  src={DEMO_VIDEO}
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  className="aspect-video w-full object-cover"
                />
                <div
                  className="flex items-center justify-between gap-3 border-t px-4 py-2.5 text-[11px] text-[color:var(--muted)]"
                  style={{ borderColor: "var(--border)" }}
                >
                  <span className="mono-num">720p / 8s / 16:9</span>
                  <span className="flex items-center gap-1.5">
                    <span className="size-1.5 rounded-full" style={{ background: "var(--success)" }} />
                    Seedance 2.0 sample
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-b py-20" style={{ borderColor: "var(--border)" }}>
          <div className="mx-auto w-full max-w-6xl px-4 md:px-6">
            <div className="mb-12 max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-[color:var(--accent)]">
                What you get
              </p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight md:text-4xl">
                One purpose. Done well.
              </h2>
              <p className="mt-3 text-[color:var(--muted)]">
                Not a marketing site, not a blog. A clean frontend for the Seedance 2.0 API with
                every knob that matters and none of the ones that do not.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <FeatureTile
                icon={<Timer className="size-5" />}
                title="15s max duration"
                body="Pick any length from 4 to 15 seconds, or let the model choose automatically from the prompt."
              />
              <FeatureTile
                icon={<Clapperboard className="size-5" />}
                title="720p cinematic"
                body="720p master by default, 480p for quick iteration. Seven aspect ratios from ultrawide 21:9 to portrait 9:16."
              />
              <FeatureTile
                icon={<AudioLines className="size-5" />}
                title="Native audio"
                body="Synchronized sound effects, ambient beds, and lip-synced dialogue generated alongside the video."
              />
              <FeatureTile
                icon={<FileStack className="size-5" />}
                title="12-file multimodal refs"
                body="Image-to-video mode accepts up to 12 reference frames for start and end keyframe control."
              />
            </div>
          </div>
        </section>

        <section className="py-20">
          <div className="mx-auto w-full max-w-3xl px-4 text-center md:px-6">
            <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
              Ready in about 90 seconds
            </h2>
            <p className="mt-4 text-[color:var(--muted)]">
              Paste your fal API key once, write a prompt, hit Generate. The fast tier renders
              most prompts in under a minute. Standard tier for the highest fidelity.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link href="/studio" className="btn btn-primary btn-lg focus-ring">
                Open Studio
                <ArrowRight className="size-4" />
              </Link>
              <Link href="/docs" className="btn btn-secondary btn-lg focus-ring">
                Read the docs
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

function FeatureTile({
  icon,
  title,
  body,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
}) {
  return (
    <div
      className="flex flex-col gap-3 rounded-2xl border p-5"
      style={{ borderColor: "var(--border)", background: "var(--surface)" }}
    >
      <span
        className="flex size-10 items-center justify-center rounded-xl"
        style={{ background: "var(--accent-soft)", color: "var(--accent)" }}
      >
        {icon}
      </span>
      <div>
        <p className="text-base font-semibold">{title}</p>
        <p className="mt-1.5 text-sm leading-relaxed text-[color:var(--muted)]">{body}</p>
      </div>
    </div>
  );
}
