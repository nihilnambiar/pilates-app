import { lazy, memo, Suspense, useEffect, useRef, useState } from "react";
import { Plus } from "lucide-react";
import "../styles/site.css";
import SiteHeader from "../components/site/SiteHeader";
import SiteFooter from "../components/site/SiteFooter";
import ContactBar from "../components/site/ContactBar";
import MemberVideos from "../components/site/MemberVideos";
import TrialForm from "../components/site/TrialForm";
import QuizNudge from "../components/shared/QuizNudge";
import { track } from "../utils/analytics";
import { formatAddress, whatsappLink, DIRECTIONS_URL, GOOGLE_REVIEWS_URL, PHONE_DISPLAY, PHONE_E164, RATING } from "../config/site";
import { TRIAL_CAPACITY } from "../config/trial";
import { allTestimonials, plans, faqs, instructors } from "../content/home";

// Loaded only when needed: the quiz as its own chunk, the chat and checkout on first use.
const CheckoutModal = lazy(() => import("../components/shared/CheckoutModal"));
const PilatesQuiz = lazy(() => import("../components/shared/PilatesQuiz"));
const ChatBot = lazy(() => import("../components/shared/ChatBot"));

const classes = [
  { name: "Reformer", facts: "60 minutes, beginners welcome", text: "A sliding carriage with springs that support you or push back.",
    photo: "/photos/reformer.jpg", alt: "Two people doing side leg lifts on reformers at the studio" },
  { name: "Cadillac", facts: "60 minutes, all levels", text: "A raised bed and frame with bars, straps and springs.",
    photo: "/photos/cadillac.jpg", alt: "A woman stretched out in the air, holding the Cadillac's straps" },
  { name: "Barrel ladder", facts: "45 minutes, all levels", text: "Stretching and back work over a curved barrel.",
    photo: "/photos/barrel.jpg", alt: "A woman arched backwards over the barrel with one leg raised" },
  { name: "Chair", facts: "60 minutes, some experience needed", text: "Strength and balance on a small, spring-loaded seat.",
    photo: "/photos/chair.jpg", alt: "A foot pressing down on the padded seat of a Pilates chair" },
];

const goals = [
  { name: "Back pain", text: "Guided, low-impact work for the muscles that support your spine.", href: "/pilates-for-back-pain-pune", link: "Pilates for back pain" },
  { name: "Strength and flexibility", text: "Spring resistance through your full range of movement.", href: "/reformer-pilates-pune", link: "Reformer Pilates" },
  { name: "Posture", text: "For long desk days. Train the muscles that hold you upright." },
  { name: "PCOS and PCOD", text: "Strength sessions you can keep up, alongside your doctor’s advice.", href: "/pilates-for-pcos-pune", link: "Pilates for PCOS" },
  { name: "Pregnancy", text: "Sessions adapted to your stage, once your doctor says yes.", href: "/prenatal-pilates-pune", link: "Prenatal Pilates" },
  { name: "Weight loss", text: "Resistance training that is easier on your joints." },
  { name: "After an injury", text: "For when your physio has cleared you and you want to build back up." },
];

const FEATURED = ["Vijay Pal", "Sarika Babar", "Medha Mehrotra"];
const featured = FEATURED.map((name) => allTestimonials.find((t) => t.name === name));

const validity = (plan) => plan.features.find((f) => f.startsWith("Valid for "))?.replace("Valid for ", "") || null;
const planNote = {
  Experience: "A good next step after your trial",
  Elite: "Progress tracking, nutrition guidance, priority booking and direct access to your trainer",
};
const sessionPlans = plans.filter((p) => !p.isGroup);
const family = plans.find((p) => p.isGroup);

function Review({ review, lead }) {
  return (
    <figure className={lead ? "review review-lead" : "review"}>
      <blockquote>“{review.text}”</blockquote>
      <figcaption>{review.name} <span>{review.role.replace("Local Guide · ", "")}</span></figcaption>
    </figure>
  );
}

// Memoised so page re-renders can't interrupt the lazy quiz while it hydrates.
// The fallback carries the id too, so links to #quiz work before it has loaded.
const QuizSection = memo(function QuizSection() {
  return (
    <Suspense fallback={<section id="quiz" className="section" style={{ minHeight: 640 }} />}>
      <PilatesQuiz />
    </Suspense>
  );
});

export default function LandingPage() {
  const [liveTestimonials, setLiveTestimonials] = useState(null);
  const [allReviews, setAllReviews] = useState(false);
  const [checkoutPlan, setCheckoutPlan] = useState(null);
  const [chosenPlan, setChosenPlan] = useState(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatLoaded, setChatLoaded] = useState(false);
  const reviewsRef = useRef(null);

  // Published testimonials, fetched as the visitor nears the reviews. The
  // built-in ones show until then, or if the request fails.
  useEffect(() => {
    let stop = () => {};
    let gone = false;
    const observer = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const { watchPublishedTestimonials } = await import("../services/firestore");
      if (gone) return;
      stop = watchPublishedTestimonials((docs) => setLiveTestimonials(docs.length ? docs.map((d) => ({
        name: d.userName || "Member",
        role: d.className || "Vigour Member",
        text: d.reviewText,
      })) : null), () => setLiveTestimonials(null));
    }, { rootMargin: "800px" });
    observer.observe(reviewsRef.current);
    return () => { gone = true; observer.disconnect(); stop(); };
  }, []);

  // Arriving on /#trial from another page or an email: scroll again once the
  // photos and fonts have settled.
  useEffect(() => {
    if (!window.location.hash) return;
    const t = setTimeout(() => document.getElementById(window.location.hash.slice(1))?.scrollIntoView(), 600);
    return () => clearTimeout(t);
  }, []);

  const choose = (plan) => {
    track("pricing_plan_click", { plan_name: plan.name });
    setChosenPlan({ name: plan.name });
    document.getElementById("trial")?.scrollIntoView({ behavior: "smooth" });
  };

  const toggleChat = () => { setChatLoaded(true); setChatOpen((o) => !o); };
  const moreReviews = (liveTestimonials || allTestimonials).filter((t) => !FEATURED.includes(t.name));

  return (
    <div className="site">
      <SiteHeader home />

      <main>
        <section className="wrap hero">
          <div className="hero-text">
            <h1>Small-group Pilates in NIBM, Pune</h1>
            <p>Reformer, Cadillac, chair and barrel classes, with a trainer who watches and corrects your form.</p>
            <div className="hero-actions">
              <a href="#trial" className="btn">Book a trial, ₹1,000</a>
              <a href="#pricing" className="link">See all prices</a>
            </div>
            <p className="hero-rating">
              Rated {RATING} out of 5 on <a href={GOOGLE_REVIEWS_URL} target="_blank" rel="noopener noreferrer" className="link">Google</a>
            </p>
          </div>
          <div className="hero-photo">
            <img src="/photos/hero.jpg" srcSet="/photos/hero-720.jpg 720w, /photos/hero.jpg 1010w" sizes="(max-width: 760px) 100vw, 640px"
              width="1010" height="1066" fetchpriority="high" alt="A woman balancing on a Pilates chair in the Vigour studio" />
          </div>
        </section>

        <section id="classes" className="section">
          <div className="wrap">
            <h2>Classes at the studio</h2>
            <p className="lede">Every plan covers all the equipment, so you can move between classes. Your trainer will suggest where to start.</p>
            <ul className="classes">
              {classes.map((c) => (
                <li key={c.name}>
                  <img src={c.photo} alt={c.alt} loading="lazy" width="480" height="600" />
                  <div>
                    <h3>{c.name}</h3>
                    <p>{c.text}</p>
                    <p className="class-facts">{c.facts}</p>
                  </div>
                </li>
              ))}
            </ul>
            <p className="classes-more">
              There is also <strong>Core &amp; Restore</strong>, a slower 75-minute class of deep core work and stretching.
              Not sure which to pick? <a href="#quiz" className="link">Take the 2-minute quiz</a>.
            </p>
          </div>
        </section>

        <section className="section" style={{ paddingTop: 0 }}>
          <div className="wrap split">
            <h2>What people come to us for</h2>
            <ul className="goals">
              {goals.map((g) => (
                <li key={g.name}>
                  <h3>{g.name}</h3>
                  <div>
                    <p>{g.text}</p>
                    {g.href && <a href={g.href} className="link">{g.link}</a>}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="section" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <h2>Your trainers</h2>
            <ul className="trainers">
              {instructors.map((t) => (
                <li key={t.name}>
                  <img src={t.photo} alt={t.name} loading="lazy" width="720" height="900" />
                  <div>
                    <h3>{t.name}</h3>
                    <p>{t.spec}</p>
                    <p className="soft">{t.cert}</p>
                    <p className="soft">{t.years.replace("yrs", "years’")}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="testimonials" ref={reviewsRef} className="section on-sand">
          <div className="wrap">
            <h2>What members say</h2>
            <div className="reviews">
              {featured.map((t, i) => <Review key={t.name} review={t} lead={i === 0} />)}
            </div>
            <div className="reviews-actions">
              <button type="button" className="btn btn-plain" aria-expanded={allReviews} aria-controls="all-reviews" onClick={() => setAllReviews(!allReviews)}>
                {allReviews ? "Show fewer reviews" : `Read ${moreReviews.length} more reviews`}
              </button>
              <a href={GOOGLE_REVIEWS_URL} target="_blank" rel="noopener noreferrer" className="link">See us on Google</a>
            </div>
            <div id="all-reviews" className="reviews-all" hidden={!allReviews}>
              {moreReviews.map((t, i) => <Review key={`${t.name}-${i}`} review={t} />)}
            </div>
            <h3 className="videos-title">Four members, in their own words</h3>
            <MemberVideos />
          </div>
        </section>

        <section id="pricing" className="section">
          <div className="wrap">
            <h2>Prices</h2>
            <p className="lede">Start with one trial. If you like it, pick a plan by how often you want to come.</p>
            <table className="prices">
              <thead>
                <tr><th scope="col">Plan</th><th scope="col">Price</th><th scope="col">Per session</th><th scope="col">Valid for</th><th><span className="sr-only">Choose</span></th></tr>
              </thead>
              <tbody>
                <tr className="prices-trial">
                  <th scope="row">Trial session<small>60 minutes, paid at the studio</small></th>
                  <td className="price">₹1,000</td>
                  <td className="per">1 session</td>
                  <td className="valid"></td>
                  <td><a href="#trial" className="btn btn-small">Book a trial</a></td>
                </tr>
                {sessionPlans.map((p) => (
                  <tr key={p.name}>
                    <th scope="row">{p.sub}<small>{p.label || p.name}{planNote[p.name] && `. ${planNote[p.name]}`}</small></th>
                    <td className="price">{p.price}</td>
                    <td className="per">{p.perClass.replace(" per session", "")}<span className="per-short"> a session</span></td>
                    <td className="valid">{validity(p) ? <><span className="per-short">Valid for </span>{validity(p)}</> : "Ask us how long"}</td>
                    <td><button type="button" className="btn btn-small btn-plain" onClick={() => choose(p)} aria-label={`Choose ${p.sub}, ${p.label || p.name}`}>Choose</button></td>
                  </tr>
                ))}
                <tr>
                  <th scope="row">Family or friends<small>The studio to yourselves with a trainer, up to 8 people</small></th>
                  <td className="price">{family.price}</td>
                  <td className="per">per person</td>
                  <td className="valid">Weekends only</td>
                  <td><button type="button" className="btn btn-small btn-plain" onClick={() => choose(family)} aria-label={`Choose ${family.name}`}>Choose</button></td>
                </tr>
              </tbody>
            </table>
            <p className="prices-note">Every plan includes all the equipment and a trainer. No hidden fees.</p>
          </div>
        </section>

        <section id="trial" className="section on-sand">
          <div className="wrap trial">
            <div>
              <h2>Book a trial session</h2>
              <p className="lede">Come for one class and see if it suits you. You don’t have to join afterwards.</p>
              <ul className="trial-facts">
                <li>60 minutes with a senior trainer</li>
                <li>No more than {TRIAL_CAPACITY} people in each trial slot</li>
                <li>Wear something comfortable. We can lend you grip socks</li>
                <li>A free welcome kit is included</li>
                <li>Pay ₹1,000 at the studio, not online</li>
              </ul>
            </div>
            <div className="trial-panel">
              <TrialForm chosen={chosenPlan} onPayOnline={setCheckoutPlan} />
            </div>
          </div>
        </section>

        <QuizSection />

        <section id="faq" className="section" style={{ paddingTop: 0 }}>
          <div className="wrap split">
            <h2>Common questions</h2>
            <div className="faq">
              {faqs.map((f) => (
                <details key={f.q}>
                  <summary><h3>{f.q}</h3><Plus size={22} aria-hidden="true" /></summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="section" style={{ paddingTop: 0 }}>
          <div className="wrap find">
            <div>
              <h2>Find us in NIBM</h2>
              <dl>
                <div>
                  <dt>Address</dt>
                  <dd>{formatAddress()}</dd>
                  <dd><a href={DIRECTIONS_URL} data-track="directions_click" data-location="find_us" target="_blank" rel="noopener noreferrer" className="link">Get directions</a></dd>
                </div>
                <div>
                  <dt>Open Monday to Saturday</dt>
                  <dd>8:00 AM to 1:00 PM</dd>
                  <dd>5:00 PM to 8:00 PM</dd>
                </div>
                <div>
                  <dt>Questions before you book?</dt>
                  <dd>Call <a href={`tel:${PHONE_E164}`} data-location="find_us" className="link">{PHONE_DISPLAY}</a> or <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" data-location="find_us" className="link">message us on WhatsApp</a></dd>
                </div>
              </dl>
            </div>
            <div className="find-map">
              <iframe src="https://maps.google.com/maps?q=Vigour+Pilates+Studio+Pune+Maharashtra&output=embed&z=15"
                allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade" title="Map to Vigour Pilates Studio" />
            </div>
          </div>
        </section>
      </main>

      <SiteFooter home />

      <ContactBar home chatOpen={chatOpen} onChat={toggleChat} />
      {chatLoaded && <Suspense fallback={null}><ChatBot isOpen={chatOpen} onClose={() => setChatOpen(false)} /></Suspense>}
      <QuizNudge />
      {checkoutPlan && (
        <Suspense fallback={null}>
          <CheckoutModal plan={checkoutPlan} onClose={() => setCheckoutPlan(null)} />
        </Suspense>
      )}
    </div>
  );
}
