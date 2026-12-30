import { landingPages } from "../../content/landingPages";
import { formatAddress, whatsappLink, DIRECTIONS_URL, GOOGLE_REVIEWS_URL, INSTAGRAM_URL, PHONE_DISPLAY, PHONE_E164 } from "../../config/site";

export default function SiteFooter({ home = false }) {
  const at = home ? "" : "/";
  const groups = [
    ["Studio", [["Classes", `${at}#classes`], ["Pricing", `${at}#pricing`], ["Questions", `${at}#faq`], ["Class quiz", `${at}#quiz`], ["Book a trial", `${at}#trial`]]],
    ["Pilates for", landingPages.map((p) => [p.navLabel, p.path])],
    ["More", [["Pilates vs gym vs yoga", "/compare"], ["Google reviews", GOOGLE_REVIEWS_URL], ["Instagram", INSTAGRAM_URL], ["Terms", "/terms"]]],
  ];
  return (
    <footer className="foot">
      <div className="wrap">
        <div className="foot-grid">
          <div className="foot-about">
            <p className="foot-name">Vigour Pilates Studio</p>
            <address>
              {formatAddress()}
              <a href={DIRECTIONS_URL} target="_blank" rel="noopener noreferrer" data-track="directions_click" data-location="footer">Get directions</a>
              <a href={`tel:${PHONE_E164}`} data-location="footer">{PHONE_DISPLAY}</a>
              <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" data-location="footer">WhatsApp</a>
            </address>
          </div>
          {groups.map(([title, links]) => (
            <nav key={title} aria-label={title}>
              <h2>{title}</h2>
              {links.filter(([, href]) => href).map(([label, href]) => (
                <a key={label} href={href} {...(href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}>{label}</a>
              ))}
            </nav>
          ))}
        </div>
        <p className="foot-end">© 2026 Vigour Pilates Studio, Pune</p>
      </div>
    </footer>
  );
}
