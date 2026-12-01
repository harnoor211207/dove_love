import { createFileRoute } from "@tanstack/react-router";
import { StudioShell } from "@/components/dove/studio-shell";
import { FinalCTA, TemplateGallery } from "@/components/dove/sections";

export const Route = createFileRoute("/templates")({
  head: () => ({
    meta: [
      { title: "Templates — DOVE" },
      { name: "description", content: "Editorial, Polaroid, Film and Minimal: four distinct ways to keep the day you met." },
      { property: "og:title", content: "Templates — DOVE" },
      { property: "og:description", content: "Every memory has its own style." },
      { property: "og:type", content: "website" },
    ],
  }),
  component: () => (
    <StudioShell>
      <div className="dv-page-intro">
        <p className="dv-eyebrow">The collection</p>
        <h1>Find a home for your memory.</h1>
        <p className="dv-lede">Four compositions, one unforgettable beginning. Choose one to start creating.</p>
      </div>
      <TemplateGallery full />
      <FinalCTA />
    </StudioShell>
  ),
});
