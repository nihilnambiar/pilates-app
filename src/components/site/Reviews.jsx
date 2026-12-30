import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Pause, Play, Star } from "lucide-react";
import { GOOGLE_REVIEWS_URL, RATING } from "../../config/site";

const SPEED = 45; // pixels per second

function Review({ t }) {
  return (
    <figure data-long={t.text.length > 210}>
      <blockquote>{t.text}</blockquote>
      <figcaption>
        <strong>{t.name}</strong>
        <span>{t.role.replace(" · ", ", ")}</span>
        <span className="reviews-stars" role="img" aria-label={`${t.stars} out of 5 stars`}>
          {Array.from({ length: t.stars }, (_, s) => <Star key={s} size={15} fill="currentColor" aria-hidden="true" />)}
        </span>
      </figcaption>
    </figure>
  );
}

// The rail drifts on its own and loops. It is still a normal scroller, so it can
// be swiped, and it holds still while someone is pointing at, touching or tabbing to it.
export default function Reviews({ items }) {
  const rail = useRef(null);
  const holdUntil = useRef(0);
  const [playing, setPlaying] = useState(false); // starts after mount, unless reduced motion is on

  useEffect(() => { setPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches); }, []);

  // Distance from the first card to its copy: one full loop.
  const loop = () => {
    const li = rail.current.children;
    return li[items.length].offsetLeft - li[0].offsetLeft;
  };

  useEffect(() => {
    if (!playing) return;
    const el = rail.current;
    let frame, last, pos = el.scrollLeft, over = false, touching = false, onScreen = false;
    const tick = (now) => {
      const step = Math.min(now - (last ?? now), 50) * SPEED / 1000;
      last = now;
      const held = over || touching || !onScreen || now < holdUntil.current || el.contains(document.activeElement);
      if (held) pos = el.scrollLeft;
      else {
        if (Math.abs(el.scrollLeft - pos) > 2) pos = el.scrollLeft; // someone scrolled it
        pos += step;
        if (pos >= loop()) pos -= loop();
        el.scrollLeft = pos;
      }
      frame = requestAnimationFrame(tick);
    };
    const enter = (e) => { if (e.pointerType === "mouse") over = true; };
    const leave = () => { over = false; };
    const down = () => { touching = true; };
    const up = () => { touching = false; holdUntil.current = performance.now() + 2500; };
    const seen = new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; });
    seen.observe(el);
    const on = { pointerenter: enter, pointerleave: leave, touchstart: down, touchend: up, touchcancel: up };
    Object.entries(on).forEach(([k, f]) => el.addEventListener(k, f, { passive: true }));
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      Object.entries(on).forEach(([k, f]) => el.removeEventListener(k, f));
    };
  }, [playing, items]);

  const move = (dir) => {
    const el = rail.current;
    const by = Math.min(el.clientWidth * 0.8, 860);
    holdUntil.current = performance.now() + 2500;
    if (dir < 0 && el.scrollLeft < by) el.scrollLeft += loop();
    else if (dir > 0 && el.scrollLeft >= loop()) el.scrollLeft -= loop();
    el.scrollBy({ left: dir * by, behavior: "smooth" });
  };

  return (
    <div className="reviews">
      <div className="reviews-bar">
        <p><Star size={20} fill="currentColor" aria-hidden="true" /><strong>{RATING}</strong> on <a href={GOOGLE_REVIEWS_URL} target="_blank" rel="noopener noreferrer">Google</a></p>
        <div>
          <button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? "Pause moving reviews" : "Play moving reviews"}>
            {playing ? <Pause size={20} fill="currentColor" aria-hidden="true" /> : <Play size={20} fill="currentColor" aria-hidden="true" />}
          </button>
          <button type="button" onClick={() => move(-1)} aria-label="Earlier reviews"><ArrowLeft size={22} aria-hidden="true" /></button>
          <button type="button" onClick={() => move(1)} aria-label="More reviews"><ArrowRight size={22} aria-hidden="true" /></button>
        </div>
      </div>
      <ul className="reviews-rail" ref={rail} tabIndex={0} aria-label="Member reviews">
        {items.map((t, i) => <li key={`${t.name}-${i}`} data-c={i % 5}><Review t={t} /></li>)}
        {/* A second set, so the loop has no visible join */}
        {items.map((t, i) => <li key={`copy-${t.name}-${i}`} data-c={i % 5} aria-hidden="true"><Review t={t} /></li>)}
      </ul>
    </div>
  );
}
