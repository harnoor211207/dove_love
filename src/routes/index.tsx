import { createFileRoute } from "@tanstack/react-router";
import { StudioShell } from "@/components/dove/studio-shell";
import { FinalCTA, FirstImpressions, Hero, MadeToKeep, Steps, StoryStrip, TemplateGallery } from "@/components/dove/sections";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dove — Before you were us, there was a hello." },
      { name: "description", content: "Keep the day you met — the place, the date and the first thing you each noticed — in one keepsake card to download, share and scan." },
      { property: "og:title", content: "Dove — Before you were us, there was a hello." },
      { property: "og:description", content: "A digital keepsake for the day two people met." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <StudioShell>
      <Hero />
      <StoryStrip />
      <Steps />
      <TemplateGallery />
      <FirstImpressions />
      <MadeToKeep />
      <FinalCTA />
    </StudioShell>
  );
}
