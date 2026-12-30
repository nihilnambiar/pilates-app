import { useState } from "react";
import { Menu, X } from "lucide-react";

const LINKS = [["Classes", "#classes"], ["Reviews", "#testimonials"], ["Pricing", "#pricing"], ["Quiz", "#quiz"], ["FAQ", "#faq"], ["Compare", "/compare"]];

// On the home page the links stay plain "#section", so they scroll instead of reloading.
export default function SiteHeader({ home = false }) {
  const [open, setOpen] = useState(false);
  const to = (href) => (href.startsWith("#") && !home ? `/${href}` : href);
  const links = LINKS.map(([label, href]) => <a key={href} href={to(href)} onClick={() => setOpen(false)}>{label}</a>);

  return (
    <header className="head">
      <div className="wrap head-row">
        <a href="/" className="head-logo" aria-label="Vigour Pilates Studio home">
          <img src="/logo-small.png" alt="" /><span>Vigour Pilates Studio</span>
        </a>
        <nav className="head-links" aria-label="Main">{links}</nav>
        <a href={to("#trial")} className="btn btn-small head-book">Book a trial</a>
        <button type="button" className="head-menu" onClick={() => setOpen(!open)}
          aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open}>
          {open ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
        </button>
      </div>
      {open && <nav className="wrap head-drawer" aria-label="Menu">{links}</nav>}
    </header>
  );
}
