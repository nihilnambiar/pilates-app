import { useState, useEffect, useRef } from "react";
import { QUESTIONS, CLASSES, getResult } from "../../content/quiz";
import { whatsappLink } from "../../config/site";
import { track } from "../../utils/analytics";
import { normalizeIndianMobile, PHONE_ERROR } from "../../utils/phone";

// Loaded only when needed: it isn't used until the quiz is finished.
const saveQuizResult = (data) => import("../../services/firestore").then((m) => m.saveQuizResult(data));

const PROGRESS_KEY = "vigour_quiz_progress_v2";

// Stored as soon as the visitor submits their number, before the result loads,
// so someone who leaves at that point is still a lead.
const saveLead = (contact, result, answers) =>
  saveQuizResult({
    ...contact,
    topClass: result.topClass,
    secondClass: result.second,
    analysis: [...result.reasons, result.care].filter(Boolean).join(" "),
    answers: QUESTIONS.map((q) => ({ question: q.q, answer: q.options.find((o) => o.id === answers[q.id]).label })),
  });

// Alerts the studio, and emails the report when there is an email address.
async function sendResult({ name, email, phone }, answers) {
  const res = await fetch("/api/send-quiz-result", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, phone, answers }),
  });
  if (!res.ok) throw new Error("Result send failed");
}

// ── Contact step (between the last question and the result) ──
function ContactStep({ onSubmit, onSkip }) {
  const [form, setForm] = useState({ name: "", phone: "", email: "" });
  const [error, setError] = useState("");

  const submit = (e) => {
    e.preventDefault();
    const phone = normalizeIndianMobile(form.phone);
    if (!form.name.trim()) return setError("Please enter your name.");
    if (!phone) return setError(PHONE_ERROR);
    onSubmit({ name: form.name.trim(), phone, email: form.email.trim() });
  };

  return (
    <form onSubmit={submit} className="form">
      <h3 className="full">Your result is ready. Where should we reach you?</h3>
      {[
        { key: "name",  label: "Name",                     type: "text",  auto: "name",  required: true },
        { key: "phone", label: "Mobile number (WhatsApp)", type: "tel",   auto: "tel",   ph: "+91 98765 43210", required: true },
        { key: "email", label: "Email (optional, to get your result)", type: "email", auto: "email", full: true },
      ].map(f => (
        <div key={f.key} className={f.full ? "full" : undefined}>
          <label htmlFor={`quiz-${f.key}`} className="field-label">{f.label}</label>
          <input id={`quiz-${f.key}`} name={f.auto} type={f.type} autoComplete={f.auto} placeholder={f.ph} required={f.required}
            value={form[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} className="field" />
        </div>
      ))}
      <div className="full">
        {error && <p role="alert" className="error mb-3">{error}</p>}
        <button type="submit" className="btn">Show my result</button>
        <p className="hint">
          The studio may call or WhatsApp you about your result.{" "}
          <button type="button" onClick={onSkip} className="link">Skip and see my result</button>
        </p>
      </div>
    </form>
  );
}

// ── One question ──────────────────────────────────────────────
function Question({ q, index, selected, onSelect }) {
  return (
    <div>
      <p className="soft">Question {index + 1} of {QUESTIONS.length}</p>
      <h3>{q.q}</h3>
      {q.hint && <p className="quiz-hint">{q.hint}</p>}
      <div className="quiz-options">
        {q.options.map((o) => (
          <button key={o.id} type="button" aria-pressed={selected === o.id} onClick={() => onSelect(o.id)}>{o.label}</button>
        ))}
      </div>
    </div>
  );
}

// ── Results view ─────────────────────────────────────────────
function ResultsView({ result, answers, contact, emailed, emailFailed }) {
  const [name, setName]           = useState(contact?.name || "");
  const [email, setEmail]         = useState(contact?.email || "");
  const [sending, setSending]     = useState(false);
  const [sent, setSent]           = useState(emailed);
  const [emailError, setEmailError] = useState(emailFailed ? "We couldn’t send your email just now. Please try again." : "");
  const isTalk = result.topClass === "talk";

  // Screen readers announce the result as soon as it appears
  const headingRef = useRef(null);
  useEffect(() => {
    const el = headingRef.current;
    el.focus({ preventScroll: true });
    const { top } = el.getBoundingClientRect();
    if (top < 100 || top > window.innerHeight * 0.7) el.scrollIntoView({ block: "start" });
  }, []);

  const handleSend = async () => {
    if (!name.trim() || !email.trim()) { setEmailError("Please enter your name and email."); return; }
    if (!/\S+@\S+\.\S+/.test(email)) { setEmailError("Please enter a valid email address."); return; }
    setSending(true);
    setEmailError("");
    try {
      const details = { name: name.trim(), email: email.trim(), phone: contact?.phone || "" };
      // Already stored if they gave this address before the result
      if (contact?.email !== details.email) saveLead(details, result, answers).catch(e => console.warn("Firestore save failed", e));
      await sendResult(details, answers);
      setSent(true);
    } catch {
      setEmailError("We couldn’t send your email. Please try again, or take a screenshot of your result.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="quiz-result">
      <div>
        {!isTalk && <p className="soft">We suggest you start with</p>}
        <h3 tabIndex={-1} ref={headingRef}>{result.title}</h3>
      </div>
      <div className="quiz-why">
        {result.reasons.map((r) => <p key={r}>{r}</p>)}
        {result.care && <p className="quiz-care"><strong>Before you book.</strong> {result.care}</p>}
        {result.second && <p><strong>Also worth trying: {CLASSES[result.second].name}.</strong> It {CLASSES[result.second].why}.</p>}
      </div>
      <div className="quiz-act">
        {(isTalk || result.gentle) && (
          <a href={whatsappLink("Hi, I took the class quiz and I’d like some advice before I book.")} target="_blank" rel="noopener noreferrer"
            data-location="quiz" className={isTalk ? "btn" : "btn btn-plain"}>Message us on WhatsApp</a>
        )}
        {!isTalk && <a href="#trial" className="btn">Book a trial, ₹1,000</a>}
      </div>
      <div>
        {sent ? (
          <p role="status"><strong>Results sent to {email}.</strong> Check your inbox.</p>
        ) : (
          <form className="form" noValidate onSubmit={(e) => { e.preventDefault(); handleSend(); }}>
            <h4 className="full field-label">Get this result by email</h4>
            <input value={name} onChange={e => setName(e.target.value)} placeholder="Your name" aria-label="Your name" autoComplete="name" className="field" />
            <input value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" aria-label="Email" type="email" autoComplete="email" className="field" />
            <div className="full">
              <button type="submit" disabled={sending} className="btn btn-plain">{sending ? "Sending…" : "Email my result"}</button>
              {emailError && <p role="alert" className="hint error">{emailError}</p>}
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

// Six answers, six pieces: four paper panels, then the bow, then the tail.
const PIECES = [["M0-450 450 0 0 0Z", "#ffb300"], ["M450 0 0 450 0 0Z", "#b5d334"], ["M0 450-450 0 0 0Z", "#0b57d0"], ["M-450 0 0-450 0 0Z", "#f0146e"]];
function QuizKite({ pieces }) {
  return (
    <svg className="quiz-kite" viewBox="-470 -470 940 1060" aria-hidden="true">
      <path d="M0-450 450 0 0 450-450 0Z" fill="none" stroke="#fff" strokeWidth="5" strokeDasharray="16 14" />
      {PIECES.map(([d, fill], i) => <path key={d} d={d} fill={fill} data-on={i < pieces} />)}
      <g data-on={pieces > 4} fill="none" stroke="#081a4a" strokeWidth="12"><path d="M0-450V450" /><path d="M-450 0Q0-330 450 0" /></g>
      <path d="M0 450-75 565H75Z" fill="#ffb300" data-on={pieces > 5} />
    </svg>
  );
}

// ── Main export ───────────────────────────────────────────────
export default function PilatesQuiz() {
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});          // question id → option id
  const [phase,   setPhase]   = useState("quiz");      // "quiz" | "contact" | "analyzing" | "results"
  const [contact, setContact] = useState(null);
  const [emailed, setEmailed] = useState("");          // "" | "sent" | "failed"
  const question = QUESTIONS[current];
  const result   = phase === "results" ? getResult(answers) : null;

  // Pick up where a returning visitor left off
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(PROGRESS_KEY));
      const known = QUESTIONS.filter((q) => q.options.some((o) => o.id === saved?.answers?.[q.id]));
      setAnswers(Object.fromEntries(known.map((q) => [q.id, saved.answers[q.id]])));
      const next = QUESTIONS.findIndex((q) => !known.includes(q));
      setCurrent(next === -1 ? QUESTIONS.length - 1 : next);
    } catch (_) {}
  }, []);

  const selectAnswer = (id) => {
    const next = { ...answers, [question.id]: id };
    if (!Object.keys(answers).length) track("quiz_start");
    setAnswers(next);
    try { localStorage.setItem(PROGRESS_KEY, JSON.stringify({ answers: next })); } catch (_) {}
  };

  const goNext = () => {
    if (current < QUESTIONS.length - 1) setCurrent(c => c + 1);
    else setPhase("contact");
  };

  const showResult = async (details) => {
    track("quiz_complete", { contact_given: Boolean(details) });
    const found = getResult(answers);
    setContact(details);
    setPhase("analyzing");
    try {
      localStorage.removeItem(PROGRESS_KEY);
      // For the chat assistant. It gets the outcome only, not the health answers.
      localStorage.setItem("vigour_quiz_result", JSON.stringify({
        v: 2, topClass: found.topClass, second: found.second, gentle: found.gentle, completedAt: new Date().toISOString(),
      }));
    } catch (_) {}
    if (details) {
      saveLead(details, found, answers).catch(e => console.warn("Lead save failed", e));
      try {
        await sendResult(details, answers);
        setEmailed(details.email ? "sent" : "");
      } catch (e) {
        console.warn("Result send failed", e);
        setEmailed(details.email ? "failed" : "");
      }
    }
    setPhase("results");
  };

  const goBack = () => {
    if (current > 0) setCurrent(c => c - 1);
  };

  const restart = () => {
    setCurrent(0);
    setAnswers({});
    setPhase("quiz");
    setContact(null);
    setEmailed("");
  };

  return (
    <section id="quiz" className="section quiz">
      <div className="wrap split">
        <div>
          <h2>Find your perfect class</h2>
          <p className="lede">Six questions, about a minute. Each answer adds a piece to your kite. You’ll get a suggestion on screen, and by email if you want it.</p>
          <QuizKite pieces={phase === "quiz" ? Object.keys(answers).length : QUESTIONS.length} />
        </div>

        <div className="quiz-box">
          {phase === "quiz" && (
            <>
              <Question q={question} index={current} selected={answers[question.id]} onSelect={selectAnswer} />
              <div className="quiz-nav">
                <button type="button" onClick={goBack} disabled={current === 0} className="btn btn-plain">Back</button>
                <button type="button" onClick={goNext} disabled={!answers[question.id]} className="btn">
                  {current === QUESTIONS.length - 1 ? "See my result" : "Next"}
                </button>
              </div>
            </>
          )}

          {phase === "contact" && <ContactStep onSubmit={showResult} onSkip={() => showResult(null)} />}
          {phase === "analyzing" && <p role="status">Working out your result…</p>}
          {phase === "results" && (
            <>
              <ResultsView result={result} answers={answers} contact={contact} emailed={emailed === "sent"} emailFailed={emailed === "failed"} />
              <button type="button" onClick={restart} className="link mt-6">Take the quiz again</button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
