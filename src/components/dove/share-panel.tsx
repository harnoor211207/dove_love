import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Check, Copy, ExternalLink } from "lucide-react";
import { toast } from "sonner";

/** QR code + copyable link for a real, public memory URL. */
export function SharePanel({ url, note }: { url: string; note?: string }) {
  const [qr, setQr] = useState<string>("");
  const [qrFailed, setQrFailed] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setQr("");
    setQrFailed(false);
    QRCode.toDataURL(url, { errorCorrectionLevel: "M", margin: 1, width: 640, color: { dark: "#2b1d16", light: "#fffdf8" } })
      .then((data) => !cancelled && setQr(data))
      .catch(() => !cancelled && setQrFailed(true));
    return () => {
      cancelled = true;
    };
  }, [url]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Clipboard API blocked (insecure context / permissions): fall back to a hidden textarea.
      const area = document.createElement("textarea");
      area.value = url;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      if (!ok) {
        toast.error("Couldn’t copy automatically — select the link and copy it.");
        return;
      }
    }
    setCopied(true);
    toast.success("Link copied.");
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="dv-share">
      <div className="dv-qr" aria-live="polite">
        {qr ? (
          <img src={qr} alt="QR code that opens your memory page" width={220} height={220} />
        ) : (
          <div className="dv-qr-skeleton">{qrFailed ? "QR unavailable" : "Making your QR…"}</div>
        )}
      </div>
      <div className="dv-share-info">
        <label htmlFor="dv-share-link">Your shareable link</label>
        <div className="dv-share-row">
          <input id="dv-share-link" readOnly value={url} onFocus={(e) => e.currentTarget.select()} />
          <button type="button" className="dv-btn dv-btn--primary" onClick={copy}>
            {copied ? <Check size={18} /> : <Copy size={18} />}
            {copied ? "Copied" : "Copy link"}
          </button>
        </div>
        <a className="dv-link" href={url} target="_blank" rel="noreferrer">
          Open the memory page <ExternalLink size={16} />
        </a>
        {note && <p className="dv-share-note">{note}</p>}
      </div>
    </div>
  );
}
