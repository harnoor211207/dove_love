import { useId, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { ImagePlus, LoaderCircle, RefreshCw, Trash2 } from "lucide-react";
import { readPhoto } from "@/lib/photos";
import type { Photo } from "@/lib/memory";

/**
 * Upload / replace / remove one person's photo.
 * Tap (or use the arrow keys on) the thumbnail to choose which part of the photo stays in frame.
 */
export function PhotoField({
  label,
  name,
  photo,
  onChange,
}: {
  label: string;
  name: string;
  photo: Photo | undefined;
  onChange: (photo: Photo | undefined) => void;
}) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);

  const load = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      onChange(await readPhoto(file));
    } catch (e) {
      setError(e instanceof Error ? e.message : "That photo couldn’t be used.");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  };

  const setFocus = (event: MouseEvent<HTMLButtonElement>) => {
    if (!photo) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = Math.round(((event.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((event.clientY - rect.top) / rect.height) * 100);
    onChange({ ...photo, x: Math.min(100, Math.max(0, x)), y: Math.min(100, Math.max(0, y)) });
  };

  const nudge = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (!photo) return;
    const step = event.shiftKey ? 10 : 4;
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    onChange({ ...photo, x: Math.min(100, Math.max(0, photo.x + move[0])), y: Math.min(100, Math.max(0, photo.y + move[1])) });
  };

  return (
    <div className={`dv-photo ${dragging ? "is-drag" : ""}`}>
      <span className="dv-photo-label" id={`${id}-l`}>
        {label}
      </span>
      <input
        ref={input}
        id={`${id}-f`}
        type="file"
        accept="image/*"
        className="dv-sr"
        aria-labelledby={`${id}-l`}
        onChange={(e) => void load(e.target.files?.[0])}
      />
      {photo ? (
        <div className="dv-photo-filled">
          <button
            type="button"
            className="dv-photo-thumb"
            onClick={setFocus}
            onKeyDown={nudge}
            aria-label={`Adjust the framing of ${name || "this"} photo: click the face, or use the arrow keys.`}
          >
            <img key={photo.src.length} src={photo.src} alt={name ? `${name}’s photo` : "Uploaded photo"} style={{ objectPosition: `${photo.x}% ${photo.y}%` }} />
            <span className="dv-photo-dot" style={{ left: `${photo.x}%`, top: `${photo.y}%` }} aria-hidden="true" />
          </button>
          <div className="dv-photo-side">
            <p className="dv-photo-hint">Tap the face to keep it centred in every design.</p>
            <div className="dv-photo-btns">
              <label htmlFor={`${id}-f`} className="dv-chip">
                {busy ? <LoaderCircle className="dv-spin" size={16} /> : <RefreshCw size={16} />} Replace
              </label>
              <button type="button" className="dv-chip dv-chip--danger" onClick={() => onChange(undefined)}>
                <Trash2 size={16} /> Remove
              </button>
            </div>
          </div>
        </div>
      ) : (
        <label
          htmlFor={`${id}-f`}
          className="dv-photo-drop"
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            void load(e.dataTransfer.files?.[0]);
          }}
        >
          {busy ? <LoaderCircle className="dv-spin" size={26} /> : <ImagePlus size={26} strokeWidth={1.6} />}
          <span>
            <b>{busy ? "Preparing photo…" : name ? `Add ${name}’s photo` : "Add a photo"}</b>
            <small>Optional · JPG, PNG or WebP · drop it here</small>
          </span>
        </label>
      )}
      {error && (
        <p className="dv-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
