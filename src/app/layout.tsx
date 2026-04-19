import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { ToastHost } from "@/components/toast-host";
import { SettingsProvider } from "@/components/settings-provider";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const SITE_URL = "https://seedance-studio.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Seedance Studio. Prompts into 15-second videos",
    template: "%s. Seedance Studio",
  },
  description:
    "A polished free tool for generating 4-15 second videos from prompts using ByteDance Seedance 2.0 on fal.ai. Bring your own API key. 12-file multimodal refs, native audio, 720p.",
  keywords: [
    "Seedance 2.0",
    "Seedance Studio",
    "ByteDance",
    "fal.ai",
    "text to video",
    "image to video",
    "AI video generator",
    "Next.js",
  ],
  authors: [{ name: "Rodney Hoke" }],
  creator: "Rodney Hoke",
  openGraph: {
    type: "website",
    siteName: "Seedance Studio",
    title: "Seedance Studio. Prompts into 15-second videos",
    description:
      "A polished free tool for generating 4-15 second videos from prompts using ByteDance Seedance 2.0 on fal.ai. Bring your own API key.",
    url: SITE_URL,
    images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Seedance Studio",
    description:
      "Generate 4-15 second videos from prompts using ByteDance Seedance 2.0 on fal.ai.",
    images: ["/opengraph-image"],
  },
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: "/icon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
    { media: "(prefers-color-scheme: dark)", color: "#0e0e14" },
  ],
  width: "device-width",
  initialScale: 1,
};

const themeBootScript = `
(function(){
  try {
    var stored = localStorage.getItem("seedance-studio-theme");
    var theme = stored === "light" ? "light" : "dark";
    if (theme === "dark") document.documentElement.classList.add("dark");
  } catch (e) {
    document.documentElement.classList.add("dark");
  }
})();
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body>
        <SettingsProvider>
          {children}
          <ToastHost />
        </SettingsProvider>
      </body>
    </html>
  );
}
