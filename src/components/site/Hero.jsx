import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useMotionTemplate, useReducedMotion, useTransform } from "framer-motion";
import { Star } from "lucide-react";
import { RATING } from "../../config/site";
import LazyVideo from "../shared/LazyVideo";
import Kite, { KITE as K } from "./Kite";
import TrialStrip from "./TrialStrip";

// The kite is on a spring: pull it and it resists, the string follows, and the
// headline stretches with the tension.
export default function Hero({ onPick }) {
  const stage = useRef(null);
  const calm = useReducedMotion();
  const [pullable, setPullable] = useState(false);
  const [unit, setUnit] = useState(1); // kite drawing units per pixel
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  useEffect(() => {
    // Touch screens keep normal scrolling over the kite.
    setPullable(window.matchMedia("(hover: hover) and (pointer: fine)").matches && !calm);
    const measure = () => setUnit(900 / stage.current.offsetWidth);
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [calm]);

  const width = useTransform([x, y], ([dx, dy]) => Math.min(150, 112 + Math.hypot(dx, dy) * 0.22));
  const stretch = useMotionTemplate`${width}%`;
  const string = useTransform([x, y], ([dx, dy]) => {
    const tx = -86 + dx * unit, ty = 446 + dy * unit;
    return `M${tx} ${ty}C${tx - 60} ${ty + 170} ${-420 + dx * unit * 0.3} ${330 + dy * unit * 0.5} -760 640`;
  });

  return (
    <section className="hero" id="top">
      <motion.h1 style={{ "--pull": stretch }}>
        <span>Move</span> <span>with</span> <span>intention.</span>
      </motion.h1>

      <div className="hero-stage" ref={stage}>
        <svg className="hero-string" viewBox="-450 -450 900 900" aria-hidden="true">
          <motion.path d={string} fill="none" stroke="#fff" strokeWidth="3" />
        </svg>
        <motion.div className="hero-pull" style={{ x, y }} data-pullable={pullable}
          drag={pullable} dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }} dragElastic={0.4}
          dragTransition={{ bounceStiffness: 170, bounceDamping: 7 }}>
          <div className="hero-sway">
            <Kite colors={[K.marigold, K.magenta, K.lime, K.orange, K.magenta]} style={{ "--tilt": "11deg" }}>
              <LazyVideo priority src="/site/cadillac.mp4" poster="/site/cadillac-poster.jpg" label="A member moving through a hanging flow on the Cadillac at the studio" />
            </Kite>
          </div>
        </motion.div>
      </div>
      <Kite className="hero-far hero-far-a" colors={[K.lime, K.paper, K.lime, K.lime, K.marigold]} style={{ "--tilt": "-18deg" }} />
      <Kite className="hero-far hero-far-b" colors={[K.magenta, K.marigold, K.marigold, K.magenta, K.paper]} style={{ "--tilt": "22deg" }} />

      <div className="hero-copy">
        <p>A boutique Pilates studio in Pune. Small-group reformer, Cadillac and barre classes in NIBM.</p>
        <p className="hero-proof"><Star size={18} fill="currentColor" aria-hidden="true" />{RATING}/5 on Google, from a studio of 200+ members</p>
      </div>
      <TrialStrip onPick={onPick} />
    </section>
  );
}
