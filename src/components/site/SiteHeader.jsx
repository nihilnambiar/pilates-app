import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";

const LINKS = [["Goals", "#classes"], ["Pricing", "#pricing"], ["Trainers", "#trainers"], ["Reviews", "#testimonials"], ["FAQ", "#faq"], ["Quiz", "#quiz"]];

export default function SiteHeader({ home = false, ink = false }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const to = (hash) => (home ? hash : `/${hash}`);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="head" data-solid={scrolled || open} data-ink={ink}>
      <div className="head-row">
        <a href={home ? "#top" : "/"} className="head-logo"><img src="/logo-small.png" width="160" height="106" alt="Vigour Pilates Studio, home" /></a>
        <nav aria-label="Main" className="head-links">
          {LINKS.map(([label, hash]) => <a key={hash} href={to(hash)}>{label}</a>)}
          <a href="/compare">Compare</a>
        </nav>
        <a href={to("#trial")} className="btn btn-sun head-cta">Book a trial</a>
        <button type="button" className="head-menu" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="site-menu" onClick={() => setOpen(!open)}>
          {open ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
        </button>
      </div>
      {open && (
        <nav id="site-menu" aria-label="Menu" className="head-drawer" onClick={(e) => { if (e.target.closest("a")) setOpen(false); }}>
          {LINKS.map(([label, hash]) => <a key={hash} href={to(hash)}>{label}</a>)}
          <a href="/compare">Compare</a>
        </nav>
      )}
    </header>
  );
}
