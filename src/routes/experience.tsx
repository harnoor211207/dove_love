import { createFileRoute } from "@tanstack/react-router";
import { StudioShell } from "@/components/dove/studio-shell";
import { FinalCTA, FirstImpressions, Steps } from "@/components/dove/sections";

export const Route = createFileRoute("/experience")({
  head: () => ({
    meta: [
      { title: "The experience — DOVE" },
      { name: "description", content: "Remember the day, make it yours, keep it forever. See how a first meeting becomes a keepsake." },
      { property: "og:title", content: "The experience — DOVE" },
      { property: "og:description", content: "From an ordinary day to a beautiful keepsake." },
      { property: "og:type", content: "website" },
    ],
  }),
  component: () => (
    <StudioShell>
      <div className="dv-page-intro">
        <p className="dv-eyebrow">The experience</p>
        <h1>Some days change everything.</h1>
        <p className="dv-lede">The place. The conversation. The first thing you noticed. Give the details you never want to forget somewhere beautiful to live.</p>
      </div>
      <Steps />
      <FirstImpressions />
      <FinalCTA />
    </StudioShell>
  ),
});
