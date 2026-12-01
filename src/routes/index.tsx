import { createFileRoute } from "@tanstack/react-router";
import { StudioShell } from "@/components/dove/studio-shell";
import { FinalCTA, FirstImpressions, Hero, Steps, StoryStrip, TemplateGallery } from "@/components/dove/sections";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "DOVE — Every beautiful story has a first frame." },
      { name: "description", content: "Turn the day you first met into a beautiful, shareable keepsake: pick a design, download it as a PNG, or publish a memory page with a QR code." },
      { property: "og:title", content: "DOVE — Every beautiful story has a first frame." },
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
      <FinalCTA />
    </StudioShell>
  );
}
