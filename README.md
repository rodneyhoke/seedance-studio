# Seedance Studio. Prompts into 15-second Videos

![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178c6?logo=typescript&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-15-000000?logo=nextdotjs&logoColor=white)
![License: MIT](https://img.shields.io/badge/license-MIT-22c55e)
<img width="1383" height="1156" alt="image" src="https://github.com/user-attachments/assets/49fd73ab-6fd4-454d-9057-791435f9a26b" />

Seedance Studio is a polished single-purpose web app for turning text prompts and reference images into 4 to 15 second videos using the ByteDance **Seedance 2.0 API** on **fal.ai**. It is a clean frontend, not a marketing site or a blog. You land on the studio, type a prompt, adjust a small set of parameters, and watch a **text-to-video** or **image-to-video** render come back with native audio. The project is open source under MIT, built with **Next.js** 15, React 19, Tailwind CSS v4, and the official `@fal-ai/client` SDK.

The studio uses your own fal API key, held in your browser&apos;s localStorage and forwarded per-request through a minimal proxy route. There is no database, no authentication, no server-side key, and no account system.

- Live demo: _to be filled in after deploy_
- Repository: _to be filled in after push_

## Features

- **Text to video** using Seedance 2.0, including a cheaper **fast tier** endpoint for rapid iteration.
- **Image to video** mode with drag-and-drop upload, 10 MB limit, JPEG / PNG / WebP, fal.ai storage upload under the hood.
- **4 to 15 second durations** with one-click duration selection. Auto duration is also supported by the underlying API.
- **Seven aspect ratios**: auto, 21:9, 16:9, 4:3, 1:1, 3:4, 9:16. Useful for ultrawide cinematic or vertical short-form.
- **720p or 480p** resolution. Same rate, so 480p is free acceleration for drafts.
- **Native audio** toggle. Seedance 2.0 generates ambient beds, foley, and lip-synced dialogue.
- **Seed input** for reproducible generations. Leave blank for a fresh roll each render.
- **Live cost estimator** that recomputes from duration and fast-tier toggle. Rates pulled from fal.ai pricing.
- **Cancel mid-render** via button or the `Esc` key, using a proper `AbortController` chain.
- **Keyboard shortcuts**: `Ctrl + Enter` / `Cmd + Enter` to submit from the prompt textarea, `Esc` to cancel.
- **History strip** backed by localStorage, capped at 10 entries. Click to re-load prompt + params; delete individually.
- **Content policy explainer** modal for the common ByteDance face-filter failure, so users know why a clean-looking prompt bounced.
- **Dark mode default** with a light-mode toggle that persists across sessions.
- **SEO ready**: metadata, `robots.txt`, `sitemap.xml`, Open Graph image via `next/og`, JSON-LD `WebSite` schema.

## Quick start

```bash
# 1. Clone
git clone https://github.com/your-name/seedance-studio.git
cd seedance-studio

# 2. Install (pnpm recommended, npm and yarn also work)
pnpm install

# 3. Grab a fal API key
#    https://fal.ai/dashboard/keys
#    Keys look like: fal_xxxxxxxxxxxxxxxxxxxxxxxxxx

# 4. Run the dev server
pnpm dev
```

Then open http://localhost:3000, click the gear icon in the top bar, and paste your key. That is the only setup step.

## Tech stack

| Layer | Choice | Notes |
| --- | --- | --- |
| Framework | Next.js 15 (App Router) | Server Components for static pages, Client Components for the studio. |
| UI runtime | React 19 | Concurrent features, strict mode. |
| Language | TypeScript 5.7 | `"strict": true` across the workspace. |
| Styling | Tailwind CSS v4 | Inline `@theme` tokens, OKLCH color space, zero config files beyond PostCSS. |
| Icons | lucide-react | Tree-shaken, no wrapper. |
| API client | @fal-ai/client | Queue submit + poll + result via a server proxy. |
| Storage | Browser localStorage | Key, history, and theme only. Nothing server-side. |
| Fonts | Inter + JetBrains Mono | Served by `next/font/google`. |

## Environment variables

Seedance Studio does **not** read a server-side `FAL_KEY`. Keys live in the visitor&apos;s browser. The server proxy verifies the shape of the `x-fal-user-key` header on every request and forwards it as the `Authorization: Key ...` credential to `queue.fal.run`. If the header is missing, the proxy responds `401` with a hint, and the studio renders its "add key" card.

You do not need a `.env` file to run the app. The only keys in play are:

- `NEXT_TELEMETRY_DISABLED=1` (optional) to silence Next.js telemetry.

If you fork this project and wire up a database or analytics later, document those variables in your own README. Do not be tempted to hardcode a server-side fal key: the whole point of this pattern is that visitors bring their own.

## Directory structure

```
seedance-studio/
  public/                           # static assets
  src/
    app/
      api/
        fal/
          proxy/route.ts            # server proxy for queue.fal.run
      docs/page.tsx                 # short documentation page
      studio/page.tsx               # the studio shell
      icon.tsx                      # favicon via next/og
      layout.tsx                    # root layout + fonts + metadata
      opengraph-image.tsx           # 1200x630 OG card
      page.tsx                      # landing page
      robots.ts                     # robots.txt route
      sitemap.ts                    # sitemap.xml route
      globals.css                   # tailwind v4 theme + primitives
    components/
      footer.tsx                    # shared footer
      logo.tsx                      # wordmark SVG
      settings-dialog.tsx           # BYO key dialog
      settings-provider.tsx         # open/close context
      toast-host.tsx                # toast surface
      topbar.tsx                    # sticky top navigation
      studio/
        studio.tsx                  # top-level studio component
        param-controls.tsx          # duration / resolution / etc.
        image-uploader.tsx          # drag-and-drop image upload
        history-strip.tsx           # localStorage history
        preview-panel.tsx           # idle / running / done / error
        no-key-card.tsx             # prompt to open settings
        why-failed.tsx              # content-filter explainer
    lib/
      fal.ts                        # proxy-routed fal client
      history.ts                    # history storage
      seedance.ts                   # pricing, endpoints, params
      theme.ts                      # light / dark helper
      toast.ts                      # event-driven toasts
      user-key.ts                   # localStorage key store
  LICENSE
  README.md
  package.json
  tsconfig.json
  next.config.ts
  postcss.config.mjs
```

## How it works

The heart of the app is the `/api/fal/proxy` route. On every call, it:

1. Reads `x-fal-user-key` from the request. Rejects anything that does not match the `fal_[A-Za-z0-9_-]{20,}` shape with a `401`.
2. Reads `x-fal-target-url`. Confirms the host is in the small allowlist (`queue.fal.run`, `fal.run`, `rest.fal.ai`, `v3.fal.media`).
3. Forwards the method, body, and content type to the upstream URL, setting `Authorization: Key <user key>`. Returns the upstream response verbatim with `Cache-Control: no-store`.

The client-side `src/lib/fal.ts` wraps this for submit / status / result and exports a `falRun()` helper that the studio polls every two seconds. Upload support (for image-to-video) goes through the same proxy to hit `rest.fal.ai/storage/upload/initiate`, which returns a signed URL that the browser then `PUT`s bytes to directly.

Pricing is not guessed. `src/lib/seedance.ts` hard-codes the per-second USD rates from fal.ai pricing for Seedance 2.0 (standard = 0.014, fast = 0.0112). The cost widget simply multiplies by the selected duration and tier, so the figure matches what fal.ai will actually charge.

## Deployment

### One-click to Vercel

The fastest path:

1. Push the repo to GitHub.
2. Import it in Vercel.
3. Deploy with default settings. No environment variables needed.

The App Router output works on Vercel&apos;s default Node runtime. The OG image route uses `edge` runtime by default; you can switch to Node if your deploy target does not support edge functions.

### Manual deploy (any Node host)

```bash
pnpm install --frozen-lockfile
pnpm build
pnpm start
```

The app serves on port 3000 by default. Put it behind whatever reverse proxy you already use. Make sure your host forwards the `x-fal-user-key` and `x-fal-target-url` headers on the `/api/fal/proxy` route.

### Docker (optional)

A minimal multi-stage Dockerfile is left as an exercise because hosting preferences vary. The project has zero filesystem writes at runtime, so any stateless container orchestrator will work.

## FAQ

### Do I need a fal.ai account?

Yes. Seedance Studio is a frontend to the **Seedance 2.0 API** on fal.ai; you need your own key. Grab one for free at https://fal.ai/dashboard/keys. You only pay for renders you trigger.

### Where is my key stored?

In `localStorage` under `seedance-studio-fal-key`. It is forwarded to fal.ai through a small proxy route on each request and is never written to any database, log, or analytics backend.

### Why does the studio use a proxy instead of calling fal.ai directly?

Two reasons. First, putting the key in a request header the browser can see would leak it to browser network logs and anyone sharing your screen. Second, the proxy lets the app enforce an allowlist of upstream hosts, so a compromised client cannot redirect requests somewhere dangerous.

### What does a 15-second render cost?

At the time of writing, Seedance 2.0 is priced at 0.014 USD per second on the standard tier, so 15 seconds is about 0.21 USD. The fast tier drops to 0.0112 USD per second, or about 0.17 USD for 15 seconds. The cost widget in the studio reads from a single source file and should match what fal.ai charges; see `src/lib/seedance.ts` if the rates drift.

### My render just failed with "content policy violation". What happened?

Seedance 2.0 runs a ByteDance-side filter that rejects certain prompts and reference frames. The most common trigger is identifiable real-world faces, especially of public figures. The studio detects this failure mode and offers a "Why did this fail?" explainer with concrete suggestions. Re-rolling with a stylized prompt or a fresh seed typically fixes it.

### Can I use this for image-to-video with Seedance 2.0?

Yes. Switch the mode toggle to **Image to video**, drag in a JPEG / PNG / WebP up to 10 MB, and the studio will upload it to fal.ai&apos;s storage and pass the URL to the Seedance 2.0 image-to-video endpoint. Note that the fast tier is text-to-video only.

### Is there an API I can call from my own backend?

Not from Seedance Studio. Call the Seedance 2.0 API on fal.ai directly; the official `@fal-ai/client` works from both server and browser environments. If you want to build your own browser UI, this repo is a reasonable starting point: keep the proxy pattern, swap the studio screens for your own.

### Why no database?

Because we do not need one. History, theme, and key are all local. If you want server-side accounts, render quotas, or shared galleries, fork this repo and layer a database in. The proxy pattern leaves plenty of room for a first-party key path behind a login, but that is a different product.

### Can I self-host this for a team?

Yes. The app is stateless. Drop it behind your internal SSO of choice, store a shared `FAL_KEY` in an environment variable, and modify the proxy route to inject that key when the request comes from an authenticated user. The skeleton is designed to make that change obvious: there is one function doing the forwarding.

## License

MIT. See [LICENSE](./LICENSE).

## Credits

- **ByteDance Seed** for the Seedance 2.0 video model.
- **fal.ai** for hosting Seedance 2.0 with a clean queue API and generous free credits for new accounts.
- **Next.js** team for the App Router runtime and `next/og`.
- **@fal-ai/client** for the official SDK that inspired the thin wrapper used here.
- The broader open-source community behind **React**, **Tailwind CSS**, and **lucide-react**.

---

_Built with care. If you ship something cool with Seedance 2.0, drop the link in an issue; I collect these._
