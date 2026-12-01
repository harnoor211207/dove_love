// TEMPORARY test harness — removed before hand-off.
import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Keepsake } from "@/components/dove/keepsake";
import { renderCardPng } from "@/lib/export-png";
import { TEMPLATES, sampleMemory, type Memory, type Photos } from "@/lib/memory";

export const Route = createFileRoute("/dev/cards")({ component: Dev });

const longest: Memory = {
  nameA: "Bartholomew-Alexander Fitzgerald",
  nameB: "Seraphina Isadora Montgomery",
  date: "2019-02-28",
  place: "The third bench by the old fountain in Piazza Navona, Rome, under the rain",
  impressionA:
    "She was reading a book upside down and pretended not to notice me noticing, and then she laughed so loudly that the pigeons left. I knew right then that I wanted to hear that laugh every single day.",
  impressionB:
    "He offered me half of his umbrella even though it was clearly too small for two people, and he got completely soaked without complaining once. Who does that? Someone kind. Someone I wanted to know.",
  quote: "Somehow, an ordinary Saturday in the rain became the whole rest of our lives together — one small, ordinary day at a time.",
};

function testPhoto(bg: string, skin: string): string {
  const c = document.createElement("canvas");
  c.width = 800;
  c.height = 1000;
  const g = c.getContext("2d")!;
  g.fillStyle = bg;
  g.fillRect(0, 0, 800, 1000);
  g.fillStyle = "#3b2a22";
  g.beginPath();
  g.ellipse(400, 720, 300, 260, 0, Math.PI, 0);
  g.fill();
  g.fillRect(100, 720, 600, 300);
  g.fillStyle = skin;
  g.beginPath();
  g.ellipse(400, 360, 150, 190, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#222";
  g.beginPath();
  g.arc(345, 340, 14, 0, 7);
  g.arc(455, 340, 14, 0, 7);
  g.fill();
  g.strokeStyle = "#a0453a";
  g.lineWidth = 8;
  g.beginPath();
  g.arc(400, 410, 50, 0.2, Math.PI - 0.2);
  g.stroke();
  return c.toDataURL("image/jpeg", 0.9);
}

function Dev() {
  const [photos, setPhotos] = useState<Photos>({});
  useEffect(() => {
    setPhotos({ a: { src: testPhoto("#d9b8a0", "#e8c1a0"), x: 50, y: 32 }, b: { src: testPhoto("#9fb3c8", "#c99a7a"), x: 50, y: 32 } });
    (window as unknown as { __exp: (sel: string) => Promise<string> }).__exp = (sel: string) =>
      renderCardPng(document.querySelector(sel) as HTMLElement, 1);
  }, []);
  const sets: [string, Memory, Photos | undefined][] = [
    ["short", sampleMemory, undefined],
    ["long", longest, photos],
  ];
  return (
    <div style={{ background: "#555", padding: 16 }}>
      {sets.map(([id, m, p]) => (
        <div key={id} id={id} style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 16 }}>
          {TEMPLATES.map((t) => (
            <div key={t.id} data-t={t.id}>
              <Keepsake memory={m} template={t.id} photos={p} />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
