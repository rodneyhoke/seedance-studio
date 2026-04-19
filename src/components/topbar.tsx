"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BookText, Github, Moon, Settings, Sun } from "lucide-react";
import { useSettings } from "./settings-provider";
import { applyThemeClass, getInitialTheme, setStoredTheme, subscribeTheme, type Theme } from "@/lib/theme";
import { Logo } from "./logo";

type Props = {
  active?: "home" | "studio" | "docs";
  repoUrl?: string;
};

export function TopBar({ active, repoUrl = "https://github.com/rodneyhoke/seedance-studio" }: Props) {
  const { open } = useSettings();
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    const initial = getInitialTheme();
    setTheme(initial);
    applyThemeClass(initial);
    const unsub = subscribeTheme((t) => setTheme(t));
    return () => unsub();
  }, []);

  const toggleTheme = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setStoredTheme(next);
    setTheme(next);
  };

  return (
    <header
      className="sticky top-0 z-40 border-b backdrop-blur"
      style={{
        borderColor: "var(--border)",
        background: "color-mix(in oklab, var(--background) 82%, transparent)",
      }}
    >
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-4 px-4 md:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 focus-ring"
          aria-label="Seedance Studio home"
        >
          <Logo className="size-7" />
          <span className="text-[15px] font-semibold tracking-tight">
            Seedance Studio
          </span>
        </Link>

        <nav className="flex items-center gap-1" aria-label="Primary">
          <Link
            href="/studio"
            className={`hidden h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium transition-colors sm:inline-flex focus-ring ${
              active === "studio"
                ? "bg-[color:var(--surface-2)] text-[color:var(--foreground)]"
                : "text-[color:var(--muted)] hover:text-[color:var(--foreground)] hover:bg-[color:var(--surface-2)]"
            }`}
          >
            Studio
          </Link>
          <Link
            href="/docs"
            className={`hidden h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium transition-colors sm:inline-flex focus-ring ${
              active === "docs"
                ? "bg-[color:var(--surface-2)] text-[color:var(--foreground)]"
                : "text-[color:var(--muted)] hover:text-[color:var(--foreground)] hover:bg-[color:var(--surface-2)]"
            }`}
          >
            <BookText className="size-4" />
            Docs
          </Link>
          <a
            href={repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-[color:var(--muted)] transition-colors hover:text-[color:var(--foreground)] hover:bg-[color:var(--surface-2)] sm:inline-flex focus-ring"
          >
            <Github className="size-4" />
            GitHub
          </a>
          <span className="mx-1 hidden h-5 w-px bg-[color:var(--border)] sm:block" />
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="btn btn-ghost btn-icon btn-sm focus-ring"
          >
            {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </button>
          <button
            type="button"
            onClick={open}
            aria-label="Open settings"
            className="btn btn-ghost btn-icon btn-sm focus-ring"
          >
            <Settings className="size-4" />
          </button>
        </nav>
      </div>
    </header>
  );
}
