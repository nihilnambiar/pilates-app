import { useEffect, useRef, useState } from "react";
import { Instagram } from "lucide-react";
import { INSTAGRAM_URL } from "../../config/site";
import Vigo from "../shared/Vigo";
import Kite, { KITE as K } from "./Kite";

const HANDLE = `@${new URL(INSTAGRAM_URL).pathname.split("/")[1]}`;

// All 4:5, so nothing is cropped.
const STUDIO = [
  ["/site/reformer-poster.jpg", "Two members side-lying on reformers, top legs lifted"],
  ["/site/barrel.jpg", "A member arched over the ladder barrel with one leg to the ceiling"],
  ["/site/cadillac.jpg", "A member held horizontal in the air by the Cadillac straps"],
];

// Instagram's own profile preview, so new posts appear here by themselves. It
// loads as the visitor gets close, and replaces our photos only once Instagram
// says it has drawn something. If it is blocked or down, our photos stay.
export default function InstagramFeed() {
  const cardRef = useRef(null);
  const frameRef = useRef(null);
  const [near, setNear] = useState(false);
  const [height, setHeight] = useState(0);
  const [mood, setMood] = useState("idle");

  useEffect(() => {
    const load = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setNear(true); load.disconnect(); }
    }, { rootMargin: "800px" });
    let timer;
    const greet = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      greet.disconnect();
      setMood("wave");
      timer = setTimeout(() => setMood("idle"), 2200);
    }, { threshold: 0.4 });
    load.observe(cardRef.current);
    greet.observe(cardRef.current);
    return () => { load.disconnect(); greet.disconnect(); clearTimeout(timer); };
  }, []);

  useEffect(() => {
    const onMessage = (e) => {
      if (e.origin !== "https://www.instagram.com" || e.source !== frameRef.current?.contentWindow) return;
      try {
        const { type, details } = typeof e.data === "string" ? JSON.parse(e.data) : e.data;
        // Under 300px it is an error or a log-in notice, not the grid of posts
        if (type === "MEASURE" && details.height > 300) setHeight(Math.ceil(details.height));
      } catch (_) {}
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  const link = { href: INSTAGRAM_URL, target: "_blank", rel: "noopener noreferrer", "data-location": "instagram" };

  return (
    <section id="instagram" className="section insta" aria-labelledby="insta-title">
      <div className="wrap split">
        <div className="insta-copy">
          <h2 id="insta-title">Discover more about us</h2>
          <p className="lede">Studio sessions, member stories and Pilates tips. See what we’ve been up to on Instagram.</p>
          <a {...link} className="btn btn-ink"
            onPointerEnter={(e) => e.pointerType === "mouse" && setMood("happy")} onPointerLeave={() => setMood("idle")}>
            <Instagram size={22} aria-hidden="true" /> Follow us on Instagram
          </a>
          <p className="insta-handle">{HANDLE}</p>
        </div>
        <div className="insta-show">
          <Kite className="insta-kite" colors={[K.magenta, K.marigold, K.blue, K.orange, K.magenta]} style={{ "--tilt": "9deg" }} />
          <Vigo mood={mood} className="insta-vigo" />
          <div className="insta-card" ref={cardRef} data-live={height > 0} style={height ? { height } : undefined}>
            <a {...link} className="insta-ours" inert={height ? "" : undefined} aria-hidden={height > 0}>
              <span className="insta-who">
                <img src="/logo-small.png" alt="" loading="lazy" />
                <span><strong>Vigour Pilates Studio</strong>{HANDLE}</span>
              </span>
              <span className="insta-shots">
                {STUDIO.map(([src, alt]) => <img key={src} src={src} alt={alt} loading="lazy" />)}
              </span>
              <span className="insta-more">See our latest posts</span>
            </a>
            {near && (
              <iframe ref={frameRef} src={`${INSTAGRAM_URL}embed/`} title="Latest posts from Vigour Pilates on Instagram"
                scrolling="no" tabIndex={height ? 0 : -1} />
            )}
            {/* Instagram leaves an empty strip under the posts */}
            {height > 0 && <a {...link} className="insta-all">See all our posts</a>}
          </div>
        </div>
      </div>
    </section>
  );
}
