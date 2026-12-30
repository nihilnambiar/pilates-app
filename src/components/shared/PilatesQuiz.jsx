import { lazy, Suspense, useState, useEffect } from "react";
import { track } from "../../utils/analytics";
import { normalizeIndianMobile, PHONE_ERROR } from "../../utils/phone";

// Loaded only when needed: neither is used until the quiz is finished.
const ResultRadar = lazy(() => import("./ResultRadar"));
const saveQuizResult = (data) => import("../../services/firestore").then((m) => m.saveQuizResult(data));

const PROGRESS_KEY = "vigour_quiz_progress";

const QUESTIONS = [
  {
    id: 1,
    q: "What's bringing you to Pilates?",
    options: [
      { label: "Build core strength & tone", tags: ["chair","reformer"] },
      { label: "Improve flexibility & posture", tags: ["barrel","cadillac"] },
      { label: "Recover from pain or injury", tags: ["restore","cadillac"] },
      { label: "Complement my existing training", tags: ["chair","reformer"] },
    ],
  },
  {
    id: 2,
    q: "How active are you right now?",
    options: [
      { label: "Mostly sedentary, just starting out", tags: ["barrel","restore"] },
      { label: "Light movement — walks, stretching", tags: ["barrel","cadillac"] },
      { label: "Regular gym or fitness classes", tags: ["reformer","chair"] },
      { label: "Training 5+ days a week", tags: ["chair","reformer"] },
    ],
  },
  {
    id: 3,
    q: "Any prior Pilates experience?",
    options: [
      { label: "Completely new — first time!", tags: ["barrel","restore"] },
      { label: "Tried it once or twice", tags: ["barrel","cadillac"] },
      { label: "A few months of practice", tags: ["reformer","cadillac"] },
      { label: "Over a year of regular practice", tags: ["chair","reformer"] },
    ],
  },
  {
    id: 4,
    q: "Any physical conditions or limitations?",
    options: [
      { label: "None — feeling great!", tags: ["chair","reformer","cadillac"] },
      { label: "Chronic back or neck pain", tags: ["restore","barrel"] },
      { label: "Joint issues (knees, hips)", tags: ["restore","barrel"] },
      { label: "Postpartum or returning from injury", tags: ["cadillac","restore"] },
    ],
  },
  {
    id: 5,
    q: "How do you like your workouts to feel?",
    options: [
      { label: "Slow, intentional, almost meditative", tags: ["restore","barrel"] },
      { label: "Balanced — steady but not too easy", tags: ["cadillac","barrel"] },
      { label: "Challenging — I want to sweat", tags: ["chair","reformer"] },
      { label: "Varied — mix of everything!", tags: ["reformer","cadillac"] },
    ],
  },
  {
    id: 6,
    q: "What matters most to you in a class?",
    options: [
      { label: "Mental calm and stress relief", tags: ["restore","barrel"] },
      { label: "Visible physical transformation", tags: ["chair","reformer"] },
      { label: "Learning proper technique", tags: ["barrel","reformer"] },
      { label: "Grace, elegance, and body awareness", tags: ["cadillac","barrel"] },
    ],
  },
  {
    id: 7,
    q: "Pick the statement that resonates most:",
    options: [
      { label: "I want a stronger, flatter core", tags: ["chair","barrel"] },
      { label: "I want to move without pain daily", tags: ["restore","barrel"] },
      { label: "I want to stand taller and look confident", tags: ["cadillac","reformer"] },
      { label: "I want functional athletic strength", tags: ["chair","reformer"] },
    ],
  },
  {
    id: 8,
    q: "Do you have a background in any of these?",
    options: [
      { label: "Yoga or meditation", tags: ["restore","barrel"] },
      { label: "Dance or performing arts", tags: ["cadillac","barrel"] },
      { label: "Weight training or CrossFit", tags: ["chair","reformer"] },
      { label: "None of the above", tags: ["barrel","reformer"] },
    ],
  },
  {
    id: 9,
    q: "When you hit a hard exercise, you:",
    options: [
      { label: "Ease back and honour your limits", tags: ["restore","cadillac"] },
      { label: "Work through it steadily", tags: ["barrel","reformer"] },
      { label: "Push harder — that's the point", tags: ["chair","reformer"] },
      { label: "Modify it and try again next time", tags: ["cadillac","barrel"] },
    ],
  },
  {
    id: 10,
    q: "After a perfect session, you feel:",
    options: [
      { label: "Zen, stretched, and completely calm", tags: ["restore","barrel"] },
      { label: "Strong, sculpted, and accomplished", tags: ["chair","reformer"] },
      { label: "Graceful and long in your limbs", tags: ["cadillac","barrel"] },
      { label: "Like your body genuinely needed that", tags: ["restore","reformer"] },
    ],
  },
];

const CLASS_INFO = {
  reformer: { name: "Reformer",                 desc: "Full-body resistance on Balanced Body reformers." },
  barrel:   { name: "Barrel Ladder",            desc: "Spinal articulation, flexibility & full-body control, for all levels." },
  restore:  { name: "Core & Restore",           desc: "Deep core work combined with therapeutic stretching." },
  chair:    { name: "Chair Pilates",            desc: "High-intensity challenge using the Pilates chair, for people who want to push themselves." },
  cadillac: { name: "Cadillac Machine Pilates", desc: "Full-body conditioning on the Cadillac apparatus, for all levels." },
};

function scoreAnswers(answers) {
  const scores = { reformer: 0, barrel: 0, restore: 0, chair: 0, cadillac: 0 };
  answers.forEach(a => {
    if (!a) return;
    a.tags.forEach(tag => { scores[tag] = (scores[tag] || 0) + 1; });
  });
  return scores;
}

function getTopClass(scores) {
  return Object.entries(scores).sort((a, b) => b[1] - a[1])[0][0];
}

// Each profile line averages the two classes that train it most.
function buildRadarData(scores) {
  const max = Math.max(...Object.values(scores), 1);
  const of = (a, b) => Math.round(((scores[a] + scores[b]) / (2 * max)) * 100);
  return [
    { subject: "Strength",    value: of("chair", "reformer") },
    { subject: "Flexibility", value: of("barrel", "cadillac") },
    { subject: "Recovery",    value: of("restore", "barrel") },
    { subject: "Endurance",   value: of("chair", "cadillac") },
    { subject: "Control",     value: of("reformer", "cadillac") },
  ];
}

// Stored as soon as the visitor submits their number, before the result loads,
// so someone who leaves at that point is still a lead.
const saveLead = (contact, topClass, answers) =>
  saveQuizResult({
    ...contact, topClass,
    answers: answers.map((a, i) => ({ question: QUESTIONS[i].q, answer: a?.label || "" })),
  });

// Alerts the studio, and emails the report when there is an email address.
async function sendResult({ name, email, phone }, topClass, analysis, radarData) {
  const res = await fetch("/api/send-quiz-result", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, phone, topClass, analysis, radarData }),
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
        { key: "email", label: "Email (optional, to get the full report)", type: "email", auto: "email", full: true },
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
function Question({ q, index, total, selected, onSelect }) {
  return (
    <div>
      <p className="soft">Question {index + 1} of {total}</p>
      <h3>{q.q}</h3>
      <div className="quiz-options">
        {q.options.map((opt) => (
          <button key={opt.label} type="button" aria-pressed={selected?.label === opt.label} onClick={() => onSelect(opt)}>{opt.label}</button>
        ))}
      </div>
    </div>
  );
}

// ── Results view ─────────────────────────────────────────────
function ResultsView({ topClass, analysis, radarData, contact, emailed }) {
  const cls = CLASS_INFO[topClass];
  const [name, setName]           = useState(contact?.name || "");
  const [email, setEmail]         = useState(contact?.email || "");
  const [sending, setSending]     = useState(false);
  const [sent, setSent]           = useState(emailed);
  const [emailError, setEmailError] = useState("");

  const handleSend = async () => {
    if (!name.trim() || !email.trim()) { setEmailError("Please enter your name and email."); return; }
    if (!/\S+@\S+\.\S+/.test(email)) { setEmailError("Please enter a valid email address."); return; }
    setSending(true);
    setEmailError("");
    try {
      const details = { name, email, phone: contact?.phone || "" };
      saveQuizResult({ ...details, topClass, analysis, radarData })
        .catch(e => console.warn("Firestore save failed", e));
      await sendResult(details, topClass, analysis, radarData);
      setSent(true);
    } catch {
      setEmailError("Could not send email. Please screenshot your results!");
    } finally {
      setSending(false);
    }
  };

  // Parse analysis into sections for display
  const sections = analysis.split(/\*\*([^*]+)\*\*/).filter(Boolean).reduce((acc, part, i) => {
    if (i % 2 === 0) acc.push({ heading: part, body: "" });
    else if (acc.length > 0) acc[acc.length - 1].body = part.trim();
    return acc;
  }, []);

  return (
    <div className="quiz-result">
      <div className="full">
        <p className="soft">We suggest you start with</p>
        <h3>{cls.name}</h3>
      </div>
      <div>
        <h4 className="field-label">Why this class</h4>
        {sections.length > 0 ? sections.map((s, i) => (
          <p key={i} className="mb-3"><strong>{s.heading}</strong> {s.body}</p>
        )) : <p>{analysis}</p>}
        <a href="#trial" className="btn mt-6">Book a trial, ₹1,000</a>
      </div>
      <div>
        <h4 className="field-label">What your answers point to</h4>
        <Suspense fallback={<div style={{ height: 220 }} />}><ResultRadar data={radarData} color="#c80a58" /></Suspense>
      </div>
      <div className="full">
        {sent ? (
          <p role="status"><strong>Results sent to {email}.</strong> Check your inbox.</p>
        ) : (
          <form className="form" onSubmit={(e) => { e.preventDefault(); handleSend(); }}>
            <h4 className="full field-label">Get your full report by email</h4>
            <input value={name} onChange={e => setName(e.target.value)} placeholder="Your name" aria-label="Your name" className="field" />
            <input value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" aria-label="Email" type="email" className="field" />
            <div className="full">
              <button type="submit" disabled={sending} className="btn btn-plain">{sending ? "Sending…" : "Email my result"}</button>
              {emailError && <p role="alert" className="hint error">{emailError}</p>}
              <p className="hint">Your email is only used to send this report.</p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

// Ten answers, ten pieces: eight paper panels, then the bow, then the tail.
const PIECES = [
  ["M0-450 225-225 0 0Z", "#f0146e"], ["M225-225 450 0 0 0Z", "#ffb300"], ["M450 0 225 225 0 0Z", "#b5d334"], ["M225 225 0 450 0 0Z", "#fff7fb"],
  ["M0 450-225 225 0 0Z", "#ff5a1f"], ["M-225 225-450 0 0 0Z", "#0b57d0"], ["M-450 0-225-225 0 0Z", "#ffb300"], ["M-225-225 0-450 0 0Z", "#fff7fb"],
];
function QuizKite({ pieces }) {
  return (
    <svg className="quiz-kite" viewBox="-470 -470 940 1060" aria-hidden="true">
      <path d="M0-450 450 0 0 450-450 0Z" fill="none" stroke="#fff" strokeWidth="5" strokeDasharray="16 14" />
      {PIECES.map(([d, fill], i) => <path key={d} d={d} fill={fill} data-on={i < pieces} />)}
      <g data-on={pieces > 8} fill="none" stroke="#081a4a" strokeWidth="12"><path d="M0-450V450" /><path d="M-450 0Q0-330 450 0" /></g>
      <path d="M0 450-75 565H75Z" fill="#ffb300" data-on={pieces > 9} />
    </svg>
  );
}

// ── Main export ───────────────────────────────────────────────
export default function PilatesQuiz() {
  const [current,   setCurrent]   = useState(0);           // question index; "phase" tracks analyzing/results separately
  const [answers,   setAnswers]   = useState(Array(10).fill(null));
  const [analysis,  setAnalysis]  = useState("");
  const [topClass,  setTopClass]  = useState("reformer");
  const [radarData, setRadarData] = useState([]);
  const [phase,     setPhase]     = useState("quiz");       // "quiz" | "contact" | "analyzing" | "results"
  const [contact,   setContact]   = useState(null);
  const [emailed,   setEmailed]   = useState(false);

  // Pick up where a returning visitor left off
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(PROGRESS_KEY));
      if (saved?.answers?.length === QUESTIONS.length && saved.current < QUESTIONS.length) {
        setAnswers(saved.answers);
        setCurrent(saved.current);
      }
    } catch (_) {}
  }, []);

  const selectAnswer = (opt) => {
    const next = [...answers];
    next[current] = opt;
    if (!answers.some(Boolean)) track("quiz_start");
    setAnswers(next);
    try { localStorage.setItem(PROGRESS_KEY, JSON.stringify({ answers: next, current })); } catch (_) {}
  };

  const goNext = () => {
    if (current < QUESTIONS.length - 1) setCurrent(c => c + 1);
    else setPhase("contact");
  };

  const showResult = async (details) => {
    track("quiz_complete", { contact_given: Boolean(details) });
    try { localStorage.removeItem(PROGRESS_KEY); } catch (_) {}
    setContact(details);
    setPhase("analyzing");
    const scores  = scoreAnswers(answers);
    const top     = getTopClass(scores);
    const radar   = buildRadarData(scores);
    setTopClass(top);
    setRadarData(radar);
    if (details) saveLead(details, top, answers).catch(e => console.warn("Lead save failed", e));

    const text = `Based on your answers, ${CLASS_INFO[top].name} is your ideal starting point at Vigour. ${CLASS_INFO[top].desc}`;
    setAnalysis(text);
    if (details) {
      try {
        await sendResult(details, top, text, radar);
        setEmailed(Boolean(details.email));
      } catch (e) { console.warn("Result send failed", e); }
    }
    setPhase("results");

    // Save result to localStorage so the chatbot can reference it
    try {
      localStorage.setItem("vigour_quiz_result", JSON.stringify({
        topClass: top,
        analysis: text,
        radarData: radar,
        completedAt: new Date().toISOString(),
      }));
    } catch (_) {}
  };

  const goBack = () => {
    if (current > 0) setCurrent(c => c - 1);
  };

  const restart = () => {
    setCurrent(0);
    setAnswers(Array(10).fill(null));
    setAnalysis("");
    setPhase("quiz");
    setContact(null);
    setEmailed(false);
  };

  return (
    <section id="quiz" className="section quiz">
      <div className="wrap split">
        <div>
          <h2>Find your perfect class</h2>
          <p className="lede">Ten questions, about two minutes. Each answer adds a piece to your kite. You’ll get a suggestion on screen, and by email if you want it.</p>
          <QuizKite pieces={phase === "quiz" ? answers.filter(Boolean).length : QUESTIONS.length} />
        </div>

        <div className="quiz-box">
          {phase === "quiz" && (
            <>
              <Question q={QUESTIONS[current]} index={current} total={QUESTIONS.length} selected={answers[current]} onSelect={selectAnswer} />
              <div className="quiz-nav">
                <button type="button" onClick={goBack} disabled={current === 0} className="btn btn-plain">Back</button>
                <button type="button" onClick={goNext} disabled={!answers[current]} className="btn">
                  {current === QUESTIONS.length - 1 ? "See my result" : "Next"}
                </button>
              </div>
            </>
          )}

          {phase === "contact" && <ContactStep onSubmit={showResult} onSkip={() => showResult(null)} />}
          {phase === "analyzing" && <p role="status">Working out your result…</p>}
          {phase === "results" && (
            <>
              <ResultsView topClass={topClass} analysis={analysis} radarData={radarData} contact={contact} emailed={emailed} />
              <button type="button" onClick={restart} className="link mt-6">Take the quiz again</button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
