import type { Metadata } from "next";
import { TopBar } from "@/components/topbar";
import { Footer } from "@/components/footer";
import { Studio } from "@/components/studio/studio";

export const metadata: Metadata = {
  title: "Studio",
  description:
    "Generate 4 to 15 second videos with ByteDance Seedance 2.0. Text-to-video and image-to-video with native audio, seven aspect ratios, and cinematic 720p output.",
  alternates: {
    canonical: "/studio",
  },
};

export default function StudioPage() {
  return (
    <>
      <TopBar active="studio" />
      <main className="min-h-[calc(100dvh-3.5rem)]">
        <Studio />
      </main>
      <Footer />
    </>
  );
}
