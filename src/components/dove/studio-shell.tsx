import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowRight, Download, Heart, LoaderCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Keepsake, sampleMemory, templates, type Template } from './keepsake';
const StudioContext = createContext<(template?: Template) => void>(() => {});
export const useStudio = () => useContext(StudioContext);
export function CreateButton({ children = 'Create your keepsake', template, className }: { children?: ReactNode; template?: Template; className?: string }) {
 const open = useStudio();
 return <Button variant="studio" className={className} onClick={() => open(template)}>{children}<ArrowRight size={14} /></Button>;
}
function Creator({ open, onOpenChange, template, onTemplateChange }: { open: boolean; onOpenChange: (value: boolean) => void; template: Template; onTemplateChange: (value: Template) => void }) {
 const [memory, setMemory] = useState(sampleMemory);
 const [status, setStatus] = useState('');
 const [busy, setBusy] = useState(false);
 const preview = useRef<HTMLDivElement>(null);
 const update = (key: keyof typeof memory, value: string) => { setMemory(current => ({ ...current, [key]: value })); setStatus(''); };
 async function download() {
  const element = preview.current?.querySelector<HTMLElement>('.keepsake');
  if (!element) return;
  setBusy(true); setStatus('');
  try {
   await document.fonts.ready;
   const { toPng } = await import('html-to-image');
   const url = await toPng(element, { pixelRatio: 3, cacheBust: false });
   const link = document.createElement('a'); link.href = url; link.download = `dove-${memory.names.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`; link.click();
   setStatus('Your moment is ready to keep. Downloaded with love.');
  } catch { setStatus('Your download didn’t finish. Please try again.'); } finally { setBusy(false); }
 }
 return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="creator-dialog">
  <DialogTitle className="creator-title">A little piece of your beginning.</DialogTitle>
  <DialogDescription>Make it personal. Make it yours.</DialogDescription>
  <div className="creator-grid"><form className="creator-form" onSubmit={event => { event.preventDefault(); void download(); }}>
   <label>Your names<input required value={memory.names} onChange={event => update('names', event.target.value)} /></label>
   <label>The day you met<input type="date" required value={memory.date} onChange={event => update('date', event.target.value)} /></label>
   <label>The place<input required value={memory.location} onChange={event => update('location', event.target.value)} /></label>
   <label>Your first impression<textarea required value={memory.impression} onChange={event => update('impression', event.target.value)} /></label>
   <label>Your template<select value={template} onChange={event => { const selected = templates.find(item => item.id === event.target.value); if (selected) onTemplateChange(selected.id); }}>{templates.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
   <Button variant="studio" type="submit" disabled={busy}>{busy ? <LoaderCircle className="animate-spin" /> : <Download />}{busy ? 'Keeping your moment…' : 'Download your keepsake'}</Button>
   {status && <p role="status" className="creator-message">{status}</p>}
  </form><div className="creator-preview" ref={preview}><Keepsake memory={memory} template={template} /></div></div>
 </DialogContent></Dialog>;
}
export function StudioShell({ children }: { children: ReactNode }) {
 const [open, setOpen] = useState(false);
 const [template, setTemplate] = useState<Template>('editorial');
 useEffect(() => {
  const observer = new IntersectionObserver(entries => {
   for (const entry of entries) {
    if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
   }
  }, { threshold: 0.15 });
  document.querySelectorAll('.step, .template-item, .notes-section, .final-cta').forEach(element => {
   if (element.getBoundingClientRect().top >= window.innerHeight) element.classList.add('scroll-reveal');
   observer.observe(element);
  });
  return () => observer.disconnect();
 }, []);
 const create = (value?: Template) => { setTemplate(value ?? 'editorial'); setOpen(true); };
 return <StudioContext.Provider value={create}>
  <header className="studio-width"><nav className="studio-nav" aria-label="Main navigation"><Link to="/" className="wordmark" aria-label="DOVE home">dove<span className="text-primary">.</span></Link><div className="nav-right"><Link to="/experience">The Experience</Link><Link to="/templates">Templates</Link><Button variant="studio" onClick={() => create()}>Create a keepsake<ArrowRight /></Button></div></nav></header>
  <main>{children}</main>
  <footer className="studio-width studio-footer"><div className="footer-brand"><Link to="/" className="wordmark">dove<span className="text-primary">.</span></Link><p>A moment, kept.</p></div><div className="footer-links"><Link to="/about">About</Link><Button variant="quiet" className="h-auto p-0 text-[10px]" onClick={() => create()}>Create</Button><Link to="/templates">Templates</Link><span className="hidden sm:inline-flex items-center gap-1">Made with intention <Heart size={10} /></span></div></footer>
  <Creator open={open} onOpenChange={setOpen} template={template} onTemplateChange={setTemplate} />
 </StudioContext.Provider>;
}
