import type { CSSProperties, ReactNode } from "react";
import type { Photo } from "@/lib/memory";

/*
 * Hand-built botanical illustrations (inline SVG — nothing external, so they
 * always survive the PNG export). Everything is drawn around (0,0) and placed
 * with an outer <g transform>.
 */

type Pt = [number, number];

const leafPath = (l: number, w: number) => `M0 0 Q ${l * 0.5} ${-w} ${l} 0 Q ${l * 0.5} ${w} 0 0Z`;

const quad = (p0: Pt, c: Pt, p2: Pt, t: number): Pt => [
  (1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * c[0] + t * t * p2[0],
  (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * c[1] + t * t * p2[1],
];
const quadAngle = (p0: Pt, c: Pt, p2: Pt, t: number) => {
  const dx = 2 * (1 - t) * (c[0] - p0[0]) + 2 * t * (p2[0] - c[0]);
  const dy = 2 * (1 - t) * (c[1] - p0[1]) + 2 * t * (p2[1] - c[1]);
  return (Math.atan2(dy, dx) * 180) / Math.PI;
};

export function Sprig({
  len = 220,
  bend = 40,
  leaves = 8,
  stem = "#7d8a64",
  leaf = "#93a37a",
  leafLen = 36,
  leafW = 12,
  spread = 42,
  stroke = 2.4,
  bud,
}: {
  len?: number;
  bend?: number;
  leaves?: number;
  stem?: string;
  leaf?: string;
  leafLen?: number;
  leafW?: number;
  spread?: number;
  stroke?: number;
  bud?: string;
}) {
  const p0: Pt = [0, 0];
  const c: Pt = [bend, -len / 2];
  const p2: Pt = [0, -len];
  const items = Array.from({ length: leaves }, (_, i) => {
    const t = 0.16 + (i / Math.max(1, leaves - 1)) * 0.8;
    const [x, y] = quad(p0, c, p2, t);
    const a = quadAngle(p0, c, p2, t) + (i % 2 ? spread : -spread);
    const s = 1 - t * 0.45;
    return <path key={i} d={leafPath(leafLen * s, leafW * s)} fill={leaf} transform={`translate(${x} ${y}) rotate(${a})`} />;
  });
  return (
    <g>
      <path d={`M0 0 Q ${c[0]} ${c[1]} ${p2[0]} ${p2[1]}`} stroke={stem} strokeWidth={stroke} fill="none" strokeLinecap="round" />
      {items}
      {bud && <ellipse cx={0} cy={-len - 6} rx={6} ry={10} fill={bud} />}
    </g>
  );
}

export function Blossom({
  r = 30,
  petals = 5,
  color = "#e7a99a",
  center = "#c98a3d",
  rot = 0,
  petalW = 0.5,
}: {
  r?: number;
  petals?: number;
  color?: string;
  center?: string;
  rot?: number;
  petalW?: number;
}) {
  return (
    <g transform={`rotate(${rot})`}>
      {Array.from({ length: petals }, (_, i) => (
        <ellipse
          key={i}
          cx={0}
          cy={-r * 0.52}
          rx={r * petalW}
          ry={r * 0.56}
          fill={color}
          transform={`rotate(${(i * 360) / petals})`}
        />
      ))}
      <circle r={r * 0.22} fill={center} />
      {Array.from({ length: 6 }, (_, i) => (
        <circle
          key={i}
          r={r * 0.04}
          fill={center}
          cx={Math.cos((i * Math.PI) / 3) * r * 0.32}
          cy={Math.sin((i * Math.PI) / 3) * r * 0.32}
        />
      ))}
    </g>
  );
}

export function Rose({ r = 34, color = "#c9776a", dark = "#9c4b42", light = "#e3a296" }: { r?: number; color?: string; dark?: string; light?: string }) {
  return (
    <g>
      {Array.from({ length: 6 }, (_, i) => (
        <ellipse key={i} cx={0} cy={-r * 0.45} rx={r * 0.55} ry={r * 0.6} fill={light} transform={`rotate(${i * 60 + 15})`} />
      ))}
      <circle r={r * 0.78} fill={color} />
      <path
        d={`M${-r * 0.05} ${r * 0.05} a ${r * 0.16} ${r * 0.16} 0 1 1 ${r * 0.24} ${-r * 0.02} a ${r * 0.32} ${r * 0.3} 0 1 1 ${-r * 0.52} ${r * 0.06} a ${r * 0.5} ${r * 0.48} 0 1 1 ${r * 0.86} ${r * 0.14}`}
        fill="none"
        stroke={dark}
        strokeWidth={r * 0.07}
        strokeLinecap="round"
      />
    </g>
  );
}

export function Daisy({ r = 26, color = "#fbf3e2", center = "#d8a23c" }: { r?: number; color?: string; center?: string }) {
  return (
    <g>
      {Array.from({ length: 16 }, (_, i) => (
        <ellipse key={i} cx={0} cy={-r * 0.55} rx={r * 0.13} ry={r * 0.5} fill={color} transform={`rotate(${i * 22.5})`} />
      ))}
      <circle r={r * 0.25} fill={center} />
    </g>
  );
}

export function Lavender({ len = 200, color = "#9b86b3", stem = "#8a9468" }: { len?: number; color?: string; stem?: string }) {
  return (
    <g>
      <path d={`M0 0 Q 8 ${-len / 2} 0 ${-len}`} stroke={stem} strokeWidth={2.2} fill="none" strokeLinecap="round" />
      {Array.from({ length: 12 }, (_, i) => {
        const y = -len * (0.55 + i * 0.038);
        const side = i % 2 ? 1 : -1;
        return <ellipse key={i} cx={side * 4} cy={y} rx={4.5} ry={8} fill={color} transform={`rotate(${side * 22} ${side * 4} ${y})`} />;
      })}
    </g>
  );
}

export function Fern({ len = 220, color = "#8f9c73" }: { len?: number; color?: string }) {
  return (
    <g>
      <path d={`M0 0 Q -10 ${-len / 2} 6 ${-len}`} stroke={color} strokeWidth={2.2} fill="none" />
      {Array.from({ length: 14 }, (_, i) => {
        const t = 0.1 + i * 0.064;
        const y = -len * t;
        const s = 1 - t * 0.85;
        return (
          <g key={i} transform={`translate(${-4 + t * 8} ${y})`}>
            <path d={leafPath(34 * s, 7 * s)} fill={color} transform="rotate(-150)" />
            <path d={leafPath(34 * s, 7 * s)} fill={color} transform="rotate(-30)" />
          </g>
        );
      })}
    </g>
  );
}

export function HeartShape({ size = 24, fill = "#b5532f", stroke, strokeWidth = 1.5 }: { size?: number; fill?: string; stroke?: string; strokeWidth?: number }) {
  const k = size / 24;
  return (
    <path
      transform={`scale(${k}) translate(-12 -13)`}
      d="M12 21s-8-5.4-8-11.2A4.6 4.6 0 0 1 12 6a4.6 4.6 0 0 1 8 3.8C20 15.6 12 21 12 21z"
      fill={fill}
      stroke={stroke}
      strokeWidth={stroke ? strokeWidth / k : 0}
    />
  );
}

export function Sparkle({ s = 10, fill = "#c9a86a" }: { s?: number; fill?: string }) {
  return <path d={`M0 ${-s} Q0 0 ${s} 0 Q0 0 0 ${s} Q0 0 ${-s} 0 Q0 0 0 ${-s}Z`} fill={fill} />;
}

/** A small arranged bouquet, used in card corners and around the site. */
export function Bouquet({ palette = "blush", scale = 1 }: { palette?: "blush" | "terra" | "night" | "pressed"; scale?: number }) {
  const p = {
    blush: { a: "#e8a598", b: "#f3cfc4", c: "#c96f5e", leaf: "#9aa57f", stem: "#7f8a63", center: "#c48b3c" },
    terra: { a: "#c9673f", b: "#eab08f", c: "#9c3f24", leaf: "#8e9a6d", stem: "#6f7a52", center: "#7a3c1c" },
    night: { a: "#e7b7b4", b: "#f3d5cf", c: "#c98f8a", leaf: "#b9a36c", stem: "#a8915a", center: "#c9a86a" },
    pressed: { a: "#d9998b", b: "#ead2b8", c: "#b8705f", leaf: "#a3a982", stem: "#8f9470", center: "#c19a4d" },
  }[palette];
  return (
    <g transform={`scale(${scale})`}>
      <g transform="rotate(-38)">
        <Sprig len={210} bend={-30} leaf={p.leaf} stem={p.stem} />
      </g>
      <g transform="rotate(30)">
        <Sprig len={190} bend={34} leaf={p.leaf} stem={p.stem} leaves={7} />
      </g>
      <g transform="rotate(-6)">
        <Sprig len={150} bend={14} leaf={p.leaf} stem={p.stem} leaves={5} />
      </g>
      <g transform="translate(-34 -120)">
        <Rose r={34} color={p.a} light={p.b} dark={p.c} />
      </g>
      <g transform="translate(36 -96)">
        <Blossom r={30} color={p.b} center={p.center} rot={12} />
      </g>
      <g transform="translate(4 -170)">
        <Blossom r={22} color={p.a} center={p.center} petals={6} rot={-8} petalW={0.42} />
      </g>
      <g transform="translate(-80 -60)">
        <Blossom r={16} color={p.b} center={p.center} rot={20} />
      </g>
      <g transform="translate(78 -40)">
        <Blossom r={14} color={p.a} center={p.center} rot={-30} />
      </g>
    </g>
  );
}

/** A heart-shaped constellation for Midnight Romance. */
export function ConstellationHeart({ size = 120, color = "#e8cf98" }: { size?: number; color?: string }) {
  const pts = Array.from({ length: 16 }, (_, i) => (i * Math.PI * 2) / 16).map((t): Pt => {
    const x = 16 * Math.sin(t) ** 3;
    const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    return [(x * size) / 34, (y * size) / 34];
  });
  return (
    <g>
      <polyline points={[...pts, pts[0]!].map((p) => p.join(",")).join(" ")} fill="none" stroke={color} strokeWidth={1.4} strokeOpacity={0.55} />
      {pts.map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <circle r={i % 4 ? 2.6 : 4} fill={color} />
          {i % 4 === 2 && <Sparkle s={12} fill={color} />}
        </g>
      ))}
    </g>
  );
}

export function Laurel({ color = "#8a5a2b", flip = false }: { color?: string; flip?: boolean }) {
  return (
    <g transform={flip ? "scale(-1 1)" : undefined}>
      <Sprig len={170} bend={-60} leaves={11} stem={color} leaf={color} leafLen={30} leafW={9} spread={50} stroke={2} />
    </g>
  );
}

/* ---------------------------------------------------------------- *
 * Portraits: an uploaded photo, or a tasteful botanical monogram.
 * ---------------------------------------------------------------- */
export function Portrait({
  photo,
  name,
  className = "",
  palette = "blush",
  style,
}: {
  photo?: Photo | undefined;
  name: string;
  className?: string;
  palette?: "blush" | "terra" | "night" | "pressed";
  style?: CSSProperties;
}) {
  const initial = (name.trim()[0] ?? "♡").toUpperCase();
  return (
    <div className={`dv-portrait dv-portrait--${palette} ${className}`} style={style}>
      {photo ? (
        <img src={photo.src} alt={name} style={{ objectPosition: `${photo.x}% ${photo.y}%` }} draggable={false} />
      ) : (
        <div className="dv-portrait-art" aria-hidden="true">
          <svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice">
            <g transform="translate(330 520) rotate(-20)">
              <Bouquet palette={palette} scale={1.25} />
            </g>
            <g transform="translate(60 130) rotate(160)" opacity={0.7}>
              <Bouquet palette={palette} scale={0.7} />
            </g>
          </svg>
          <span className="dv-portrait-mono">{initial}</span>
        </div>
      )}
    </div>
  );
}

/** Wraps an SVG ornament in a positioned, non-interactive layer. */
export function Deco({ children, style, className = "", viewBox = "-150 -150 300 300" }: { children: ReactNode; style?: CSSProperties; className?: string; viewBox?: string }) {
  return (
    <svg className={`dv-deco ${className}`} style={style} viewBox={viewBox} aria-hidden="true" focusable="false">
      {children}
    </svg>
  );
}
