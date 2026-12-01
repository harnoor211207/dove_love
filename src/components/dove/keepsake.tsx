import cafeImage from '@/assets/cafe-memory.jpg';
import { Flower2 } from 'lucide-react';
export type Template = 'editorial' | 'polaroid' | 'film' | 'minimal';
export interface Memory { names: string; date: string; location: string; impression: string; }
export const sampleMemory: Memory = { names: 'Eleanor & James', date: '2024-09-14', location: 'A little café in Paris', impression: '“You had the kindest eyes.”' };
export const templates: { id: Template; name: string; description: string }[] = [
  { id: 'editorial', name: 'The Editorial', description: 'For the beautifully written beginnings.' },
  { id: 'polaroid', name: 'The Polaroid', description: 'A little nostalgia. A lot of feeling.' },
  { id: 'film', name: 'The Film Diary', description: 'For the moments that felt like a movie.' },
  { id: 'minimal', name: 'The Minimal', description: 'Nothing extra. Everything meaningful.' },
];
export function displayDate(value: string) { const date = new Date(`${value}T12:00:00`); return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' }); }
export function Keepsake({ template = 'editorial', memory = sampleMemory }: { template?: Template; memory?: Memory }) {
 return <article className={`keepsake paper ${template}`} aria-label={`${memory.names} keepsake`}>
  <div className="card-top"><span>A moment, kept.</span><span>{displayDate(memory.date)}</span></div>
  <div className="card-ornament" aria-hidden="true"><Flower2 /></div>
  <div className="card-eyebrow">The day we first met</div>
  <h3 className="card-names">{memory.names}</h3><div className="card-location">{memory.location}</div>
  <img className="card-photo" src={cafeImage} alt="Two coffees by a sunlit Parisian café window" loading="lazy" width={1200} height={912} />
  <p className="card-note">{memory.impression}</p>
  <div className="card-quote">Somehow, an ordinary day became our beginning.</div>
  <div className="card-signature">dove</div>
 </article>;
}
