import { useState, useEffect, useRef } from "react";
import { X } from "lucide-react";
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

  if (!visible) return null;
  return (
    <aside className="nudge" aria-label="Class quiz">
      <button type="button" className="icon-btn" onClick={dismiss} aria-label="Dismiss"><X size={18} aria-hidden="true" /></button>
      <h2>Not sure which class suits you?</h2>
      <p>Answer ten quick questions and we’ll suggest one.</p>
      <button type="button" className="btn btn-small" onClick={takeQuiz}>Take the quiz</button>
    </aside>
  );
}
