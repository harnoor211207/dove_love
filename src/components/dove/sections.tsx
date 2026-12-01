import { Link } from '@tanstack/react-router';
import { ArrowRight, Heart, MoveUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Keepsake, templates } from './keepsake';
import { CreateButton, useStudio } from './studio-shell';
export function Steps() {
 return <section className="studio-width section" aria-labelledby="steps-heading"><div className="eyebrow">A memory, in three little steps</div><h2 id="steps-heading">From one day to forever.</h2><div className="steps">{[
 ['01', 'Remember', 'Add the date, place, names and little details of your first meeting.'],
 ['02', 'Make it yours', 'Choose a beautiful template and personalise your memory.'],
 ['03', 'Keep it forever', 'Download your keepsake or share it with someone who was there.'],
 ].map(([number, title, text]) => <div className="step" key={number}><span className="step-number">{number}</span><div className="step-line" /><h3>{title}</h3><p>{text}</p></div>)}</div></section>;
}
export function TemplateGallery({ full = false }: { full?: boolean }) {
 const create = useStudio();
 return <section className="gallery-section"><div className="studio-width section"><div className="section-heading"><div><div className="eyebrow">The collection</div><h2>Every memory has its own style.</h2></div>{!full && <Link to="/templates" className="text-link">Explore the collection<ArrowRight size={14} /></Link>}</div><div className="template-grid">{templates.map(item => <div className="template-item" key={item.id}><Button variant="collection" size="preview" onClick={() => create(item.id)} aria-label={`Create with ${item.name}`}><div className="template-preview"><Keepsake template={item.id} /></div><div className="template-label"><h3>{item.name}</h3><MoveUpRight size={14} /></div><p>{item.description}</p></Button></div>)}</div></div></section>;
}
export function FirstImpressions() {
 return <section className="studio-width notes-section"><div><div className="eyebrow">Before we knew</div><h2>The things we noticed,<br />before we knew.</h2><p>Two first impressions. One little memory. Sometimes the smallest details become the ones we remember most.</p><span className="text-link text-primary"><Heart size={13} />The little things are the big things.</span></div><div className="notes-art"><div className="impression-note"><div className="eyebrow">Eleanor’s first impression</div><blockquote>“You smiled like we’d known each other forever.”</blockquote><small>14 September, 2024</small></div><div className="impression-note"><div className="eyebrow">James’s first impression</div><blockquote>“I forgot what I was going to order.”</blockquote><small>Same day. Same little café.</small></div></div></section>;
}
export function FinalCTA() {
 return <section className="final-cta"><div className="envelope" aria-hidden="true"><Heart /></div><div className="eyebrow">For your one-of-a-kind beginning</div><h2>It started with one day.</h2><p>Give that day a place to stay.</p><CreateButton>Make your first keepsake</CreateButton></section>;
}
