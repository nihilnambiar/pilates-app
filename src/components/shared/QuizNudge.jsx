import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import Kite, { KITE as K } from "../site/Kite";
import { claimPopupSlot, releasePopupSlot } from "./popupGate";

const ACTIVE_MS   = 10000;                    // 10s of genuinely active (tab-visible) time
const SNOOZE_MS   = 1000 * 60 * 60 * 24 * 7;  // don't re-nag for a week after a dismissal
// Versioned so a redesign of the nudge (copy, layout, whatever) resets
// everyone's snooze automatically — bump this instead of asking anyone
// to clear localStorage by hand.
const NUDGE_VERSION = 3;
const SNOOZE_KEY  = `vg_quiz_nudge_seen_v${NUDGE_VERSION}`;
const RESULT_KEY  = "vigour_quiz_result";     // set by PilatesQuiz on completion

export default function QuizNudge() {
  const [visible, setVisible] = useState(false);
  const shownRef = useRef(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(RESULT_KEY)) return; // already took it
      const lastSeen = Number(localStorage.getItem(SNOOZE_KEY) || 0);
      if (Date.now() - lastSeen < SNOOZE_MS) return;
    } catch (_) {}

    let activeMs = 0;
    let last = Date.now();
    let timer;

    // Counts only time the tab is actually visible, so a background tab
    // doesn't silently rack up the 10s and pop the moment someone returns.
    const tick = () => {
      const now = Date.now();
      if (!document.hidden) activeMs += now - last;
      last = now;

      if (activeMs >= ACTIVE_MS) {
        const quizEl = document.getElementById("quiz");
        const rect = quizEl?.getBoundingClientRect();
        const quizInView = rect && rect.top < window.innerHeight && rect.bottom > 0;
        // Also don't stack on top of another popup (e.g. the festive offer)
        // that currently has the floor — keep checking until it's free.
        if (quizInView) return;
        // Never interrupt someone who is booking a trial.
        const trial = document.getElementById("trial")?.getBoundingClientRect();
        const booking = trial && trial.top < window.innerHeight && trial.bottom > 0;
        if (booking || !claimPopupSlot()) {
          timer = setTimeout(tick, 400);
          return;
        }
        shownRef.current = true;
        setVisible(true);
        return;
      }
      timer = setTimeout(tick, 400);
    };
    timer = setTimeout(tick, 400);
    return () => clearTimeout(timer);
  }, []);

  const remember = () => {
    try { localStorage.setItem(SNOOZE_KEY, String(Date.now())); } catch (_) {}
  };

  const dismiss = () => {
    setVisible(false);
    releasePopupSlot();
    remember();
  };

  const takeQuiz = () => {
    setVisible(false);
    releasePopupSlot();
    remember();
    document.getElementById("quiz")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Keyboard users land on the card, and Escape puts it away.
  const cardRef = useRef(null);
  useEffect(() => {
    if (!visible) return;
    const before = document.activeElement;
    cardRef.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") return dismiss();
      if (e.key !== "Tab") return;
      const stops = cardRef.current.querySelectorAll("button");
      const first = stops[0], last = stops[stops.length - 1];
      if (e.shiftKey ? [first, cardRef.current].includes(document.activeElement) : document.activeElement === last) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("keydown", onKey); before?.focus?.({ preventScroll: true }); };
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div className="nudge" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}
          onClick={(e) => { if (e.target === e.currentTarget) dismiss(); }}>
          <motion.div className="nudge-card" ref={cardRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="nudge-title"
            initial={{ y: 60, rotate: -3 }} animate={{ y: 0, rotate: 0 }} exit={{ y: 40 }}
            transition={{ type: "spring", stiffness: 210, damping: 17 }}>
            <Kite className="nudge-kite" colors={[K.marigold, K.blue, K.lime, K.orange, K.marigold]} style={{ "--tilt": "16deg" }} />
            <button type="button" className="nudge-close" onClick={dismiss} aria-label="Close"><X size={20} aria-hidden="true" /></button>
            <h2 id="nudge-title">Let’s find your perfect class</h2>
            <p>Ten quick questions, about two minutes. We’ll match you to the class that fits your body.</p>
            <button type="button" className="btn btn-sun btn-wide" onClick={takeQuiz}>Take the quiz</button>
            <button type="button" className="link" onClick={dismiss}>Maybe later</button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
