// Shared memory model: types, templates, validation and the self-contained share id.
// Pure TypeScript (no framework imports) so it runs on the server, the client and in tests.

export const CARD_WIDTH = 1080;
export const CARD_HEIGHT = 1350;

export type Template =
  | "editorial"
  | "polaroid"
  | "film"
  | "minimal"
  | "letter"
  | "pressed"
  | "cinema"
  | "midnight";

export interface Memory {
  nameA: string;
  nameB: string;
  /** ISO date, yyyy-mm-dd */
  date: string;
  place: string;
  impressionA: string; // Person A's first impression of Person B
  impressionB: string; // Person B's first impression of Person A
  quote: string;
}

/** An uploaded photo: a compressed data URL plus the focal point (0–100%) to keep in frame. */
export interface Photo {
  src: string;
  x: number;
  y: number;
}
export interface Photos {
  a?: Photo | undefined;
  b?: Photo | undefined;
}

export interface SavedMemory {
  memory: Memory;
  template: Template;
  photos?: Photos | undefined;
}

export const MAX_PHOTO_CHARS = 900_000;
const PHOTO_PATTERN = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;

export function coercePhoto(raw: unknown): Photo | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const r = raw as Record<string, unknown>;
  const src = r["src"];
  if (typeof src !== "string" || src.length > MAX_PHOTO_CHARS || !PHOTO_PATTERN.test(src)) return undefined;
  const clamp = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? Math.min(100, Math.max(0, v)) : 50);
  return { src, x: clamp(r["x"]), y: clamp(r["y"]) };
}

export const TEMPLATES: { id: Template; name: string; tagline: string }[] = [
  { id: "letter", name: "Love Letter", tagline: "Sealed with wax, written by hand." },
  { id: "polaroid", name: "Polaroid", tagline: "Two snapshots, taped into forever." },
  { id: "pressed", name: "Pressed Flowers", tagline: "Kept between pages, like a petal." },
  { id: "midnight", name: "Midnight Romance", tagline: "Written in the stars, in gold." },
  { id: "editorial", name: "Editorial", tagline: "A magazine cover for the day it began." },
  { id: "cinema", name: "Cinema of Us", tagline: "Now showing: the two of you." },
  { id: "film", name: "Film Strip", tagline: "Two frames from the same roll." },
  { id: "minimal", name: "Minimal", tagline: "Nothing extra. Everything meaningful." },
];

export const isTemplate = (value: unknown): value is Template =>
  typeof value === "string" && TEMPLATES.some((t) => t.id === value);

export const LIMITS = {
  name: 32,
  place: 70,
  impression: 200,
  quote: 140,
} as const;

export const emptyMemory: Memory = {
  nameA: "",
  nameB: "",
  date: "",
  place: "",
  impressionA: "",
  impressionB: "",
  quote: "",
};

/** Used only for the landing page hero and template gallery. Never seeded into the form. */
export const sampleMemory: Memory = {
  nameA: "Eleanor",
  nameB: "James",
  date: "2024-09-14",
  place: "A little café in Paris",
  impressionA: "He laughed at his own joke before he finished it, and I was already gone.",
  impressionB: "She smiled like we had known each other forever. I forgot my order.",
  quote: "Somehow, an ordinary Saturday became our beginning.",
};

/** What the live preview shows for fields the user has not filled in yet. */
export const placeholderMemory: Memory = {
  nameA: "Your name",
  nameB: "Their name",
  date: "",
  place: "Where it happened",
  impressionA: "What you noticed first about them goes here.",
  impressionB: "What they noticed first about you goes here.",
  quote: "A line you never want to forget.",
};

export function withPlaceholders(memory: Memory): Memory {
  const out = { ...memory };
  (Object.keys(out) as (keyof Memory)[]).forEach((key) => {
    if (!out[key].trim()) out[key] = placeholderMemory[key];
  });
  return out;
}

export type MemoryErrors = Partial<Record<keyof Memory, string>>;

const todayIso = () => {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export function validateMemory(memory: Memory, today: string = todayIso()): MemoryErrors {
  const errors: MemoryErrors = {};
  const need = (key: keyof Memory, label: string, max: number, min = 1) => {
    const value = memory[key].trim();
    if (!value) errors[key] = `Please add ${label}.`;
    else if (value.length < min) errors[key] = `A little more, please — at least ${min} characters.`;
    else if (value.length > max) errors[key] = `Keep it to ${max} characters (now ${value.length}).`;
  };
  need("nameA", "your name", LIMITS.name);
  need("nameB", "their name", LIMITS.name);
  need("place", "the place you met", LIMITS.place, 2);
  need("impressionA", "your first impression", LIMITS.impression, 5);
  need("impressionB", "their first impression", LIMITS.impression, 5);
  need("quote", "a line to remember", LIMITS.quote, 5);

  if (!memory.date) errors.date = "Please pick the day you met.";
  else if (!/^\d{4}-\d{2}-\d{2}$/.test(memory.date) || Number.isNaN(new Date(`${memory.date}T12:00:00`).getTime()))
    errors.date = "That date doesn’t look right.";
  else if (memory.date > today) errors.date = "That day hasn’t happened yet — pick the day you met.";
  return errors;
}

export const hasErrors = (errors: MemoryErrors) => Object.keys(errors).length > 0;

export function formatDate(iso: string, style: "long" | "short" | "numeric" = "long"): string {
  const date = new Date(`${iso}T12:00:00`);
  if (!iso || Number.isNaN(date.getTime())) return "";
  if (style === "numeric") {
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${String(date.getFullYear()).slice(2)}`;
  }
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: style === "long" ? "long" : "short",
    year: "numeric",
  });
}

/* ------------------------------------------------------------------ *
 * Self-contained share ids
 * When no database is configured the whole memory travels inside the
 * URL ("s_" + base64url JSON), so share links and QR codes still work.
 * ------------------------------------------------------------------ */

const SELF_PREFIX = "s_";

const toBase64Url = (bytes: Uint8Array) => {
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};

const fromBase64Url = (text: string) => {
  const padded = text.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((text.length + 3) % 4);
  const bin = atob(padded);
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
};

/** Photos are never packed into links (far too large for a URL). */
export function encodeSelfContainedId({ memory: m, template }: SavedMemory): string {
  const payload = [m.nameA, m.nameB, m.date, m.place, m.impressionA, m.impressionB, m.quote, template];
  return SELF_PREFIX + toBase64Url(new TextEncoder().encode(JSON.stringify(payload)));
}

export const isSelfContainedId = (id: string) => id.startsWith(SELF_PREFIX);

export function decodeSelfContainedId(id: string): SavedMemory | null {
  if (!isSelfContainedId(id)) return null;
  try {
    const parsed: unknown = JSON.parse(new TextDecoder().decode(fromBase64Url(id.slice(SELF_PREFIX.length))));
    return coerceSaved(parsed);
  } catch {
    return null;
  }
}

/** Accepts either the compact array form or the object form stored in the database. */
export function coerceSaved(raw: unknown): SavedMemory | null {
  let memory: Memory;
  let template: unknown;
  let photos: Photos | undefined;
  if (Array.isArray(raw) && raw.length === 8) {
    const [nameA, nameB, date, place, impressionA, impressionB, quote, tpl] = raw as unknown[];
    memory = { nameA, nameB, date, place, impressionA, impressionB, quote } as Memory;
    template = tpl;
  } else if (raw && typeof raw === "object") {
    const r = raw as Record<string, unknown>;
    memory = {
      nameA: r["nameA"], nameB: r["nameB"], date: r["date"], place: r["place"],
      impressionA: r["impressionA"], impressionB: r["impressionB"], quote: r["quote"],
    } as Memory;
    template = r["template"];
    const p = r["photos"];
    if (p && typeof p === "object") {
      const pr = p as Record<string, unknown>;
      const a = coercePhoto(pr["a"]);
      const b = coercePhoto(pr["b"]);
      if (a || b) photos = { a, b };
    }
  } else return null;

  const fields = Object.keys(emptyMemory) as (keyof Memory)[];
  if (!fields.every((k) => typeof memory[k] === "string")) return null;
  if (!isTemplate(template)) return null;
  // Never trust stored data: re-apply the length limits.
  const clipped = { ...memory };
  clipped.nameA = clipped.nameA.slice(0, LIMITS.name);
  clipped.nameB = clipped.nameB.slice(0, LIMITS.name);
  clipped.place = clipped.place.slice(0, LIMITS.place);
  clipped.impressionA = clipped.impressionA.slice(0, LIMITS.impression);
  clipped.impressionB = clipped.impressionB.slice(0, LIMITS.impression);
  clipped.quote = clipped.quote.slice(0, LIMITS.quote);
  return photos ? { memory: clipped, template, photos } : { memory: clipped, template };
}

export const shareUrl = (origin: string, id: string) => `${origin.replace(/\/$/, "")}/memory/${id}`;

export const fileSlug = (m: Memory) =>
  `dove-${`${m.nameA}-${m.nameB}`.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "keepsake"}`;
