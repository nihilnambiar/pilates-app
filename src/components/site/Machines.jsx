import { useRef, useState } from "react";
import { motion, useMotionTemplate, useMotionValueEvent, useScroll, useSpring, useTransform } from "framer-motion";
import LazyVideo from "../shared/LazyVideo";
import Kite, { KITE as K } from "./Kite";

const MACHINES = [
  { name: "Reformer", text: "A sliding carriage on springs. The springs can hold you up or push back, so it suits a first-timer and someone who already trains.", video: "/site/reformer.mp4", src: "/site/reformer-poster.jpg", alt: "Two members side-lying on reformers, top legs lifted" },
  { name: "Cadillac", text: "A raised bed under a frame of bars, straps and springs. Full-body conditioning, for all levels.", src: "/site/cadillac.jpg", alt: "A member held horizontal in the air by the Cadillac straps" },
  { name: "Chair", text: "A small box with a spring pedal, and the one that asks the most of you. Come here to push your limits.", src: "/site/chair.jpg", ratio: 900 / 946, alt: "A member standing with one foot on the Pilates chair" },
  { name: "Barrel ladder", text: "A curved barrel facing a ladder. It opens up the spine, hips and shoulders, and builds control on the way.", src: "/site/barrel.jpg", alt: "A member arched over the ladder barrel with one leg to the ceiling" },
];

// One kite, four quarter turns: each turn brings round the next machine.
export default function Machines() {
  const ref = useRef(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (p) => setActive(Math.min(3, Math.floor(p * 4))));
  // Hold on each machine, then turn quickly between them.
  const turn = useTransform(scrollYProgress, [0, 0.2, 0.3, 0.45, 0.55, 0.7, 0.8, 1], [-9, -9, 81, 81, 171, 171, 261, 261]);
  const smooth = useSpring(turn, { stiffness: 90, damping: 17 });
  const tilt = useMotionTemplate`${smooth}deg`;

  return (
    <section className="machines" ref={ref} data-active={active} aria-labelledby="machines-title">
      <div className="machines-pin">
        <h2 id="machines-title">Four machines, one studio</h2>
        <div className="machines-copy">
          {MACHINES.map((m, i) => (
            <div key={m.name} data-on={i === active}>
              <h3>{m.name}</h3>
              <p>{m.text}</p>
            </div>
          ))}
        </div>
        <motion.div className="machines-kite" style={{ "--tilt": tilt }}>
          <Kite colors={[K.blue, K.magenta, K.paper, K.ink, K.blue]}>
            {MACHINES.map((m, i) => (
              <div key={m.name} className="machines-shot" data-on={i === active} style={{ "--ar": m.ratio }}>
                {m.video
                  ? <LazyVideo src={m.video} poster={m.src} label={m.alt} />
                  : <img src={m.src} alt={m.alt} loading="lazy" />}
              </div>
            ))}
          </Kite>
        </motion.div>
      </div>
    </section>
  );
}
