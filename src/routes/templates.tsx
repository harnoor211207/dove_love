import { createFileRoute } from "@tanstack/react-router";
import { StudioShell } from "@/components/dove/studio-shell";
import { FinalCTA, TemplateGallery } from "@/components/dove/sections";

export const Route = createFileRoute("/templates")({
  head: () => ({
    meta: [
      { title: "Templates — Dove" },
      { name: "description", content: "Eight hand-made keepsake designs, from Love Letter to Midnight Romance." },
      { property: "og:title", content: "Templates — Dove" },
      { property: "og:description", content: "Every memory has its own style." },
      { property: "og:type", content: "website" },
    ],
  }),
  component: () => (
    <StudioShell>
      <div className="dv-page-intro">
        <p className="dv-eyebrow">The collection</p>
        <h1>Find a home for your memory.</h1>
        <p className="dv-lede">Eight compositions, one unforgettable beginning. Choose one to start creating — you can switch any time.</p>
      </div>
      <TemplateGallery full />
      <FinalCTA />
    </StudioShell>
  ),
});
