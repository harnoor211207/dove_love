import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode, type Ref } from "react";
import { useFitText } from "@/lib/fit";
import {
  CARD_HEIGHT,
  CARD_WIDTH,
  formatDate,
  sampleMemory,
  type Memory,
  type Photos,
  type Template,
} from "@/lib/memory";
import {
  Blossom,
  Bouquet,
  ConstellationHeart,
  Daisy,
  Deco,
  Fern,
  HeartShape,
  Laurel,
  Lavender,
  Portrait,
  Sparkle,
  Sprig,
} from "./ornaments";

// Re-exported so older imports keep working.
export { TEMPLATES as templates, sampleMemory } from "@/lib/memory";
export type { Template, Memory } from "@/lib/memory";

/* ---------------------------------------------------------------- *
 * Layout helpers. Every card is a fixed 1080 × 1350 canvas; text
 * lives in fixed boxes and is sized by measurement (see lib/fit.ts),
 * so nothing can overflow, overlap or be clipped — in the preview
 * or in the PNG.
 * ---------------------------------------------------------------- */
const at = (left: number, top: number, width: number, height: number, extra?: CSSProperties): CSSProperties => ({
  position: "absolute",
  left,
  top,
  width,
  height,
  ...extra,
});

function Fit({
  min,
  max,
  box,
  className = "",
  children,
}: {
  min: number;
  max: number;
  box: CSSProperties;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`fit ${className}`} data-fit={`${min},${max}`} style={{ ...box, fontSize: max }}>
      <div className="fit-i">{children}</div>
    </div>
  );
}

function Names({ a, b, stacked = false }: { a: string; b: string; stacked?: boolean }) {
  return stacked ? (
    <>
      <span className="nm nm-block">{a}</span>
      <span className="nm nm-block">
        <span className="amp">&amp;</span> {b}
      </span>
    </>
  ) : (
    <>
      <span className="nm">{a}</span> <span className="amp">&amp;</span> <span className="nm">{b}</span>
    </>
  );
}

/** Deterministic star field for Midnight Romance. */
const STARS = (() => {
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: 90 }, () => ({ x: rnd() * 1080, y: rnd() * 1350, r: 0.6 + rnd() * 1.8, o: 0.25 + rnd() * 0.6 }));
})();

/* ---------------------------------------------------------------- */

export function KeepsakeCard({
  memory,
  template,
  photos = {},
  cardRef,
}: {
  memory: Memory;
  template: Template;
  photos?: Photos | undefined;
  cardRef?: Ref<HTMLDivElement> | undefined;
}) {
  const local = useRef<HTMLDivElement | null>(null);
  const setRef = useCallback(
    (el: HTMLDivElement | null) => {
      local.current = el;
      if (typeof cardRef === "function") cardRef(el);
      else if (cardRef && typeof cardRef === "object") (cardRef as { current: HTMLDivElement | null }).current = el;
    },
    [cardRef],
  );
  useFitText(local, `${template}|${JSON.stringify(memory)}|${!!photos.a}|${!!photos.b}`);

  const m = memory;
  const long = formatDate(m.date, "long") || "A day to remember";
  const numeric = formatDate(m.date, "numeric") || "00.00.00";
  const year = m.date ? m.date.slice(0, 4) : "";
  const pa = photos.a;
  const pb = photos.b;
  const ini = (s: string) => (s.trim()[0] ?? "").toUpperCase();
  const first = (s: string) => (s.trim().length > 14 ? (s.trim().split(/\s+/)[0] ?? s) : s.trim());

  return (
    <div
      ref={setRef}
      className={`dv-card dv-card--${template}`}
      style={{ width: CARD_WIDTH, height: CARD_HEIGHT }}
      role="img"
      aria-label={`${m.nameA} and ${m.nameB} met on ${long} at ${m.place}`}
    >
      {template === "letter" && (
        <>
          <div className="lt-paper" />
          <Deco className="lt-flap" viewBox="0 0 1080 330" style={at(0, 0, 1080, 330)}>
            <path d="M0 0 H1080 V40 L540 312 L0 40Z" fill="#ead6b8" />
            <path d="M0 40 L540 312 L1080 40" fill="none" stroke="#c9a77c" strokeWidth={2} />
            <path d="M36 54 L540 298 L1044 54" fill="none" stroke="#b08a5a" strokeWidth={1.4} strokeDasharray="2 8" strokeLinecap="round" />
          </Deco>
          <div className="lt-head" style={at(0, 70, 1080, 40)}>
            The day we met
          </div>
          <div className="lt-seal" style={at(478, 250, 124, 124)}>
            <span>
              {ini(m.nameA)}
              <i>&amp;</i>
              {ini(m.nameB)}
            </span>
          </div>
          <Portrait photo={pa} name={m.nameA} palette="blush" className="lt-cameo" style={at(96, 300, 228, 290, { transform: "rotate(-4deg)" })} />
          <Portrait photo={pb} name={m.nameB} palette="blush" className="lt-cameo" style={at(756, 300, 228, 290, { transform: "rotate(4deg)" })} />
          <Fit min={40} max={96} className="lt-names" box={at(344, 396, 392, 196)}>
            <Names a={m.nameA} b={m.nameB} />
          </Fit>
          <Fit min={22} max={36} className="lt-where" box={at(110, 612, 860, 84)}>
            {long} <span className="dot">·</span> {m.place}
          </Fit>
          <Deco style={at(390, 702, 300, 40)} viewBox="-150 -20 300 40">
            <path d="M-140 0 H-28 M28 0 H140" stroke="#b08a5a" strokeWidth={1.2} />
            <HeartShape size={22} fill="#b5532f" />
          </Deco>
          <Fit min={21} max={34} className="lt-body" box={at(120, 748, 840, 392)}>
            <p className="lt-para">
              <span className="lt-label">
                {m.nameA}, on first seeing {m.nameB}
              </span>
              {m.impressionA}
              <span className="lt-sign">— {first(m.nameA)}</span>
            </p>
            <p className="lt-para">
              <span className="lt-label">
                {m.nameB}, on first seeing {m.nameA}
              </span>
              {m.impressionB}
              <span className="lt-sign">— {first(m.nameB)}</span>
            </p>
          </Fit>
          <Fit min={22} max={40} className="lt-ps" box={at(210, 1146, 660, 120)}>
            <b>P.S.</b> {m.quote}
          </Fit>
          <Deco style={at(-40, 1080, 300, 300)}>
            <g transform="translate(10 150) rotate(38)">
              <Bouquet palette="blush" scale={0.85} />
            </g>
          </Deco>
          <Deco style={at(820, 1080, 300, 300)}>
            <g transform="translate(-10 150) scale(-1 1) rotate(38)">
              <Bouquet palette="blush" scale={0.85} />
            </g>
          </Deco>
          <div className="lt-mark" style={at(0, 1284, 1080, 30)}>
            kept with <span className="brand">Dove</span>
          </div>
        </>
      )}

      {template === "polaroid" && (
        <>
          <div className="po-wash" />
          <Deco style={at(820, 1080, 380, 380)}>
            <g transform="translate(70 200) rotate(-32)">
              <Bouquet palette="blush" scale={1.0} />
            </g>
          </Deco>
          <Deco style={at(-90, -90, 300, 300)} className="po-corner">
            <g transform="translate(80 80) rotate(140)">
              <Bouquet palette="blush" scale={0.7} />
            </g>
          </Deco>
          <Fit min={44} max={112} className="po-names" box={at(110, 58, 860, 172)}>
            <Names a={m.nameA} b={m.nameB} />
          </Fit>
          <Fit min={18} max={26} className="po-where" box={at(140, 236, 800, 64)}>
            {long} <span className="dot">✦</span> {m.place}
          </Fit>

          <div className="po-snap" style={at(78, 330, 430, 520, { transform: "rotate(-5deg)" })}>
            <div className="po-tape" />
            <Portrait photo={pa} name={m.nameA} palette="blush" className="po-photo" />
            <Fit min={26} max={52} className="po-cap" box={at(24, 424, 382, 82)}>
              {m.nameA}
            </Fit>
          </div>
          <div className="po-snap" style={at(574, 352, 430, 520, { transform: "rotate(4deg)" })}>
            <div className="po-tape po-tape--b" />
            <Portrait photo={pb} name={m.nameB} palette="blush" className="po-photo" />
            <Fit min={26} max={52} className="po-cap" box={at(24, 424, 382, 82)}>
              {m.nameB}
            </Fit>
          </div>
          <Deco style={at(480, 300, 120, 110)} viewBox="-60 -55 120 110">
            <HeartShape size={64} fill="none" stroke="#b5532f" strokeWidth={3} />
            <g transform="translate(26 -24)">
              <HeartShape size={22} fill="#d98b77" />
            </g>
          </Deco>

          <div className="po-note" style={at(100, 896, 880, 318, { transform: "rotate(-1.2deg)" })}>
            <Fit min={21} max={38} className="po-imp" box={at(40, 30, 380, 262)}>
              <span className="po-label">{m.nameA} noticed…</span>
              {m.impressionA}
            </Fit>
            <div className="po-note-rule" />
            <Fit min={21} max={38} className="po-imp" box={at(460, 30, 380, 262)}>
              <span className="po-label">{m.nameB} noticed…</span>
              {m.impressionB}
            </Fit>
          </div>
          <Fit min={22} max={40} className="po-quote" box={at(130, 1236, 740, 92)}>
            “{m.quote}”
          </Fit>
        </>
      )}

      {template === "pressed" && (
        <>
          <div className="pf-paper" />
          <Deco style={at(10, 300, 160, 520)} viewBox="-80 -500 160 520">
            <Lavender len={460} color="#a28fb8" />
            <g transform="translate(36 10) rotate(10)">
              <Lavender len={380} color="#b4a2c6" />
            </g>
          </Deco>
          <Deco style={at(930, 280, 150, 560)} viewBox="-75 -540 150 560">
            <g transform="rotate(-6)">
              <Fern len={500} color="#9aa57f" />
            </g>
          </Deco>
          <Deco style={at(880, 0, 220, 220)}>
            <g transform="translate(10 0) rotate(20)">
              <Daisy r={46} color="#fbf4e4" center="#d6a54a" />
            </g>
            <g transform="translate(-70 70)">
              <Daisy r={28} color="#f6ead2" center="#c9963c" />
            </g>
          </Deco>
          <Deco style={at(30, 30, 220, 220)}>
            <g transform="translate(-20 10)">
              <Blossom r={44} color="#e0a99a" center="#b98142" />
            </g>
            <g transform="translate(60 60) rotate(30)">
              <Sprig len={120} bend={20} leaves={6} leaf="#a3a982" stem="#8f9470" />
            </g>
          </Deco>
          <div className="pf-kicker" style={at(0, 70, 1080, 30)}>
            Herbarium · The day we met
          </div>
          <Fit min={40} max={92} className="pf-names" box={at(180, 104, 720, 162)}>
            <Names a={m.nameA} b={m.nameB} />
          </Fit>

          <Portrait photo={pa} name={m.nameA} palette="pressed" className="pf-arch" style={at(140, 292, 370, 470)} />
          <Portrait photo={pb} name={m.nameB} palette="pressed" className="pf-arch" style={at(570, 292, 370, 470)} />
          <div className="pf-tape" style={at(110, 720, 130, 36, { transform: "rotate(-24deg)" })} />
          <div className="pf-tape pf-tape--b" style={at(840, 720, 130, 36, { transform: "rotate(22deg)" })} />
          <Deco style={at(470, 470, 140, 160)} viewBox="-70 -80 140 160">
            <g transform="rotate(-12)">
              <Blossom r={26} color="#d9998b" center="#b0763d" />
            </g>
            <g transform="translate(18 52) rotate(30)">
              <Blossom r={15} color="#ead2b8" center="#b0763d" />
            </g>
          </Deco>

          <Fit min={21} max={36} className="pf-imp" box={at(120, 786, 410, 214)}>
            <span className="pf-label">{m.nameA} noticed</span>
            {m.impressionA}
          </Fit>
          <Fit min={21} max={36} className="pf-imp" box={at(550, 786, 410, 214)}>
            <span className="pf-label">{m.nameB} noticed</span>
            {m.impressionB}
          </Fit>

          <div className="pf-card" style={at(120, 1024, 840, 262)}>
            <div className="pf-card-title">Specimen Nº 01 — A first meeting</div>
            <span className="pf-key" style={{ top: 66 }}>
              Collected
            </span>
            <Fit min={18} max={28} className="pf-val" box={at(200, 58, 610, 42)}>
              {long}
            </Fit>
            <span className="pf-key" style={{ top: 116 }}>
              Locality
            </span>
            <Fit min={17} max={28} className="pf-val" box={at(200, 106, 610, 60)}>
              {m.place}
            </Fit>
            <span className="pf-key" style={{ top: 182 }}>
              Notes
            </span>
            <Fit min={18} max={30} className="pf-val pf-notes" box={at(200, 172, 610, 76)}>
              {m.quote}
            </Fit>
          </div>
        </>
      )}

      {template === "midnight" && (
        <>
          <Deco className="md-sky" viewBox="0 0 1080 1350" style={at(0, 0, 1080, 1350)}>
            {STARS.map((s, i) => (
              <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#f6e3c0" opacity={s.o} />
            ))}
            <g transform="translate(940 138)">
              <circle r={40} fill="#e8cf98" />
              <circle r={40} cx={17} cy={-12} fill="#42121f" />
            </g>
            <g transform="translate(120 1210)">
              <Sparkle s={16} fill="#c9a86a" />
            </g>
            <g transform="translate(980 1060)">
              <Sparkle s={12} fill="#c9a86a" />
            </g>
          </Deco>
          <div className="md-frame" />
          <div className="md-kicker" style={at(0, 82, 1080, 30)}>
            Written in the stars
          </div>
          <Portrait photo={pa} name={m.nameA} palette="night" className="md-orb" style={at(150, 150, 300, 300)} />
          <Portrait photo={pb} name={m.nameB} palette="night" className="md-orb" style={at(630, 150, 300, 300)} />
          <Deco style={at(440, 220, 200, 160)} viewBox="-100 -80 200 160">
            <path d="M-100 20 Q 0 -70 100 20" fill="none" stroke="#c9a86a" strokeWidth={1.4} strokeDasharray="2 8" strokeLinecap="round" />
            <g transform="translate(0 6)">
              <ConstellationHeart size={52} color="#e8cf98" />
            </g>
          </Deco>
          <Fit min={40} max={104} className="md-names" box={at(90, 478, 900, 180)}>
            <Names a={m.nameA} b={m.nameB} />
          </Fit>
          <Fit min={21} max={34} className="md-where" box={at(140, 664, 800, 76)}>
            {long} <span className="dot">✦</span> {m.place}
          </Fit>
          <Deco style={at(340, 748, 400, 30)} viewBox="-200 -15 400 30">
            <path d="M-190 0 H-26 M26 0 H190" stroke="#c9a86a" strokeWidth={1} />
            <Sparkle s={12} fill="#e8cf98" />
          </Deco>
          <Fit min={21} max={36} className="md-imp" box={at(120, 800, 400, 290)}>
            <span className="md-label">{m.nameA} saw</span>
            {m.impressionA}
          </Fit>
          <Fit min={21} max={36} className="md-imp" box={at(560, 800, 400, 290)}>
            <span className="md-label">{m.nameB} saw</span>
            {m.impressionB}
          </Fit>
          <Fit min={24} max={46} className="md-quote" box={at(160, 1110, 760, 150)}>
            {m.quote}
          </Fit>
          <div className="md-mark" style={at(0, 1278, 1080, 30)}>
            Dove
          </div>
        </>
      )}

      {template === "editorial" && (
        <>
          <div className="ed-frame" />
          <div className="ed-mast" style={at(86, 66, 908, 30)}>
            <span>The Day We Met</span>
            <span>A <span className="brand">Dove</span> keepsake · Nº 01</span>
          </div>
          <div className="ed-rule" style={at(86, 108, 908, 7)} />
          <Fit min={48} max={150} className="ed-names" box={at(86, 136, 908, 262)}>
            <Names a={m.nameA} b={m.nameB} stacked />
          </Fit>
          <div className="ed-meta" style={at(86, 412, 908, 118)}>
            <small style={{ left: 0 }}>When</small>
            <small style={{ left: 470 }}>Where</small>
            <Fit min={22} max={38} className="ed-val" box={at(0, 42, 430, 66)}>
              {long}
            </Fit>
            <Fit min={19} max={38} className="ed-val" box={at(470, 42, 438, 66)}>
              {m.place}
            </Fit>
          </div>
          <Portrait photo={pa} name={m.nameA} palette="terra" className="ed-photo" style={at(92, 560, 250, 320, { transform: "rotate(-3deg)" })} />
          <Portrait photo={pb} name={m.nameB} palette="terra" className="ed-photo" style={at(214, 690, 230, 296, { transform: "rotate(4deg)" })} />
          <div className="ed-fig" style={at(86, 1002, 400, 26)}>
            Fig. 1 — the first frame
          </div>
          <Fit min={20} max={36} className="ed-imp" box={at(500, 556, 494, 214)}>
            <span className="ed-label">
              {m.nameA} on {m.nameB}
            </span>
            “{m.impressionA}”
          </Fit>
          <Fit min={20} max={36} className="ed-imp" box={at(500, 790, 494, 214)}>
            <span className="ed-label">
              {m.nameB} on {m.nameA}
            </span>
            “{m.impressionB}”
          </Fit>
          <Fit min={24} max={52} className="ed-quote" box={at(86, 1058, 908, 150)}>
            {m.quote}
          </Fit>
          <div className="ed-foot" style={at(0, 1228, 1080, 56)}>
            Dove<span>.</span>
          </div>
        </>
      )}

      {template === "cinema" && (
        <>
          <div className="cn-paper" />
          <div className="cn-frame" />
          <Fit min={24} max={54} className="cn-billing" box={at(90, 62, 900, 78)}>
            <Names a={m.nameA} b={m.nameB} />
          </Fit>
          <div className="cn-present" style={at(0, 148, 1080, 28)}>
            A <span className="brand">Dove</span> Pictures presentation
          </div>
          <div className="cn-still" style={at(90, 192, 900, 520)}>
            <Portrait photo={pa} name={m.nameA} palette="terra" className="cn-shot" style={at(0, 0, 449, 520)} />
            <Portrait photo={pb} name={m.nameB} palette="terra" className="cn-shot" style={at(451, 0, 449, 520)} />
            <div className="cn-vignette" />
            <Deco style={at(310, 372, 280, 140)} viewBox="-140 -120 280 140">
              <g transform="translate(-62 14) rotate(-12)">
                <Laurel color="#f3dfb7" />
              </g>
              <g transform="translate(62 14) rotate(12)">
                <Laurel color="#f3dfb7" flip />
              </g>
            </Deco>
            <div className="cn-laurel-text" style={at(350, 420, 200, 70)}>
              Official selection
              <b>{year || "Our story"}</b>
            </div>
          </div>
          <Fit min={80} max={122} className="cn-title" box={at(40, 726, 1000, 136)}>
            The Day We Met
          </Fit>
          <Fit min={21} max={36} className="cn-tag" box={at(130, 864, 820, 100)}>
            “{m.quote}”
          </Fit>
          <Fit min={20} max={30} className="cn-review" box={at(90, 980, 430, 236)}>
            <span className="cn-stars">★★★★★</span>“{m.impressionA}”<span className="cn-by">— {first(m.nameA)}</span>
          </Fit>
          <Fit min={20} max={30} className="cn-review" box={at(560, 980, 430, 236)}>
            <span className="cn-stars">★★★★★</span>“{m.impressionB}”<span className="cn-by">— {first(m.nameB)}</span>
          </Fit>
          <Fit min={16} max={22} className="cn-credits" box={at(90, 1228, 900, 64)}>
            In cinemas {long} · Filmed on location at {m.place}
          </Fit>
        </>
      )}

      {template === "film" && (
        <>
          <div className="fi-holes fi-holes--l" />
          <div className="fi-holes fi-holes--r" />
          <div className="fi-edge" style={at(124, 34, 832, 24)}>
            <span>Dove 400</span>
            <span>▸ 12</span>
            <span>12A</span>
            <span>35MM</span>
          </div>
          <div className="fi-kicker" style={at(124, 84, 832, 28)}>
            A film about the day we met
          </div>
          <Fit min={40} max={84} className="fi-names" box={at(124, 118, 832, 146)}>
            <Names a={m.nameA} b={m.nameB} />
          </Fit>
          <Fit min={18} max={28} className="fi-where" box={at(124, 268, 832, 56)}>
            {long} · {m.place}
          </Fit>
          <div className="fi-frame" style={at(124, 344, 404, 470)}>
            <Portrait photo={pa} name={m.nameA} palette="terra" className="fi-shot" />
            <span className="fi-no">12A</span>
          </div>
          <div className="fi-frame" style={at(552, 344, 404, 470)}>
            <Portrait photo={pb} name={m.nameB} palette="terra" className="fi-shot" />
            <span className="fi-no">13A</span>
            <span className="fi-stamp">{numeric}</span>
          </div>
          <Fit min={20} max={32} className="fi-sub" box={at(124, 838, 404, 224)}>
            <b>{m.nameA}</b>“{m.impressionA}”
          </Fit>
          <Fit min={20} max={32} className="fi-sub" box={at(552, 838, 404, 224)}>
            <b>{m.nameB}</b>“{m.impressionB}”
          </Fit>
          <Fit min={22} max={42} className="fi-quote" box={at(124, 1086, 832, 170)}>
            {m.quote}
          </Fit>
          <div className="fi-edge" style={at(124, 1292, 832, 24)}>
            <span>▸ 13</span>
            <span>Dove 400</span>
            <span>13A</span>
          </div>
        </>
      )}

      {template === "minimal" && (
        <>
          <div className="mi-top" style={at(100, 90, 880, 40)}>
            <span>The Day We Met</span>
            <span className="mi-logo">Dove.</span>
          </div>
          <div className="mi-date" style={at(100, 166, 580, 150)}>
            {numeric}
          </div>
          <Portrait photo={pa} name={m.nameA} palette="terra" className="mi-arch" style={at(704, 160, 132, 176)} />
          <Portrait photo={pb} name={m.nameB} palette="terra" className="mi-arch" style={at(848, 160, 132, 176)} />
          <div className="mi-rule" style={at(100, 356, 120, 4)} />
          <Fit min={48} max={150} className="mi-names" box={at(100, 392, 880, 300)}>
            <Names a={m.nameA} b={m.nameB} stacked />
          </Fit>
          <Fit min={20} max={30} className="mi-where" box={at(100, 708, 880, 110)}>
            <b>{long}</b>
            <span>{m.place}</span>
          </Fit>
          <Fit min={19} max={28} className="mi-note" box={at(100, 846, 420, 246)}>
            <span className="mi-label">{m.nameA}</span>
            {m.impressionA}
          </Fit>
          <Fit min={19} max={28} className="mi-note" box={at(560, 846, 420, 246)}>
            <span className="mi-label">{m.nameB}</span>
            {m.impressionB}
          </Fit>
          <div className="mi-rule2" style={at(100, 1114, 880, 1)} />
          <Fit min={24} max={50} className="mi-quote" box={at(100, 1138, 880, 128)}>
            {m.quote}
          </Fit>
        </>
      )}

      <div className="dv-grain" aria-hidden="true" />
    </div>
  );
}

/* ---------------------------------------------------------------- *
 * Responsive wrapper: scales the fixed canvas to its container width.
 * The unscaled card (what gets exported) is passed back through cardRef.
 * ---------------------------------------------------------------- */
export function Keepsake({
  memory = sampleMemory,
  template = "letter",
  photos,
  cardRef,
  className = "",
  style,
}: {
  memory?: Memory;
  template?: Template;
  photos?: Photos | undefined;
  cardRef?: Ref<HTMLDivElement> | undefined;
  className?: string;
  style?: CSSProperties | undefined;
}) {
  const [wrap, setWrap] = useState<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(0);

  useEffect(() => {
    if (!wrap) return;
    const update = () => setScale(wrap.clientWidth / CARD_WIDTH);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(wrap);
    return () => observer.disconnect();
  }, [wrap]);

  return (
    <div ref={setWrap} className={`dv-scaled ${className}`} style={style}>
      <div className="dv-scaled-inner" style={{ transform: `scale(${scale || 0.0001})`, visibility: scale ? "visible" : "hidden" }}>
        <KeepsakeCard memory={memory} template={template} photos={photos} cardRef={cardRef} />
      </div>
    </div>
  );
}
