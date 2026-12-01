import { useState } from "react";
import { Heart } from "lucide-react";

export interface RevealNote {
  from: string; // who wrote it
  about: string; // who it is about
  text: string;
}

/**
 * Two sealed envelopes. Open them one at a time, or both at once.
 * Pure CSS transitions (~0.7s) driven by `aria-pressed` buttons, so it is keyboard friendly.
 */
export function FirstImpressionReveal({ notes, compact = false }: { notes: [RevealNote, RevealNote]; compact?: boolean }) {
  const [open, setOpen] = useState<[boolean, boolean]>([false, false]);
  const allOpen = open[0] && open[1];

  const toggle = (index: 0 | 1) =>
    setOpen((current) => (index === 0 ? [!current[0], current[1]] : [current[0], !current[1]]));

  return (
    <div className={`dv-reveal ${compact ? "dv-reveal--compact" : ""}`}>
      <div className="dv-reveal-grid">
        {notes.map((note, i) => {
          const isOpen = open[i as 0 | 1];
          return (
            <button
              key={i}
              type="button"
              className={`dv-envelope ${isOpen ? "is-open" : ""} dv-envelope--${i}`}
              aria-pressed={isOpen}
              onClick={() => toggle(i as 0 | 1)}
            >
              <span className="dv-envelope-label">
                {note.from} on {note.about}
              </span>
              <span className="dv-envelope-body" aria-hidden={false}>
                <span className="dv-letter">
                  <small>{note.from}’s first impression</small>
                  <span className="dv-letter-text">“{note.text}”</span>
                </span>
                <span className="dv-envelope-back" />
                <span className="dv-envelope-front" />
                <span className="dv-envelope-flap" />
                <span className="dv-seal" aria-hidden="true">
                  <Heart size={20} fill="currentColor" />
                </span>
              </span>
              <span className="dv-envelope-hint">{isOpen ? "Tap to close" : "Tap to open"}</span>
            </button>
          );
        })}
      </div>
      <div className="dv-reveal-actions">
        <button
          type="button"
          className="dv-btn dv-btn--ghost"
          onClick={() => setOpen(allOpen ? [false, false] : [true, true])}
        >
          {allOpen ? "Seal them again" : "Open both together"}
        </button>
      </div>
    </div>
  );
}
