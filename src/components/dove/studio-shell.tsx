import { useEffect, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Heart } from "lucide-react";
import type { Template } from "@/lib/memory";

/** Brand is defined once here — change the name/tagline and the whole site follows. */
export const BRAND = { name: "Dove", tagline: "For the day you met, and everything after." } as const;

export function Wordmark({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" className={`dv-wordmark ${light ? "dv-wordmark--light" : ""}`} aria-label={`${BRAND.name} — home`}>
      {BRAND.name}
      <span className="dv-wordmark-dot" aria-hidden="true">
        .
      </span>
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

/** Gentle scroll-in for elements marked .dv-up that start below the fold. */
function useScrollReveal() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const items = Array.from(document.querySelectorAll<HTMLElement>(".dv-up"));
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );
    items.forEach((el, i) => {
      if (el.getBoundingClientRect().top > window.innerHeight) {
        el.classList.add("dv-up--wait");
        el.style.transitionDelay = `${(i % 4) * 70}ms`;
        observer.observe(el);
      }
    });
    return () => observer.disconnect();
  }, []);
}

export function StudioShell({ children }: { children: ReactNode }) {
  useScrollReveal();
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
              Designs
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
            <Wordmark light />
            <p>{BRAND.tagline}</p>
            <p className="dv-footer-sub">A digital keepsake for the day two people met — their names, their place, and the first things they noticed.</p>
          </div>
          <nav className="dv-footer-nav" aria-label="Footer">
            <div>
              <h3>Make</h3>
              <Link to="/create">Create a memory</Link>
              <Link to="/templates">The eight designs</Link>
            </div>
            <div>
              <h3>Explore</h3>
              <Link to="/experience">The experience</Link>
              <Link to="/about">Our story</Link>
              <Link to="/">Home</Link>
            </div>
          </nav>
        </div>
        <div className="dv-credit">
          <div className="dv-credit-ps">
            <span>Hackathon · PS 10</span>
            <b>“The Day We Met”</b>
          </div>
          <div className="dv-credit-team">
            <span>Designed &amp; built by team</span>
            <b>Deploy and pray</b>
          </div>
          <div className="dv-credit-people">
            <span>Harnoor Singh</span>
            <Heart size={14} fill="currentColor" aria-label="and" />
            <span>Keerat Gujral</span>
          </div>
        </div>
        <p className="dv-footer-note">
          © {new Date().getFullYear()} Dove · Made with care, for every first hello.
        </p>
      </footer>
    </div>
  );
}
