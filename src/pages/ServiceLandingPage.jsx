import { landingPages } from "../content/landingPages";
import { formatAddress, whatsappLink, DIRECTIONS_URL, PHONE_DISPLAY, PHONE_E164 } from "../config/site";
import WhatsAppButton from "../components/shared/WhatsAppButton";

const TrialButton = () => (
  <a href="/#trial" className="inline-block font-body font-semibold px-8 py-4 rounded-2xl bg-[#1a3d6b] text-white text-[15px]">
    Book a trial session for ₹1,000
  </a>
);

const directions = { href: DIRECTIONS_URL, target: "_blank", rel: "noopener noreferrer", "data-track": "directions_click", "data-location": "landing_page" };

export default function ServiceLandingPage({ page }) {
  return (
    <div className="font-body min-h-screen bg-[#f5f8fc] text-[#24364a]">
      <header className="bg-white border-b border-[#dfe7ef]">
        <div className="max-w-5xl mx-auto px-6 py-3.5 flex items-center justify-between">
          <a href="/"><img src="/logo-small.png" alt="Vigour Pilates Studio home" className="h-[30px] w-auto" /></a>
          <a href="/#pricing" className="text-sm font-medium text-[#1a3d6b]">See pricing</a>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 pt-14 pb-24">
        <h1 className="font-display font-semibold text-[#0a1e32] leading-tight text-[clamp(2.2rem,6vw,3.6rem)]">{page.h1}</h1>
        <p className="mt-5 text-lg leading-relaxed">{page.intro}</p>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
          <TrialButton />
          <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" data-location="landing_page"
            className="font-semibold text-[15px] text-[#13743a] underline underline-offset-4">Ask us on WhatsApp</a>
        </div>

        {page.sections.map((s) => (
          <section key={s.h2} className="mt-14">
            <h2 className="font-display font-semibold text-2xl text-[#0a1e32] mb-4">{s.h2}</h2>
            {s.p?.map((t) => <p key={t} className="leading-relaxed mb-4">{t}</p>)}
            {s.list && <ul className="list-disc pl-5 space-y-2 leading-relaxed marker:text-[#1E80C2]">{s.list.map((t) => <li key={t}>{t}</li>)}</ul>}
            {s.showAddress && (
              <p className="leading-relaxed">
                <strong>Vigour Pilates Studio</strong>, {formatAddress()}.{" "}
                <a {...directions} className="text-[#1a3d6b] underline underline-offset-4">Get Directions</a>
              </p>
            )}
          </section>
        ))}

        <section className="mt-14">
          <h2 className="font-display font-semibold text-2xl text-[#0a1e32] mb-4">Common questions</h2>
          <dl className="divide-y divide-[#dfe7ef] border-y border-[#dfe7ef]">
            {page.faqs.map((f) => (
              <div key={f.q} className="py-5">
                <dt className="font-semibold text-[#0a1e32]">{f.q}</dt>
                <dd className="mt-2 leading-relaxed">{f.a}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="mt-14">
          <h2 className="font-display font-semibold text-2xl text-[#0a1e32] mb-2">Try one session</h2>
          <p className="mb-6 leading-relaxed">60 minutes, small group, paid at the studio.</p>
          <TrialButton />
        </section>
      </main>

      <footer className="bg-[#0d0d0d] text-white/60 text-sm">
        <div className="max-w-5xl mx-auto px-6 pt-10 pb-28 grid gap-8 sm:grid-cols-2">
          <address className="not-italic leading-relaxed">
            Vigour Pilates Studio<br />{formatAddress()}<br />
            <a href={`tel:${PHONE_E164}`} data-location="landing_page">{PHONE_DISPLAY}</a><br />
            <a {...directions} className="underline underline-offset-4">Get Directions</a>
          </address>
          <nav aria-label="More pages">
            {landingPages.filter((p) => p !== page).map((p) => (
              <a key={p.path} href={p.path} className="block mb-2 hover:text-white">{p.h1}</a>
            ))}
            <a href="/compare" className="block hover:text-white">Pilates vs gym vs yoga</a>
          </nav>
        </div>
      </footer>
      <WhatsAppButton />
    </div>
  );
}
