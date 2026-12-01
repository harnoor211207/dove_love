import { createFileRoute } from "@tanstack/react-router";
import { StudioShell } from "@/components/dove/studio-shell";
import { FinalCTA } from "@/components/dove/sections";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "Our story — Dove" },
      { name: "description", content: "Dove is a digital keepsake studio for the beautiful details of the day you first met." },
      { property: "og:title", content: "Our story — Dove" },
      { property: "og:description", content: "We believe the smallest details are often the ones worth keeping." },
      { property: "og:type", content: "website" },
    ],
  }),
  component: () => (
    <StudioShell>
      <div className="dv-page-intro">
        <p className="dv-eyebrow">A moment, kept.</p>
        <h1>For the beginnings you never planned.</h1>
      </div>
      <div className="dv-prose">
        <p>A shared table. A missed train. A friend of a friend. The days that become our favourite stories rarely announce themselves.</p>
        <p>Dove is a keepsake studio for those beginnings: a place for the names, the little details, and the things we noticed before we knew.</p>
        <p>Not grand gestures. Just a beautiful reminder of where your story started.</p>
      </div>
      <FinalCTA />
    </StudioShell>
  ),
});
