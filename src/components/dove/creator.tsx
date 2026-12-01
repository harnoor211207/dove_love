import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { Download, LoaderCircle, RotateCcw, Share2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Keepsake } from "./keepsake";
import { FirstImpressionReveal } from "./reveal";
import { PhotoField } from "./photo-field";
import { SharePanel } from "./share-panel";
import { downloadDataUrl, renderCardPng, warmFontCache } from "@/lib/export-png";
import { saveMemory } from "@/lib/memory-api";
import {
  LIMITS,
  TEMPLATES,
  emptyMemory,
  fileSlug,
  hasErrors,
  isTemplate,
  sampleMemory,
  shareUrl,
  validateMemory,
  withPlaceholders,
  coercePhoto,
  type Memory,
  type Photos,
  type Template,
} from "@/lib/memory";

const DRAFT_KEY = "dove:draft:v1";
const PHOTO_KEY = "dove:photos:v1";
const todayIso = () => new Date().toISOString().slice(0, 10);

type Phase = "idle" | "working";

interface Shared {
  url: string;
  snapshot: string;
  stored: "database" | "link";
}

const trimMemory = (m: Memory): Memory => ({
  nameA: m.nameA.trim(),
  nameB: m.nameB.trim(),
  date: m.date,
  place: m.place.trim(),
  impressionA: m.impressionA.trim(),
  impressionB: m.impressionB.trim(),
  quote: m.quote.trim(),
});

export function Creator({ initialTemplate }: { initialTemplate?: Template | undefined }) {
  const [memory, setMemory] = useState<Memory>(emptyMemory);
  const [template, setTemplate] = useState<Template>(initialTemplate ?? "letter");
  const [photos, setPhotos] = useState<Photos>({});
  const [confirmReset, setConfirmReset] = useState(false);
  const [touched, setTouched] = useState<Partial<Record<keyof Memory, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [download, setDownload] = useState<Phase>("idle");
  const [saving, setSaving] = useState<Phase>("idle");
  const [shared, setShared] = useState<Shared | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const hydrated = useRef(false);

  // Restore an unfinished draft (client only) and warm up the font cache for fast exports.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const draft = JSON.parse(raw) as { memory?: Partial<Memory>; template?: unknown };
        if (draft.memory) setMemory((current) => ({ ...current, ...pickStrings(draft.memory!) }));
        if (!initialTemplate && isTemplate(draft.template)) setTemplate(draft.template);
      }
      const rawPhotos = window.localStorage.getItem(PHOTO_KEY);
      if (rawPhotos) {
        const p = JSON.parse(rawPhotos) as { a?: unknown; b?: unknown };
        setPhotos({ a: coercePhoto(p.a), b: coercePhoto(p.b) });
      }
    } catch {
      /* private mode or corrupt draft: start fresh */
    }
    hydrated.current = true;
    warmFontCache();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!hydrated.current) return;
    try {
      window.localStorage.setItem(DRAFT_KEY, JSON.stringify({ memory, template }));
    } catch {
      /* storage unavailable */
    }
  }, [memory, template]);

  useEffect(() => {
    if (!hydrated.current) return;
    try {
      if (photos.a || photos.b) window.localStorage.setItem(PHOTO_KEY, JSON.stringify(photos));
      else window.localStorage.removeItem(PHOTO_KEY);
    } catch {
      /* photos too large for storage — they still work for this session */
    }
  }, [photos]);

  const errors = useMemo(() => validateMemory(memory), [memory]);
  const preview = useMemo(() => withPlaceholders(memory), [memory]);
  const snapshot = JSON.stringify({ memory: trimMemory(memory), template, photos });
  const stale = shared !== null && shared.snapshot !== snapshot;

  const set = (key: keyof Memory) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setMemory((current) => ({ ...current, [key]: event.target.value }));
  const blur = (key: keyof Memory) => () => setTouched((current) => ({ ...current, [key]: true }));
  const errorFor = (key: keyof Memory) => (touched[key] || submitted ? errors[key] : undefined);

  const guard = (): boolean => {
    if (!hasErrors(errors)) return true;
    setSubmitted(true);
    const first = (Object.keys(emptyMemory) as (keyof Memory)[]).find((k) => errors[k]);
    if (first) document.getElementById(`f-${first}`)?.focus();
    toast.error("A few details are missing — check the highlighted fields.");
    return false;
  };

  const onDownload = async () => {
    if (!guard() || download === "working") return;
    const node = cardRef.current;
    if (!node) return;
    setDownload("working");
    const id = toast.loading("Developing your keepsake…");
    try {
      const url = await renderCardPng(node, 2);
      downloadDataUrl(url, `${fileSlug(memory)}.png`);
      toast.success("Your keepsake is saved as a PNG.", { id });
    } catch (error) {
      console.error(error);
      toast.error("The download didn’t finish. Please try again.", { id });
    } finally {
      setDownload("idle");
    }
  };

  const onShare = async () => {
    if (!guard() || saving === "working") return;
    setSaving("working");
    try {
      const clean = trimMemory(memory);
      const { id, stored } = await saveMemory({ memory: clean, template, photos });
      setShared({ url: shareUrl(window.location.origin, id), snapshot, stored });
      toast.success("Your memory page is ready.");
      window.setTimeout(() => document.getElementById("share-section")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
    } catch (error) {
      console.error(error);
      toast.error("We couldn’t create the link. Please try again.");
    } finally {
      setSaving("idle");
    }
  };

  const reset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      window.setTimeout(() => setConfirmReset(false), 3500);
      return;
    }
    setConfirmReset(false);
    setMemory(emptyMemory);
    setPhotos({});
    setTouched({});
    setSubmitted(false);
    setShared(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
    toast.success("A fresh page — start a new memory.");
  };

  const fillExample = () => {
    setMemory({ ...sampleMemory });
    setTouched({});
    setSubmitted(false);
  };

  return (
    <div className="dv-creator">
      <div className="dv-creator-head">
        <p className="dv-eyebrow">The memory studio</p>
        <h1>Tell us about the day.</h1>
        <p className="dv-lede">
          Seven small details. Watch your keepsake take shape as you type, then download it or share it with the one who was there.
        </p>
      </div>

      <div className="dv-creator-grid">
        <form
          className="dv-form"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            void onDownload();
          }}
        >
          <fieldset className="dv-group">
            <legend>
              <span>01</span> Who you are
            </legend>
            <div className="dv-two">
              <Field id="nameA" label="Your name" error={errorFor("nameA")}>
                <input id="f-nameA" value={memory.nameA} onChange={set("nameA")} onBlur={blur("nameA")} maxLength={LIMITS.name + 10}
                  placeholder="Eleanor" autoComplete="given-name" {...a11y("nameA", errorFor("nameA"))} />
              </Field>
              <Field id="nameB" label="Their name" error={errorFor("nameB")}>
                <input id="f-nameB" value={memory.nameB} onChange={set("nameB")} onBlur={blur("nameB")} maxLength={LIMITS.name + 10}
                  placeholder="James" autoComplete="off" {...a11y("nameB", errorFor("nameB"))} />
              </Field>
            </div>
          </fieldset>

          <fieldset className="dv-group">
            <legend>
              <span>02</span> Your photos
            </legend>
            <p className="dv-group-note">One of each of you. They appear in every design and in the downloaded card.</p>
            <div className="dv-two">
              <PhotoField label="Photo of you" name={memory.nameA.trim()} photo={photos.a} onChange={(a) => setPhotos((p) => ({ ...p, a }))} />
              <PhotoField label="Photo of them" name={memory.nameB.trim()} photo={photos.b} onChange={(b) => setPhotos((p) => ({ ...p, b }))} />
            </div>
          </fieldset>

          <fieldset className="dv-group">
            <legend>
              <span>03</span> When &amp; where
            </legend>
            <div className="dv-two">
              <Field id="date" label="The day you met" error={errorFor("date")}>
                <input id="f-date" type="date" max={todayIso()} value={memory.date} onChange={set("date")} onBlur={blur("date")}
                  {...a11y("date", errorFor("date"))} />
              </Field>
              <Field id="place" label="The place" error={errorFor("place")}>
                <input id="f-place" value={memory.place} onChange={set("place")} onBlur={blur("place")} maxLength={LIMITS.place + 10}
                  placeholder="A little café in Paris" autoComplete="off" {...a11y("place", errorFor("place"))} />
              </Field>
            </div>
          </fieldset>

          <fieldset className="dv-group">
            <legend>
              <span>04</span> First impressions
            </legend>
            <Field id="impressionA" label={`${memory.nameA.trim() || "Your"}${memory.nameA.trim() ? "’s" : ""} first impression of ${memory.nameB.trim() || "them"}`}
              error={errorFor("impressionA")} count={[memory.impressionA.length, LIMITS.impression]}>
              <textarea id="f-impressionA" rows={3} value={memory.impressionA} onChange={set("impressionA")} onBlur={blur("impressionA")}
                maxLength={LIMITS.impression + 20} placeholder="He laughed at his own joke before he finished it…" {...a11y("impressionA", errorFor("impressionA"))} />
            </Field>
            <Field id="impressionB" label={`${memory.nameB.trim() || "Their"}${memory.nameB.trim() ? "’s" : ""} first impression of ${memory.nameA.trim() || "you"}`}
              error={errorFor("impressionB")} count={[memory.impressionB.length, LIMITS.impression]}>
              <textarea id="f-impressionB" rows={3} value={memory.impressionB} onChange={set("impressionB")} onBlur={blur("impressionB")}
                maxLength={LIMITS.impression + 20} placeholder="She smiled like we’d known each other forever…" {...a11y("impressionB", errorFor("impressionB"))} />
            </Field>
          </fieldset>

          <fieldset className="dv-group">
            <legend>
              <span>05</span> A line to keep
            </legend>
            <Field id="quote" label="A quote or sentence that sums it up" error={errorFor("quote")} count={[memory.quote.length, LIMITS.quote]}>
              <textarea id="f-quote" rows={2} value={memory.quote} onChange={set("quote")} onBlur={blur("quote")}
                maxLength={LIMITS.quote + 20} placeholder="Somehow, an ordinary Saturday became our beginning." {...a11y("quote", errorFor("quote"))} />
            </Field>
          </fieldset>

          <fieldset className="dv-group">
            <legend>
              <span>06</span> Choose a design
            </legend>
            <div className="dv-templates" role="radiogroup" aria-label="Keepsake template">
              {TEMPLATES.map((t) => (
                <label key={t.id} className={`dv-template-option ${template === t.id ? "is-selected" : ""}`}>
                  <input type="radio" name="template" value={t.id} checked={template === t.id} onChange={() => setTemplate(t.id)} />
                  <Keepsake memory={sampleMemory} template={t.id} />
                  <span className="dv-template-name">{t.name}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="dv-form-foot">
            <button type="button" className="dv-link dv-link--button" onClick={fillExample}>
              <Sparkles size={18} /> Fill in an example
            </button>
            <button type="button" className="dv-link dv-link--button dv-link--muted" onClick={reset}>
              <RotateCcw size={18} /> {confirmReset ? "Click again to clear everything" : "Start a new memory"}
            </button>
          </div>
        </form>

        <aside className="dv-preview-col" aria-label="Live preview">
          <div className="dv-preview-sticky">
            <div className="dv-preview-label">
              <span>Live preview</span>
              <span>{TEMPLATES.find((t) => t.id === template)?.name}</span>
            </div>
            <div className="dv-preview-stage">
              <div key={template} className="dv-swap">
                <Keepsake memory={preview} template={template} photos={photos} cardRef={cardRef} />
              </div>
            </div>
            <div className="dv-actions">
              <button type="button" className="dv-btn dv-btn--primary" onClick={onDownload} disabled={download === "working"}>
                {download === "working" ? <LoaderCircle className="dv-spin" size={20} /> : <Download size={20} />}
                {download === "working" ? "Developing…" : "Download keepsake"}
              </button>
              <button type="button" className="dv-btn dv-btn--ghost" onClick={onShare} disabled={saving === "working"}>
                {saving === "working" ? <LoaderCircle className="dv-spin" size={20} /> : <Share2 size={20} />}
                {saving === "working" ? "Saving…" : "Save & share"}
              </button>
            </div>
            <p className="dv-fineprint">Downloads a crisp 2160 × 2700 PNG of just the card — photos included.</p>
          </div>
        </aside>
      </div>

      <section className="dv-creator-extra" aria-labelledby="reveal-h">
        <p className="dv-eyebrow">A small surprise</p>
        <h2 id="reveal-h">Let them open it.</h2>
        <p className="dv-lede">Whoever opens your memory page gets to uncover the two first impressions, one envelope at a time.</p>
        <FirstImpressionReveal
          notes={[
            { from: preview.nameA, about: preview.nameB, text: preview.impressionA },
            { from: preview.nameB, about: preview.nameA, text: preview.impressionB },
          ]}
        />
      </section>

      <section id="share-section" className="dv-creator-extra dv-creator-share" aria-labelledby="share-h">
        <p className="dv-eyebrow">Share it</p>
        <h2 id="share-h">Give it a page of its own.</h2>
        {shared ? (
          <>
            {stale && (
              <p className="dv-banner" role="status">
                You’ve changed the memory since saving. Press “Save &amp; share” again for an updated link.
              </p>
            )}
            <SharePanel
              url={shared.url}
              {...(shared.stored === "link"
                ? {
                    note:
                      photos.a || photos.b
                        ? "This link carries your memory inside it, so it opens on any device — but photos are too large for a link, so the page shows decorative portraits instead. Your downloaded PNG includes both photos."
                        : "This link carries your memory inside it, so it opens on any device without a database.",
                  }
                : {})}
            />
          </>
        ) : (
          <p className="dv-lede">
            Press <strong>Save &amp; share</strong> to create a public memory page with a QR code anyone can scan.
          </p>
        )}
      </section>
    </div>
  );
}

function pickStrings(source: Partial<Memory>): Partial<Memory> {
  const out: Partial<Memory> = {};
  (Object.keys(emptyMemory) as (keyof Memory)[]).forEach((key) => {
    const value = source[key];
    if (typeof value === "string") out[key] = value;
  });
  return out;
}

const a11y = (id: string, error: string | undefined) => ({
  "aria-invalid": error ? (true as const) : undefined,
  "aria-describedby": error ? `e-${id}` : undefined,
});

function Field({
  id,
  label,
  error,
  count,
  children,
}: {
  id: string;
  label: string;
  error: string | undefined;
  count?: [number, number];
  children: React.ReactNode;
}) {
  const over = count ? count[0] > count[1] : false;
  return (
    <div className={`dv-field ${error ? "has-error" : ""}`}>
      <label htmlFor={`f-${id}`}>{label}</label>
      {children}
      <div className="dv-field-foot">
        <span id={`e-${id}`} role={error ? "alert" : undefined} className="dv-error">
          {error ?? ""}
        </span>
        {count && (
          <span className={`dv-count ${over ? "is-over" : ""}`}>
            {count[0]}/{count[1]}
          </span>
        )}
      </div>
    </div>
  );
}
