import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Link } from "@tanstack/react-router";
import QRCode from "qrcode";
import { ArrowRight, Download, Images, QrCode, Share2 } from "lucide-react";
import { Keepsake } from "./keepsake";
import { FirstImpressionReveal } from "./reveal";
import { CreateButton } from "./studio-shell";
import { Blossom, Bouquet, Daisy, Deco, Fern, HeartShape, Lavender, Sparkle, Sprig } from "./ornaments";
import { TEMPLATES, encodeSelfContainedId, sampleMemory, shareUrl, type Memory } from "@/lib/memory";

const lisbon: Memory = {
  nameA: "Maya",
  nameB: "Arjun",
  date: "2023-03-02",
  place: "A rainy bus stop in Lisbon",
  impressionA: "He offered me half of an umbrella that was far too small for two.",
  impressionB: "She was humming a song I knew. I pretended to wait for the wrong bus.",
  quote: "Two strangers, one umbrella, and the bus we both missed.",
};

/* ------------------------------ Hero ------------------------------ */
export function Hero() {
  const art = useRef<HTMLDivElement>(null);
  const tilt = (e: PointerEvent<HTMLDivElement>) => {
    const el = art.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--rx", `${((e.clientY - r.top) / r.height - 0.5) * -6}deg`);
    el.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 8}deg`);
  };
  const untilt = () => {
    art.current?.style.setProperty("--rx", "0deg");
    art.current?.style.setProperty("--ry", "0deg");
  };

  return (
    <section className="dv-hero">
      <Deco className="dv-float dv-hero-sprig-l" viewBox="-150 -300 300 320">
        <g transform="rotate(18)">
          <Bouquet palette="blush" scale={1.1} />
        </g>
      </Deco>
      <div className="dv-hero-copy">
        <p className="dv-eyebrow">
          <HeartGlyph /> For the day two people met
        </p>
        <h1>
          Before you were <em>us</em>, there was a hello.
        </h1>
        <p className="dv-lede dv-lede--lg">
          Dove keeps the day you met — the place, the date, and the very first thing each of you noticed — in one beautiful keepsake
          card to download, share, and hold onto.
        </p>
        <div className="dv-hero-actions">
          <CreateButton>Create your memory</CreateButton>
          <a href="#designs" className="dv-btn dv-btn--ghost">
            See the eight designs
          </a>
        </div>
        <ul className="dv-hero-facts">
          <li>
            <Images size={20} /> Both of your photos
          </li>
          <li>
            <Download size={20} /> Print-ready PNG
          </li>
          <li>
            <QrCode size={20} /> A page with its own QR
          </li>
        </ul>
      </div>

      <div className="dv-hero-art" ref={art} onPointerMove={tilt} onPointerLeave={untilt} aria-label="Example keepsakes">
        <div className="dv-hero-stage">
          <div className="dv-hero-back">
            <Keepsake template="midnight" memory={lisbon} />
          </div>
          <div className="dv-hero-front">
            <Keepsake template="letter" memory={sampleMemory} />
          </div>
          <div className="dv-hero-slip" aria-hidden="true">
            <span className="dv-tape" />
            <small>James noticed…</small>
            “She smiled like we had known each other forever.”
          </div>
          <div className="dv-hero-note" aria-hidden="true">
            the day we met
            <svg viewBox="0 0 120 60" width="96" height="48">
              <path d="M4 10 C 40 4, 80 18, 100 46" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
              <path d="M88 44 L101 48 L103 34" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <Deco className="dv-twinkle dv-hero-spark1" viewBox="-20 -20 40 40">
            <Sparkle s={16} fill="#c9a86a" />
          </Deco>
          <Deco className="dv-twinkle dv-hero-spark2" viewBox="-20 -20 40 40">
            <Sparkle s={12} fill="#b5532f" />
          </Deco>
          <Deco className="dv-float dv-hero-daisy" viewBox="-60 -60 120 120">
            <Daisy r={46} color="#fffaf0" center="#d6a54a" />
          </Deco>
        </div>
      </div>
    </section>
  );
}

function HeartGlyph() {
  return (
    <svg width="14" height="14" viewBox="-12 -12 24 24" aria-hidden="true" style={{ marginRight: 8, verticalAlign: "-1px" }}>
      <HeartShape size={20} fill="currentColor" />
    </svg>
  );
}

/* ------------------------- Ribbon / marquee ------------------------ */
const MOMENTS = [
  "a missed train",
  "a borrowed umbrella",
  "the third bench by the fountain",
  "a friend of a friend",
  "the café on the corner",
  "a wrong number",
  "the last seat on the bus",
  "a library book, two hands",
];

export function StoryStrip() {
  const row = MOMENTS.map((m, i) => (
    <span key={i}>
      {m}
      <i aria-hidden="true">✦</i>
    </span>
  ));
  return (
    <div className="dv-strip">
      <p className="dv-strip-lead">
        Every story starts <em>somewhere.</em>
      </p>
      <div className="dv-marquee" aria-label={`Like ${MOMENTS.join(", ")}.`}>
        <div className="dv-marquee-track">
          <div>{row}</div>
          <div aria-hidden="true">{row}</div>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------- How it works ---------------------------- */
export function Steps() {
  return (
    <section id="how" className="dv-section dv-steps-section" aria-labelledby="how-h">
      <div className="dv-section-head dv-up">
        <div>
          <p className="dv-eyebrow">How it works</p>
          <h2 id="how-h" className="dv-h2">
            From one day to forever, in three small steps.
          </h2>
        </div>
        <p className="dv-lede">No accounts and no waiting. Just the two of you and a few details you never want to lose.</p>
      </div>
      <ol className="dv-steps">
        <li className="dv-step dv-up">
          <span className="dv-step-n">i.</span>
          <div className="dv-step-art dv-step-art--note" aria-hidden="true">
            <span className="dv-tape" />
            <p>14 September · the café on Rue Cler</p>
            <p>he laughed at his own joke…</p>
          </div>
          <h3>Remember</h3>
          <p>Your names, the day, the place, and what you each noticed first — plus a photo of each of you.</p>
        </li>
        <li className="dv-step dv-up">
          <span className="dv-step-n">ii.</span>
          <div className="dv-step-art dv-step-art--fan" aria-hidden="true">
            <Keepsake template="pressed" memory={sampleMemory} />
            <Keepsake template="cinema" memory={lisbon} />
            <Keepsake template="polaroid" memory={sampleMemory} />
          </div>
          <h3>Make it yours</h3>
          <p>Choose from eight hand-made designs and watch your card come together with every word you type.</p>
        </li>
        <li className="dv-step dv-up">
          <span className="dv-step-n">iii.</span>
          <div className="dv-step-art dv-step-art--env" aria-hidden="true">
            <svg viewBox="0 0 220 150">
              <rect x="10" y="20" width="200" height="120" rx="6" fill="#e9d2ad" />
              <path d="M10 26 L110 92 L210 26" fill="#dcbb8d" />
              <path d="M10 140 L90 80 M210 140 L130 80" stroke="#c9a77c" strokeWidth="2" />
              <circle cx="110" cy="90" r="20" fill="#b5532f" />
              <g transform="translate(110 91)">
                <HeartShape size={18} fill="#ffe4d4" />
              </g>
            </svg>
          </div>
          <h3>Keep it forever</h3>
          <p>Download a print-ready card, or send a memory page with its own QR code to the one who was there.</p>
        </li>
      </ol>
    </section>
  );
}

/* ------------------------------ Gallery ------------------------------ */
export function TemplateGallery({ full = false }: { full?: boolean }) {
  return (
    <section id="designs" className="dv-gallery" aria-labelledby="gallery-h">
      <Deco className="dv-gallery-fern" viewBox="-80 -520 160 540">
        <Fern len={500} color="#a3a982" />
      </Deco>
      <Deco className="dv-gallery-lav" viewBox="-60 -480 120 500">
        <Lavender len={460} color="#b4a2c6" />
      </Deco>
      <div className="dv-section">
        <div className="dv-section-head dv-up">
          <div>
            <p className="dv-eyebrow">The collection</p>
            <h2 id="gallery-h" className="dv-h2">
              Eight ways to frame the same hello.
            </h2>
          </div>
          {!full && (
            <Link to="/templates" className="dv-link">
              Explore the collection <ArrowRight size={18} />
            </Link>
          )}
        </div>
        <div className="dv-gallery-grid">
          {TEMPLATES.map((t, i) => (
            <Link
              key={t.id}
              to="/create"
              search={{ template: t.id }}
              className="dv-gallery-card dv-up"
              style={{ ["--tilt" as string]: `${i % 2 ? 1.6 : -1.6}deg` }}
              aria-label={`Create with the ${t.name} design`}
            >
              <div className="dv-gallery-stage">
                <Keepsake template={t.id} memory={i % 3 === 1 ? lisbon : sampleMemory} />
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

/* --------------------------- First impressions --------------------------- */
export function FirstImpressions() {
  return (
    <section className="dv-impressions-wrap">
      <Deco className="dv-float dv-imp-flower" viewBox="-150 -280 300 300">
        <g transform="rotate(-24)">
          <Bouquet palette="terra" scale={1} />
        </g>
      </Deco>
      <div className="dv-section dv-impressions" aria-labelledby="impressions-h">
        <div className="dv-up">
          <p className="dv-eyebrow">First impressions</p>
          <h2 id="impressions-h" className="dv-h2">
            The things you noticed before you knew.
          </h2>
          <p className="dv-lede">
            Each of you writes down the first thing you thought of the other. On your memory page, those words wait in two sealed
            envelopes — open one at a time, or both together.
          </p>
          <p className="dv-hint">go on, open one ↘</p>
        </div>
        <div className="dv-up">
          <FirstImpressionReveal
            notes={[
              { from: sampleMemory.nameA, about: sampleMemory.nameB, text: sampleMemory.impressionA },
              { from: sampleMemory.nameB, about: sampleMemory.nameA, text: sampleMemory.impressionB },
            ]}
          />
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ Made to keep ------------------------------ */
export function MadeToKeep() {
  const [qr, setQr] = useState("");
  const [url, setUrl] = useState("");
  useEffect(() => {
    const link = shareUrl(window.location.origin, encodeSelfContainedId({ memory: lisbon, template: "cinema" }));
    setUrl(link);
    QRCode.toDataURL(link, { margin: 1, width: 360, color: { dark: "#2a1b14", light: "#fffaf0" } })
      .then(setQr)
      .catch(() => setQr(""));
  }, []);

  return (
    <section className="dv-section dv-keep" aria-labelledby="keep-h">
      <div className="dv-keep-art dv-up">
        <Keepsake template="cinema" memory={lisbon} />
        <div className="dv-keep-qr">
          <span className="dv-tape" />
          {qr ? <img src={qr} alt="QR code that opens Maya and Arjun’s memory page" width={180} height={180} /> : <div className="dv-qr-skeleton" />}
          <small>scan me ♡</small>
        </div>
      </div>
      <div className="dv-up">
        <p className="dv-eyebrow">Made to keep</p>
        <h2 id="keep-h" className="dv-h2">
          One card. Everything about the day.
        </h2>
        <ul className="dv-keep-list">
          <li>
            <Download size={26} strokeWidth={1.6} />
            <div>
              <b>A print-ready keepsake</b>
              <span>A crisp 2160 × 2700 image with both photos, both first impressions and your line — framed, ready to print.</span>
            </div>
          </li>
          <li>
            <Share2 size={26} strokeWidth={1.6} />
            <div>
              <b>A page of its own</b>
              <span>Every memory gets a shareable page, with the card and the two sealed envelopes waiting to be opened.</span>
            </div>
          </li>
          <li>
            <QrCode size={26} strokeWidth={1.6} />
            <div>
              <b>A QR code that really works</b>
              <span>
                Scan the one here — it opens{" "}
                {url ? (
                  <a href={url} className="dv-inline-link">
                    Maya &amp; Arjun’s memory page
                  </a>
                ) : (
                  "a real memory page"
                )}
                .
              </span>
            </div>
          </li>
        </ul>
        <CreateButton>Make yours now</CreateButton>
      </div>
    </section>
  );
}

/* ------------------------------ Final CTA ------------------------------ */
export function FinalCTA() {
  return (
    <section className="dv-final" aria-labelledby="final-h">
      <Deco className="dv-final-bq dv-final-bq--l" viewBox="-150 -280 300 300">
        <g transform="rotate(30)">
          <Bouquet palette="night" scale={1.05} />
        </g>
      </Deco>
      <Deco className="dv-final-bq dv-final-bq--r" viewBox="-150 -280 300 300">
        <g transform="scale(-1 1) rotate(30)">
          <Bouquet palette="night" scale={1.05} />
        </g>
      </Deco>
      <p className="dv-eyebrow dv-eyebrow--light">For the beginning you never planned</p>
      <h2 id="final-h">
        It started with <em>one hello.</em>
      </h2>
      <p>Keep it, before the little details fade.</p>
      <CreateButton variant="light">Preserve your meeting</CreateButton>
      <Deco className="dv-final-blooms" viewBox="-120 -40 240 80">
        <g transform="translate(-70 0)">
          <Blossom r={16} color="#e7b7b4" center="#c9a86a" />
        </g>
        <g transform="translate(0 4)">
          <HeartShape size={18} fill="#e8a27f" />
        </g>
        <g transform="translate(70 0) rotate(20)">
          <Blossom r={16} color="#f3d5cf" center="#c9a86a" />
        </g>
        <g transform="translate(-110 10) rotate(-70)">
          <Sprig len={50} leaves={4} leafLen={14} leafW={5} leaf="#b9a36c" stem="#a8915a" />
        </g>
      </Deco>
    </section>
  );
}
