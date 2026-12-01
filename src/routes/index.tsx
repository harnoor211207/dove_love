import { createFileRoute, Link } from '@tanstack/react-router';
import { ArrowRight, Flower2, Sparkle, Sprout } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { StudioShell, CreateButton } from '@/components/dove/studio-shell';
import { Keepsake } from '@/components/dove/keepsake';
import { Steps, TemplateGallery, FirstImpressions, FinalCTA } from '@/components/dove/sections';
export const Route = createFileRoute('/')({
 head: () => ({ meta: [
  { title: 'DOVE — Some moments deserve to be kept.' },
  { name: 'description', content: 'Turn the day you first met into a beautiful, deeply personal digital keepsake. A moment, kept.' },
  { property: 'og:title', content: 'DOVE — A moment, kept.' },
  { property: 'og:description', content: 'Preserve the beautiful details of your first meeting with a personal keepsake from DOVE.' },
  { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' },
 ] }), component: Index,
});
function Index() {
  return <StudioShell><section className="studio-width hero"><div className="reveal"><div className="eyebrow">A digital keepsake studio</div><h1>Some moments<br />deserve to<br />be <em>kept.</em></h1><p className="hero-copy">Turn the day you first met into a little piece of forever — beautifully designed, deeply personal, and yours to keep.</p><div className="hero-actions"><CreateButton /><Button variant="quiet" asChild><Link to="/templates">Explore the collection<ArrowRight size={13} /></Link></Button></div><p className="hero-footnote"><Sprout size={13} /><span>Made for first meetings, unexpected friendships,<br className="hidden sm:block" /> and the beginnings you never planned.</span></p></div><div className="hero-art reveal"><div className="hero-flower" aria-hidden="true"><Flower2 /><span /></div><Sparkle className="hero-sparkle" aria-hidden="true" /><Keepsake /><div className="art-caption">a little piece of our beginning ↗</div></div></section><div className="story-strip">Not just a date. <em>The start of a story.</em></div><Steps /><TemplateGallery /><FirstImpressions /><FinalCTA /></StudioShell>;
}
