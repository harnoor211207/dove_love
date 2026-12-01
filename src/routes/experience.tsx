import { createFileRoute } from '@tanstack/react-router';
import { StudioShell } from '@/components/dove/studio-shell';
import { Steps, FirstImpressions, FinalCTA } from '@/components/dove/sections';
export const Route = createFileRoute('/experience')({ head: () => ({ meta: [
 { title: 'The Experience — DOVE' },
 { name: 'description', content: 'Remember the day, make it yours, and keep it forever. Discover how a first meeting becomes a DOVE keepsake.' },
 { property: 'og:title', content: 'The Experience — DOVE' },
 { property: 'og:description', content: 'From an ordinary day to a beautiful keepsake. A personal way to preserve your beginning.' },
 { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' },
 ] }), component: ExperiencePage });
function ExperiencePage() { return <StudioShell><div className="page-intro"><div className="eyebrow">The DOVE experience</div><h1 className="page-title">Some days change everything.</h1><p>The place. The conversation. The first thing you noticed. Give the details you never want to forget a beautiful place to belong.</p></div><Steps /><FirstImpressions /><FinalCTA /></StudioShell>; }
