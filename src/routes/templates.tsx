import { createFileRoute } from '@tanstack/react-router';
import { StudioShell } from '@/components/dove/studio-shell';
import { TemplateGallery, FinalCTA } from '@/components/dove/sections';
export const Route = createFileRoute('/templates')({ head: () => ({ meta: [
 { title: 'The Collection — DOVE Keepsake Templates' },
 { name: 'description', content: 'Discover the Editorial, Polaroid, Film Diary and Minimal: four timeless ways to keep your first meeting.' },
 { property: 'og:title', content: 'The Collection — DOVE' },
 { property: 'og:description', content: 'Every memory has its own style. Find yours in the DOVE keepsake collection.' },
 { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' },
 ] }), component: TemplatesPage });
function TemplatesPage() { return <StudioShell><div className="page-intro"><div className="eyebrow">Thoughtfully designed. Beautifully yours.</div><h1 className="page-title">Find a home for your memory.</h1><p>Four different ways to tell your story. One unforgettable beginning.</p></div><TemplateGallery full /><FinalCTA /></StudioShell>; }
