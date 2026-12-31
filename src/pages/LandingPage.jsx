import { lazy, memo, Suspense, useEffect, useRef, useState } from "react";
import { motion, useMotionTemplate, useScroll, useTransform } from "framer-motion";
import { Plus } from "lucide-react";
import ChatBot from "../components/shared/ChatBot";
import Goals from "../components/shared/Goals";
import QuizNudge from "../components/shared/QuizNudge";
import InstagramFeed from "../components/site/InstagramFeed";
import WhatsAppButton from "../components/shared/WhatsAppButton";
import Hero from "../components/site/Hero";
import Kite, { KITE as K } from "../components/site/Kite";
import Machines from "../components/site/Machines";
import MemberVideos from "../components/site/MemberVideos";
import Reviews from "../components/site/Reviews";
import SiteFooter from "../components/site/SiteFooter";
import SiteHeader from "../components/site/SiteHeader";
import TrialForm from "../components/site/TrialForm";
import { formatAddress, whatsappLink, DIRECTIONS_URL, PHONE_DISPLAY, PHONE_E164 } from "../config/site";
import { allTestimonials, faqs, instructors, plans } from "../content/home";
import { track } from "../utils/analytics";
import "../styles/site.css";

// Not needed for first paint, so they load as separate chunks.
const CheckoutModal = lazy(() => import("../components/shared/CheckoutModal"));
const PilatesQuiz = lazy(() => import("../components/shared/PilatesQuiz"));

// Memoised so page re-renders can't interrupt the lazy quiz while it hydrates.
// The fallback carries id="quiz" because the menu links to it from the start.
const QuizSection = memo(function QuizSection() {
  return <Suspense fallback={<div id="quiz" className="section quiz quiz-wait" />}><PilatesQuiz /></Suspense>;
});

const PORTRAITS = { "Diya Nambiar": "/site/diya.jpg", "Manisha Kakde": "/site/manisha.jpg", "Rohit Shinde": "/site/rohit.jpg" };

// The line pulls wide like a spring as it crosses the screen.
function Quote() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const first = useMotionTemplate`${useTransform(scrollYProgress, [0.1, 0.55], [50, 125])}%`;
  const second = useMotionTemplate`${useTransform(scrollYProgress, [0.2, 0.65], [50, 125])}%`;
  return (
    <section className="quote" ref={ref}>
      <blockquote>
        <p>Your body can stand almost anything.</p>
        <motion.p aria-hidden="true" style={{ "--pull": first }}><span>Your body</span> <span>can <br />stand</span> <span>almost</span> <span>anything.</span></motion.p>
        <p>It’s your mind you have to convince.</p>
        <motion.p aria-hidden="true" style={{ "--pull": second }}><span>It’s your</span> <span>mind you <br /></span><span>have to</span> <span>convince.</span></motion.p>
      </blockquote>
    </section>
  );
}

function Pricing({ onChoose }) {
  const best = plans.find((p) => p.highlight);
  const group = plans.find((p) => p.isGroup);
  const rest = plans.filter((p) => p !== best && p !== group);
  const choose = (p, className) => (
    <button type="button" className={`btn ${className}`} aria-label={`Choose ${p.name}`} onClick={() => onChoose(p)}>Choose this</button>
  );
  return (
    <section id="pricing" className="section pricing">
      <div className="wrap">
        <div className="pricing-intro">
          <h2>Invest in your body</h2>
          <p className="lede">Start with a ₹1,000 trial, then move to the 3-session Experience pack or a membership when you’re ready.</p>
        </div>
        <div className="pricing-grid">
          <article className="plan-best">
            <p className="tag">{best.badge}</p>
            <h3>{best.name}</h3>
            <p className="plan-big">{best.price}</p>
            <p className="plan-sub"><strong>{best.sub}</strong>, {best.perClass}</p>
            <ul>{best.features.map((f) => <li key={f}>{f}</li>)}</ul>
            <p>{best.social}</p>
            {choose(best, "btn-sun btn-wide")}
          </article>
          <div className="plan-list">
            {rest.map((p) => (
              <article key={p.name} className="plan">
                <div>
                  <h3>{p.name}{p.badge && <span className="tag">{p.badge}</span>}</h3>
                  <p className="plan-sub"><strong>{p.sub}</strong>, {p.perClass}</p>
                  <p>{p.features.join(", ")}</p>
                </div>
                <p className="plan-price">{p.price}</p>
                {choose(p, "btn-ink")}
              </article>
            ))}
          </div>
          <article className="plan-group">
            <div>
              <h3>{group.name}<span className="tag">{group.badge}</span></h3>
              <p>{group.features.join(", ")}</p>
            </div>
            <p className="plan-price">{group.price}<small>{group.sub}</small></p>
            {choose(group, "btn-ink")}
          </article>
        </div>
        <p className="pricing-note">All plans include access to all Pilates apparatus. No hidden fees. Validity is shown on each plan.</p>
      </div>
    </section>
  );
}

export default function LandingPage() {
  const [atTop, setAtTop] = useState(true);
  const [liveReviews, setLiveReviews] = useState(null);
  const [checkoutPlan, setCheckoutPlan] = useState(null);
  const [chosenPlan, setChosenPlan] = useState(null);
  const [picked, setPicked] = useState(null);
  const reviewsRef = useRef(null);

  // The chat and WhatsApp buttons wait until the hero's booking strip is gone.
  useEffect(() => {
    const onScroll = () => setAtTop(window.scrollY < window.innerHeight * 0.6);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Live testimonials (published only), fetched as the visitor nears the reviews.
  // The built-in reviews show until then, or if the request fails.
  useEffect(() => {
    let stop = () => {};
    let gone = false;
    const observer = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const { watchPublishedTestimonials } = await import("../services/firestore");
      if (gone) return;
      stop = watchPublishedTestimonials((docs) => setLiveReviews(docs.length ? docs.map((d) => ({
        name: d.userName || "Member",
        role: d.className || "Vigour Member",
        stars: d.rating || 5,
        text: d.reviewText || "",
      })) : null), () => setLiveReviews(null));
    }, { rootMargin: "800px" });
    observer.observe(reviewsRef.current);
    return () => { gone = true; observer.disconnect(); stop(); };
  }, []);

  // Arriving on /#trial from another page or an email: the quiz loads late and
  // moves things, so scroll again once the layout has settled.
  useEffect(() => {
    if (!window.location.hash) return;
    const t = setTimeout(() => document.getElementById(window.location.hash.slice(1))?.scrollIntoView(), 600);
    return () => clearTimeout(t);
  }, []);

  const toTrial = () => document.getElementById("trial")?.scrollIntoView({ behavior: "smooth" });
  const choosePlan = (p) => {
    track("pricing_plan_click", { plan_name: p.name });
    setChosenPlan({ name: p.name });
    toTrial();
  };
  const pickSlot = (slot) => { setPicked(slot); toTrial(); };

  return (
    <div className="vp" data-top={atTop}>
      <SiteHeader home />
      <main>
        <Hero onPick={pickSlot} />
        <Goals />
        <Quote />
        <Machines />

        <section id="trainers" className="section trainers">
          <div className="wrap">
            <div className="trainers-intro">
              <h2>Meet the trainers</h2>
              <p className="lede">Internationally certified, and recommended by physio clinics in Pune.</p>
            </div>
            <ul>
              {instructors.map((t) => (
                <li key={t.name}>
                  <img src={PORTRAITS[t.name] || t.photo} alt={t.name} loading="lazy" />
                  <h3>{t.name}</h3>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="testimonials" ref={reviewsRef} className="section stories">
          <div className="wrap">
            <h2>Hear it from our members</h2>
            <MemberVideos />
          </div>
          <Reviews items={liveReviews || allTestimonials} />
        </section>

        <Pricing onChoose={choosePlan} />
        <QuizSection />

        <section id="faq" className="section faq">
          <div className="wrap split">
            <h2>Good questions</h2>
            <div>
              {faqs.map((f, i) => (
                <details key={f.q} open={i === 0}>
                  <summary><h3>{f.q}</h3><Plus size={26} aria-hidden="true" /></summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section id="trial" className="section trial">
          <div className="wrap split">
            <div className="trial-copy">
              <Kite className="trial-kite" colors={[K.lime, K.marigold, K.magenta, K.paper, K.orange]} style={{ "--tilt": "-14deg" }} />
              <h2>Book your trial</h2>
              <p className="lede">One session. ₹1,000. Zero commitment.</p>
              <ul>
                <li>60 minutes in a small group</li>
                <li>Recommended by physiotherapists</li>
              </ul>
            </div>
            <div className="sheet"><TrialForm chosen={chosenPlan} picked={picked} onPayOnline={setCheckoutPlan} /></div>
          </div>
        </section>

        <section className="section place">
          <div className="wrap">
            <h2>We’re in NIBM, Pune</h2>
            <div className="place-grid">
              <iframe src="https://maps.google.com/maps?q=Vigour+Pilates+Studio+Pune+Maharashtra&output=embed&z=15"
                allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade" title="Map showing Vigour Pilates Studio" />
              <div className="place-info">
                <div>
                  <h3>Address</h3>
                  <p>{formatAddress()}</p>
                  <a href={DIRECTIONS_URL} data-track="directions_click" data-location="find_us" target="_blank" rel="noopener noreferrer" className="btn btn-ink">Get directions</a>
                </div>
                <div>
                  <h3>Hours</h3>
                  <dl>
                    <dt>Mon to Sat</dt><dd>8:00 AM to 1:00 PM<br />5:00 PM to 8:00 PM</dd>
                    <dt>Sunday</dt><dd>Closed</dd>
                  </dl>
                </div>
                <div>
                  <h3>Questions?</h3>
                  <p>Reach us on WhatsApp or give us a call before your trial.</p>
                  <p className="place-links">
                    <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" data-location="find_us">WhatsApp us</a>
                    <a href={`tel:${PHONE_E164}`} data-location="find_us">{PHONE_DISPLAY}</a>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <InstagramFeed />
      </main>
      <SiteFooter home />

      <ChatBot />
      <WhatsAppButton />
      <QuizNudge />
      {checkoutPlan && (
        <Suspense fallback={null}>
          <CheckoutModal plan={checkoutPlan} onClose={() => setCheckoutPlan(null)} />
        </Suspense>
      )}
    </div>
  );
}
