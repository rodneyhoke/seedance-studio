import Link from "next/link";
import { Logo } from "./logo";

export function Footer() {
  return (
    <footer
      className="border-t py-10"
      style={{ borderColor: "var(--border)" }}
    >
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 md:px-6">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="flex items-start gap-3">
            <Logo className="size-8" />
            <div>
              <p className="text-sm font-semibold">Seedance Studio</p>
              <p className="mt-0.5 max-w-xs text-xs leading-relaxed text-[color:var(--muted)]">
                A polished open-source tool for generating 4 to 15 second videos with
                ByteDance Seedance 2.0.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 text-sm sm:grid-cols-3">
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[color:var(--muted)]">
                Product
              </p>
              <ul className="space-y-2">
                <li>
                  <Link href="/studio" className="text-[color:var(--foreground)] hover:text-[color:var(--accent)]">
                    Studio
                  </Link>
                </li>
                <li>
                  <Link href="/docs" className="text-[color:var(--foreground)] hover:text-[color:var(--accent)]">
                    Documentation
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[color:var(--muted)]">
                Resources
              </p>
              <ul className="space-y-2">
                <li>
                  <a
                    href="https://fal.ai/models/fal-ai/seedance-2/text-to-video"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[color:var(--foreground)] hover:text-[color:var(--accent)]"
                  >
                    Seedance 2.0 on fal.ai
                  </a>
                </li>
                <li>
                  <a
                    href="https://fal.ai/pricing"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[color:var(--foreground)] hover:text-[color:var(--accent)]"
                  >
                    fal.ai pricing
                  </a>
                </li>
                <li>
                  <a
                    href="https://fal.ai/dashboard/keys"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[color:var(--foreground)] hover:text-[color:var(--accent)]"
                  >
                    Get an API key
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[color:var(--muted)]">
                About
              </p>
              <ul className="space-y-2">
                <li>
                  <a href="https://github.com/rodneyhoke/seedance-studio" className="text-[color:var(--foreground)] hover:text-[color:var(--accent)]">
                    GitHub
                  </a>
                </li>
                <li>
                  <Link href="/studio" className="text-[color:var(--foreground)] hover:text-[color:var(--accent)]">
                    Open Studio
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div
          className="flex flex-col justify-between gap-2 border-t pt-5 text-xs text-[color:var(--muted)] sm:flex-row sm:items-center"
          style={{ borderColor: "var(--border)" }}
        >
          <p>Built on fal.ai. Seedance 2.0 by ByteDance. MIT license.</p>
          <p>
            Visitor keys live in localStorage only. Never sent to our servers beyond
            per-request proxy forwarding.
          </p>
        </div>
      </div>
    </footer>
  );
}
