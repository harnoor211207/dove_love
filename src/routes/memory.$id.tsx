import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Download, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { Keepsake } from "@/components/dove/keepsake";
import { FirstImpressionReveal } from "@/components/dove/reveal";
import { SharePanel } from "@/components/dove/share-panel";
import { CreateButton, StudioShell } from "@/components/dove/studio-shell";
import { downloadDataUrl, renderCardPng, warmFontCache } from "@/lib/export-png";
import { decodeSelfContainedId, fileSlug, formatDate, isSelfContainedId, shareUrl, type SavedMemory } from "@/lib/memory";
import { getMemoryFn } from "@/lib/memory-api";

type Loaded = { saved: SavedMemory | null };

export const Route = createFileRoute("/memory/$id")({
  loader: async ({ params }): Promise<Loaded> => {
    if (isSelfContainedId(params.id)) return { saved: decodeSelfContainedId(params.id) };
    try {
      const result = await getMemoryFn({ data: params.id });
      return { saved: result.status === "found" ? result.saved : null };
    } catch {
      return { saved: null };
    }
  },
  head: ({ loaderData }) => {
    const m = loaderData?.saved?.memory;
    const title = m ? `${m.nameA} & ${m.nameB} — The day we met` : "A memory — Dove";
    return {
      meta: [
        { title },
        { name: "description", content: m ? `${m.nameA} and ${m.nameB} met on ${formatDate(m.date)} in ${m.place}.` : "A keepsake made with Dove." },
        { property: "og:title", content: title },
        { property: "og:type", content: "website" },
        { name: "robots", content: "noindex" },
      ],
    };
  },
  component: MemoryPage,
});

function MemoryPage() {
  const { id } = Route.useParams();
  const { saved } = Route.useLoaderData();
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setUrl(shareUrl(window.location.origin, id));
    warmFontCache();
  }, [id]);

  if (!saved) {
    return (
      <StudioShell>
        <div className="dv-page-intro">
          <p className="dv-eyebrow">Memory not found</p>
          <h1>We couldn’t find this memory.</h1>
          <p className="dv-lede">The link may be incomplete, or the memory may have been removed. Why not make a new one?</p>
          <div className="dv-hero-actions dv-center">
            <CreateButton>Create your memory</CreateButton>
            <Link to="/" className="dv-btn dv-btn--ghost">
              Back home
            </Link>
          </div>
        </div>
      </StudioShell>
    );
  }

  const { memory, template, photos } = saved;

  const download = async () => {
    const node = cardRef.current;
    if (!node || busy) return;
    setBusy(true);
    const toastId = toast.loading("Developing your keepsake…");
    try {
      downloadDataUrl(await renderCardPng(node, 2), `${fileSlug(memory)}.png`);
      toast.success("Saved as a PNG.", { id: toastId });
    } catch (error) {
      console.error(error);
      toast.error("The download didn’t finish. Please try again.", { id: toastId });
    } finally {
      setBusy(false);
    }
  };

  return (
    <StudioShell>
      <div className="dv-memory">
        <div className="dv-memory-head">
          <p className="dv-eyebrow">The day we met</p>
          <h1>
            {memory.nameA} <em>&amp;</em> {memory.nameB}
          </h1>
          <p className="dv-lede dv-lede--lg">
            Met on {formatDate(memory.date)} · {memory.place}
          </p>
        </div>

        <div className="dv-memory-card">
          <Keepsake memory={memory} template={template} photos={photos} cardRef={cardRef} />
          <button type="button" className="dv-btn dv-btn--primary" onClick={download} disabled={busy}>
            {busy ? <LoaderCircle className="dv-spin" size={20} /> : <Download size={20} />}
            {busy ? "Developing…" : "Download keepsake"}
          </button>
        </div>

        <section className="dv-creator-extra" aria-labelledby="open-h">
          <p className="dv-eyebrow">Two sealed envelopes</p>
          <h2 id="open-h">What they noticed first.</h2>
          <FirstImpressionReveal
            notes={[
              { from: memory.nameA, about: memory.nameB, text: memory.impressionA },
              { from: memory.nameB, about: memory.nameA, text: memory.impressionB },
            ]}
          />
        </section>

        <section className="dv-creator-extra" aria-labelledby="scan-h">
          <p className="dv-eyebrow">Pass it on</p>
          <h2 id="scan-h">Scan to open this memory.</h2>
          {url && <SharePanel url={url} />}
        </section>

        <section className="dv-final dv-final--inline">
          <h2>Have a day worth keeping?</h2>
          <CreateButton variant="light">Create another memory</CreateButton>
        </section>
      </div>
    </StudioShell>
  );
}
