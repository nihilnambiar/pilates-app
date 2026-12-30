import "../styles/site.css";
import SiteHeader from "../components/site/SiteHeader";
import SiteFooter from "../components/site/SiteFooter";
import ContactBar from "../components/site/ContactBar";
import { formatAddress, whatsappLink, DIRECTIONS_URL } from "../config/site";

const TrialButton = () => <a href="/#trial" className="btn">Book a trial, ₹1,000</a>;

export default function ServiceLandingPage({ page }) {
  return (
    <div className="site">
      <SiteHeader />
      <main className="wrap">
        <div className="page">
          <h1>{page.h1}</h1>
          <p className="big">{page.intro}</p>
          <div className="hero-actions">
            <TrialButton />
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" data-location="landing_page" className="link">Ask us on WhatsApp</a>
          </div>

          {page.sections.map((s) => (
            <section key={s.h2}>
              <h2>{s.h2}</h2>
              {s.p?.map((t) => <p key={t}>{t}</p>)}
              {s.list && <ul className="bullets">{s.list.map((t) => <li key={t}>{t}</li>)}</ul>}
              {s.showAddress && (
                <p>
                  <strong>Vigour Pilates Studio</strong>, {formatAddress()}.{" "}
                  <a href={DIRECTIONS_URL} target="_blank" rel="noopener noreferrer" data-track="directions_click" data-location="landing_page" className="link">Get directions</a>
                </p>
              )}
            </section>
          ))}

          <section>
            <h2>Common questions</h2>
            <dl>{page.faqs.map((f) => <div key={f.q}><dt>{f.q}</dt><dd>{f.a}</dd></div>)}</dl>
          </section>

          <section>
            <h2>Try one session</h2>
            <p className="mb-6">60 minutes, small group, paid at the studio.</p>
            <TrialButton />
          </section>
        </div>
      </main>
      <SiteFooter />
      <ContactBar />
    </div>
  );
}
