import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import type { Template } from "@/lib/memory";

/** Brand is defined once here — change the name/tagline and the whole site follows. */
export const BRAND = { name: "dove", tagline: "A moment, kept." } as const;

export function Wordmark() {
  return (
    <Link to="/" className="dv-wordmark" aria-label={`${BRAND.name} home`}>
      {BRAND.name}
      <span>.</span>
    </Link>
  );
}

export function CreateButton({
  children = "Create your memory",
  template,
  variant = "primary",
  className = "",
}: {
  children?: ReactNode;
  template?: Template;
  variant?: "primary" | "ghost" | "light";
  className?: string;
}) {
  const classes = `dv-btn dv-btn--${variant} ${className}`;
  return template ? (
    <Link to="/create" search={{ template }} className={classes}>
      {children}
      <ArrowRight size={20} />
    </Link>
  ) : (
    <Link to="/create" className={classes}>
      {children}
      <ArrowRight size={20} />
    </Link>
  );
}

export function StudioShell({ children }: { children: ReactNode }) {
  return (
    <div className="dv">
      <a href="#main" className="dv-skip">
        Skip to content
      </a>
      <header className="dv-header">
        <nav className="dv-nav" aria-label="Main navigation">
          <Wordmark />
          <div className="dv-nav-links">
            <Link to="/experience" activeProps={{ className: "is-active" }}>
              The experience
            </Link>
            <Link to="/templates" activeProps={{ className: "is-active" }}>
              Templates
            </Link>
            <Link to="/about" activeProps={{ className: "is-active" }}>
              Our story
            </Link>
          </div>
          <CreateButton className="dv-nav-cta">Create your memory</CreateButton>
        </nav>
      </header>
      <main id="main">{children}</main>
      <footer className="dv-footer">
        <div className="dv-footer-inner">
          <div className="dv-footer-brand">
            <Wordmark />
            <p>{BRAND.tagline} A digital keepsake for the day two people met.</p>
          </div>
          <nav className="dv-footer-links" aria-label="Footer">
            <Link to="/create">Create a memory</Link>
            <Link to="/templates">Templates</Link>
            <Link to="/experience">The experience</Link>
            <Link to="/about">Our story</Link>
          </nav>
        </div>
        <p className="dv-footer-note">Made with care for the hackathon problem “The Day We Met”.</p>
      </footer>
    </div>
  );
}
