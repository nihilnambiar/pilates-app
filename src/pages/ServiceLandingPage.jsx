import SubPage, { TryOne } from "../components/site/SubPage";
import { formatAddress, whatsappLink, DIRECTIONS_URL } from "../config/site";

const PHOTOS = {
  reformer: { src: "/site/reformer.jpg", alt: "Two members side-lying on reformers, top legs lifted" },
  cadillac: { src: "/site/cadillac.jpg", alt: "A member held horizontal in the air by the Cadillac straps" },
  chair: { src: "/site/chair.jpg", ratio: 900 / 946, alt: "A member standing with one foot on the Pilates chair" },
  barrel: { src: "/site/barrel.jpg", alt: "A member arched over the ladder barrel with one leg to the ceiling" },
};
const LOOKS = {
  "/reformer-pilates-pune": ["marigold", PHOTOS.reformer],
  "/pilates-nibm-salunke-vihar": ["lime", PHOTOS.cadillac],
  "/prenatal-pilates-pune": ["sky", PHOTOS.chair],
  "/pilates-for-back-pain-pune": ["orange", PHOTOS.reformer],
  "/pilates-for-pcos-pune": ["rose", PHOTOS.barrel],
};

export default function ServiceLandingPage({ page }) {
  const [sky, photo] = LOOKS[page.path] || LOOKS["/reformer-pilates-pune"];
  return (
    <SubPage sky={sky} photo={photo} title={page.h1} intro={page.intro} actions={<>
      <a href="/#trial" className="btn btn-ink">Book a trial for ₹1,000</a>
      <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" data-location="landing_page" className="link">Ask us on WhatsApp</a>
    </>}>
      <div className="wrap sub-body">
        {page.sections.map((s) => (
          <section key={s.h2} className="split">
            <h2>{s.h2}</h2>
            <div>
              {s.p?.map((t) => <p key={t}>{t}</p>)}
              {s.list && <ul className="ticks">{s.list.map((t) => <li key={t}>{t}</li>)}</ul>}
              {s.showAddress && (
                <p>
                  <strong>Vigour Pilates Studio</strong>, {formatAddress()}.{" "}
                  <a href={DIRECTIONS_URL} target="_blank" rel="noopener noreferrer" data-track="directions_click" data-location="landing_page" className="link">Get directions</a>
                </p>
              )}
            </div>
          </section>
        ))}
        <section className="split">
          <h2>Common questions</h2>
          <dl>
            {page.faqs.map((f) => <div key={f.q}><dt>{f.q}</dt><dd>{f.a}</dd></div>)}
          </dl>
        </section>
      </div>
      <TryOne />
    </SubPage>
  );
}
