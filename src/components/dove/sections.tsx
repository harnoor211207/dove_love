import { Link } from "@tanstack/react-router";
import { ArrowRight, LayoutTemplate, PenLine, Share2 } from "lucide-react";
import { Keepsake } from "./keepsake";
import { FirstImpressionReveal } from "./reveal";
import { CreateButton } from "./studio-shell";
import { TEMPLATES, sampleMemory } from "@/lib/memory";

export function Hero() {
  return (
    <section className="dv-hero">
      <div className="dv-hero-copy">
        <p className="dv-eyebrow">A digital keepsake studio</p>
        <h1>
          Every beautiful story has a <em>first frame.</em>
        </h1>
        <p className="dv-lede dv-lede--lg">
          Capture the day two people met — the names, the place, the very first thing you each noticed — and keep it as a
          keepsake you can download, share and scan.
        </p>
        <div className="dv-hero-actions">
          <CreateButton>Create your memory</CreateButton>
          <a href="#how" className="dv-btn dv-btn--ghost">
            See how it works
          </a>
        </div>
        <ul className="dv-hero-facts">
          <li>Free, no sign-up</li>
          <li>Four hand-built designs</li>
          <li>Ready in two minutes</li>
        </ul>
      </div>
      <div className="dv-hero-art" aria-label="Example keepsake">
        <div className="dv-hero-back">
          <Keepsake template="polaroid" memory={{ ...sampleMemory, place: "A rainy bus stop in Lisbon", date: "2023-03-02" }} />
        </div>
        <div className="dv-hero-front">
          <Keepsake template="editorial" memory={sampleMemory} />
        </div>
        <div className="dv-hero-note" aria-hidden="true">
          the day we met ↗
        </div>
      </div>
    </section>
  );
}

export function StoryStrip() {
  return (
    <div className="dv-strip" role="presentation">
      <span>Not just a date.</span>
      <em>The start of a story.</em>
    </div>
  );
}

export function Steps() {
  const steps = [
    { n: "01", icon: PenLine, title: "Remember", text: "Add your names, the day, the place and the first thing you each noticed. Seven small details." },
    { n: "02", icon: LayoutTemplate, title: "Make it yours", text: "Pick Editorial, Polaroid, Film or Minimal and watch the card update with every keystroke." },
    { n: "03", icon: Share2, title: "Keep it forever", text: "Download a crisp PNG, or publish a memory page with a QR code for the other person to open." },
  ];
  return (
    <section id="how" className="dv-section" aria-labelledby="how-h">
      <p className="dv-eyebrow">How it works</p>
      <h2 id="how-h" className="dv-h2">
        From one day to forever, in three steps.
      </h2>
      <ol className="dv-steps">
        {steps.map(({ n, icon: Icon, title, text }) => (
          <li key={n} className="dv-step">
            <span className="dv-step-n">{n}</span>
            <Icon size={30} strokeWidth={1.5} aria-hidden="true" />
            <h3>{title}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function TemplateGallery({ full = false }: { full?: boolean }) {
  return (
    <section className="dv-gallery" aria-labelledby="gallery-h">
      <div className="dv-section">
        <div className="dv-section-head">
          <div>
            <p className="dv-eyebrow">The collection</p>
            <h2 id="gallery-h" className="dv-h2">
              Four ways to frame the same moment.
            </h2>
          </div>
          {!full && (
            <Link to="/templates" className="dv-link">
              Explore the collection <ArrowRight size={18} />
            </Link>
          )}
        </div>
        <div className="dv-gallery-grid">
          {TEMPLATES.map((t) => (
            <Link key={t.id} to="/create" search={{ template: t.id }} className={`dv-gallery-card dv-gallery-card--${t.id}`} aria-label={`Create with the ${t.name} template`}>
              <div className="dv-gallery-stage">
                <Keepsake template={t.id} memory={sampleMemory} />
              </div>
              <div className="dv-gallery-meta">
                <h3>{t.name}</h3>
                <p>{t.tagline}</p>
                <span>
                  Use this design <ArrowRight size={16} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FirstImpressions() {
  return (
    <section className="dv-section dv-impressions" aria-labelledby="impressions-h">
      <div>
        <p className="dv-eyebrow">First impressions</p>
        <h2 id="impressions-h" className="dv-h2">
          The things we noticed before we knew.
        </h2>
        <p className="dv-lede">
          Each of you writes what you first thought of the other. On the memory page those thoughts arrive as two sealed envelopes — open one, or both.
        </p>
        <p className="dv-lede dv-hint">Try it — tap an envelope.</p>
      </div>
      <FirstImpressionReveal
        notes={[
          { from: sampleMemory.nameA, about: sampleMemory.nameB, text: sampleMemory.impressionA },
          { from: sampleMemory.nameB, about: sampleMemory.nameA, text: sampleMemory.impressionB },
        ]}
      />
    </section>
  );
}

export function FinalCTA() {
  return (
    <section className="dv-final" aria-labelledby="final-h">
      <p className="dv-eyebrow dv-eyebrow--light">For the beginning you never planned</p>
      <h2 id="final-h">It started with one day.</h2>
      <p>Give that day a place to stay — before the details fade.</p>
      <CreateButton variant="light">Preserve your meeting</CreateButton>
    </section>
  );
}
