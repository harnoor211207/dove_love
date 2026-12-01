import { createFileRoute } from '@tanstack/react-router';
import { StudioShell } from '@/components/dove/studio-shell';
import { FinalCTA } from '@/components/dove/sections';
export const Route = createFileRoute('/about')({ head: () => ({ meta: [
 { title: 'Our Story — DOVE' },
 { name: 'description', content: 'DOVE is a digital keepsake studio for the beautiful details of the day you first met. Learn what we believe in.' },
 { property: 'og:title', content: 'Our Story — DOVE' },
 { property: 'og:description', content: 'We believe the smallest details are often the ones worth keeping.' },
 { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' },
 ] }), component: AboutPage });
function AboutPage() { return <StudioShell><div className="page-intro"><div className="eyebrow">A moment, kept.</div><h1 className="page-title">For the beginnings<br />you never planned.</h1></div><div className="about-copy"><p>A shared table. A missed train. A friend of a friend. The days that become our favourite stories rarely announce themselves.</p><p>DOVE is a digital keepsake studio for those beginnings. A place for the names, the little details, and the things we noticed before we knew.</p><p>Not grand gestures. Just a beautiful reminder of where your story started.</p></div><FinalCTA /></StudioShell>; }
