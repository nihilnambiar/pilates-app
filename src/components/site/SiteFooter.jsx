import { formatAddress, whatsappLink, DIRECTIONS_URL, GOOGLE_REVIEWS_URL, INSTAGRAM_URL, PHONE_DISPLAY, PHONE_E164 } from "../../config/site";
import { landingPages } from "../../content/landingPages";
import Kite, { KITE as K } from "./Kite";

const COLUMNS = [
  ["Studio", [["Goals", "/#classes"], ["Pricing", "/#pricing"], ["FAQ", "/#faq"], ["Find my class", "/#quiz"], ["Book a trial", "/#trial"]]],
  ["Pilates for", landingPages.map((p) => [p.navLabel, p.path])],
  ["More", [["Pilates vs gym vs yoga", "/compare"], ["Google reviews", GOOGLE_REVIEWS_URL], ["Instagram", INSTAGRAM_URL], ["Terms", "/terms"], ["Member sign in", "/login"]]],
];

export default function SiteFooter({ home = false }) {
  const link = (href) => (home && href.startsWith("/#") ? href.slice(1) : href);
  return (
    <footer className="foot">
      <div className="wrap foot-top">
        <address>
          <p>Pune's most intimate premium Pilates studio.</p>
          <p>{formatAddress()}</p>
          <a href={`tel:${PHONE_E164}`} data-location="footer">{PHONE_DISPLAY}</a>
          <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" data-location="footer">WhatsApp</a>
          <a href={DIRECTIONS_URL} target="_blank" rel="noopener noreferrer" data-track="directions_click" data-location="footer">Get directions</a>
        </address>
        {COLUMNS.map(([title, links]) => (
          <nav key={title} aria-label={title}>
            <p>{title}</p>
            {links.filter(([, href]) => href).map(([label, href]) => (
              <a key={label} href={link(href)} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{label}</a>
            ))}
          </nav>
        ))}
      </div>
      <div className="foot-word" aria-hidden="true">
        <span>VIGOUR</span>
        <Kite className="foot-kite" colors={[K.marigold, K.magenta, K.lime, K.orange, K.magenta]} />
      </div>
      <p className="wrap foot-end">© 2026 Vigour Pilates Studio, Pune. All rights reserved.</p>
    </footer>
  );
}
