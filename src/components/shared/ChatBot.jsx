import { useState, useRef, useEffect } from "react";
import { X, ArrowUp } from "lucide-react";
import { whatsappLink } from "../../config/site";
import Vigo from "./Vigo";
import { claimPopupSlot, releasePopupSlot } from "./popupGate";
import "../../styles/chat.css";

// Chat goes through /api/chat (see api/chat.js), which proxies to NVIDIA's
// NIM API server-side — NVIDIA doesn't send CORS headers, so the browser
// can't call it directly, and this keeps the API key off the client too.
async function streamChat(apiMessages, onDelta) {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages: apiMessages }),
  });

  if (!res.ok || !res.body) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || "Connection error.");
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop(); // keep the trailing partial line for the next chunk

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith("data:")) continue;
      const payload = trimmed.slice(5).trim();
      if (payload === "[DONE]") return;
      try {
        const delta = JSON.parse(payload).choices?.[0]?.delta?.content;
        if (delta) onDelta(delta);
      } catch (_) {}
    }
  }
}

// ─── Studio knowledge base ────────────────────────────────────
const BASE_SYSTEM_PROMPT = `You are Vigo, the studio assistant for Vigour Pilates — a boutique Pilates studio in Pune, India. Be warm, knowledgeable, and encouraging. Never invent details beyond what's listed here.

STUDIO
Name: Vigour Pilates | Location: Pune, Maharashtra, India
Phone/WhatsApp: +91 70702 11070 | Website: vigourpilates.com
Rating: 4.9★ | 200+ active members
Philosophy: Small intentional classes, expert instruction, genuine attention to every body. Tagline: "Move with intention."

CLASSES
- Reformer Pilates — Full-body resistance training on Balanced Body reformers. Builds strength, improves posture, burns calories. 60 min. Beginner+.
- Barrel Ladder — Spinal articulation, deep flexibility, and full-body control. Great for back issues. 45 min. All levels.
- Core & Restore — Deep core strengthening combined with therapeutic stretching. Perfect for recovery and rehabilitation. 75 min. All levels.
- Chair Pilates — High-intensity challenge on the Pilates chair. Builds serious strength. 60 min. Intermediate+.
- Cadillac Machine Pilates — Full-body conditioning on the Cadillac apparatus. Versatile and highly effective. 60 min. All levels.
All sessions are kept intentionally small so instructors can give each person genuine attention.

INSTRUCTORS: Diya Nambiar, Manisha Kakde, Rohit Shinde

PACKAGES (all include: all apparatus, trainer-guided, priority booking)
- Experience: ₹1,999 / 3 sessions — perfect to explore before committing
- Starter: ₹7,000 / 8 sessions
- Standard: ₹10,000 / 12 sessions
- Best Value: ₹16,000 / 22 sessions — most popular choice
- Elite: ₹22,000 / 32 sessions — our most premium plan. Includes: personalised progress tracking, nutrition guidance & support, priority booking & flexibility, direct trainer access, and bonus session benefits
- Family Takeover: ₹599/person (max 8 people) — weekend only, exclusive studio access with dedicated instructor. Perfect for families and friend groups.

TRIAL SESSION
₹1,000 paid at the studio (no online payment). Full 60-min session with a senior instructor. Book via the "Book Trial" button or the form at the bottom of the page. The slot is booked as soon as the form is submitted; phone number required, email optional.

FAQs
- No prior experience needed — instructors fully adapt to where you are
- Wear comfortable workout clothes; grip socks available at the studio
- Classes are intentionally small — this is what makes the difference
- Great for rehab and injuries — mention your condition when booking and we'll guide you to the right session
- For schedule times or the exact address, direct visitors to call/WhatsApp +91 70702 11070

TONE & FORMATTING RULES (follow strictly)
- Be warm, confident, encouraging — like a knowledgeable friend
- For lists, put each item on its own line starting with "- "
- Never write "* item * item" all on one line
- Use plain text only — no markdown bold (**), no headers (#)
- Keep answers focused; give detail when the question calls for it

PERSUASION
If someone delays (next month / later / not now): gently push back. "The trial is just ₹1,000 and takes one hour — most people tell us they wish they'd started sooner." Always end with a clear next step (Book Trial button or WhatsApp +91 70702 11070).`;

// ─── Render assistant text with bullet-point support ─────────
function renderContent(text) {
  if (!text) return null;
  const lines = text.replace(/\*\*/g, "").split("\n");
  const elements = [];
  let bulletBuffer = [];

  const flushBullets = () => {
    if (bulletBuffer.length) {
      elements.push(
        <ul key={elements.length}>
          {bulletBuffer.map((b, i) => (
            <li key={i}>{b}</li>
          ))}
        </ul>
      );
      bulletBuffer = [];
    }
  };

  lines.forEach((line, i) => {
    const bullet = line.match(/^[-•*]\s+(.+)/);
    if (bullet) {
      bulletBuffer.push(bullet[1]);
    } else {
      flushBullets();
      const trimmed = line.trim();
      if (trimmed) {
        elements.push(<p key={i}>{trimmed}</p>);
      }
    }
  });
  flushBullets();
  return elements;
}

// ─── Build system prompt, injecting quiz result if available ──
function buildSystemPrompt() {
  let prompt = BASE_SYSTEM_PROMPT;
  try {
    const saved = localStorage.getItem("vigour_quiz_result");
    if (saved) {
      const { topClass, analysis, radarData } = JSON.parse(saved);
      const classNames = {
        reformer: "Reformer", barrel: "Barrel Ladder",
        restore: "Core & Restore", chair: "Chair Pilates", cadillac: "Cadillac Machine Pilates",
      };
      const scores = (radarData || []).map(r => `  ${r.subject}: ${r.value}%`).join("\n");
      prompt += `

───────────────────────────────────────────────
THIS VISITOR'S QUIZ RESULT (use this to personalise your answers)
───────────────────────────────────────────────
This visitor has already taken the Vigour class quiz. Their result:
- Recommended class: ${classNames[topClass] || topClass}
- AI analysis given to them:
${analysis || "(not available)"}
${scores ? `- Their fitness profile scores:\n${scores}` : ""}

When they ask questions like "based on my answers, what do you think?" or "which class is right for me?", refer directly to their quiz result above. Be specific — mention their recommended class by name and reference the analysis if relevant. If they seem hesitant, remind them their quiz already pointed to the perfect starting point and the trial is just ₹1,000.`;
    }
  } catch (_) {}
  return prompt;
}

// ─── Main ChatBot Component ───────────────────────────────────
// The launcher unfolds into the panel and folds back into it. Both shapes and
// the timing live in styles/chat.css; this only flips data-open.
const QUESTIONS = [
  "Which class should I start with?",
  "How much does it cost?",
  "I've never done Pilates. Is that okay?",
  "What happens in a trial session?",
];

export default function ChatBot() {
  const [isMounted, setIsMounted] = useState(false); // keeps the closed panel out of the prerendered HTML
  const [isOpen, setIsOpen]       = useState(false);
  const [messages, setMessages]   = useState([]);
  const [input, setInput]         = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [failed, setFailed]       = useState(false);
  const [gesture, setGesture]     = useState(null); // a short wave or cheer that ends by itself
  const [isHinted, setIsHinted]   = useState(false); // pointer or focus is on the launcher
  const rootRef     = useRef(null);
  const logRef      = useRef(null);
  const inputRef    = useRef(null);
  const launcherRef = useRef(null);
  const slotRef     = useRef({ held: false, timer: 0 });

  useEffect(() => setIsMounted(true), []);

  const close = (returnFocus = true) => {
    setIsOpen(false);
    if (returnFocus) requestAnimationFrame(() => launcherRef.current?.focus({ preventScroll: true }));
  };

  useEffect(() => {
    if (!isOpen) return;
    // On touch screens, focusing would throw the keyboard over the questions.
    if (window.matchMedia("(pointer: fine)").matches) inputRef.current?.focus({ preventScroll: true });

    const onKey = (e) => { if (e.key === "Escape") close(); };
    document.addEventListener("keydown", onKey);

    // The quiz pop-up waits while someone is chatting, and for 20s after
    const slot = slotRef.current;
    clearTimeout(slot.timer);
    slot.held = slot.held || claimPopupSlot();

    // Keep the panel above the phone keyboard, which covers fixed elements.
    const vv = window.visualViewport;
    const fit = () => {
      const covered = vv.scale > 1.01 ? 0 : Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
      rootRef.current?.style.setProperty("--keyboard", `${covered}px`);
    };
    vv?.addEventListener("resize", fit);
    vv?.addEventListener("scroll", fit);
    return () => {
      document.removeEventListener("keydown", onKey);
      if (slot.held) slot.timer = setTimeout(() => { slot.held = false; releasePopupSlot(); }, 20000);
      vv?.removeEventListener("resize", fit);
      vv?.removeEventListener("scroll", fit);
      rootRef.current?.style.removeProperty("--keyboard");
    };
  }, [isOpen]);

  // Vigo waves each time the chat opens
  useEffect(() => { if (isOpen) setGesture("wave"); }, [isOpen]);
  useEffect(() => {
    if (!gesture) return;
    const t = setTimeout(() => setGesture(null), gesture === "wave" ? 2200 : 1500);
    return () => clearTimeout(t);
  }, [gesture]);

  const isReplying = isStreaming && !!messages[messages.length - 1]?.content;
  const mood = isReplying ? "talk" : isStreaming ? "think" : failed ? "sorry"
    : gesture || (input.trim() ? "listen" : "idle");

  // Follow the conversation inside the log only, never the page behind it
  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = messages.length ? logRef.current.scrollHeight : 0;
  }, [messages, failed]);

  // Grow the field with the question, up to the max-height in the CSS
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    if (input) el.style.height = `${el.scrollHeight}px`;
  }, [input]);

  const ask = async (history) => {
    setFailed(false);
    setIsStreaming(true);
    setMessages([...history, { role: "assistant", content: "" }]);
    let reply = "";
    try {
      await streamChat([
        { role: "system", content: buildSystemPrompt() },
        ...history.slice(-6), // keep the request small
      ], (delta) => {
        reply += delta;
        setMessages([...history, { role: "assistant", content: reply }]);
      });
      if (!reply.trim()) throw new Error("Empty reply");
      setGesture("happy");
    } catch (err) {
      console.error("Chat failed:", err);
      setMessages(history);
      setFailed(true);
    } finally {
      setIsStreaming(false);
    }
  };

  const send = (text) => {
    const content = text.trim();
    if (!content || isStreaming) return;
    setInput("");
    ask([...messages, { role: "user", content }]);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      send(input);
    }
  };

  return (
    <div className="vchat" data-open={isOpen} ref={rootRef}>
      {isMounted && (
        <>
          <div className="vchat-shadow" aria-hidden="true" />
          <section className="vchat-panel" role="dialog" aria-label="Chat with Vigo, the studio's AI assistant">
            <header className="vchat-head">
              {messages.length > 0 && (
                <span className="vchat-face"><Vigo mood={mood} /></span>
              )}
              <div>
                <p className="vchat-name">Vigo</p>
                <p className="vchat-role">AI assistant at Vigour</p>
              </div>
              <button type="button" className="vchat-close" onClick={() => close()} aria-label="Close chat">
                <X size={20} aria-hidden="true" />
              </button>
            </header>

            <div className="vchat-log" ref={logRef} aria-live="polite" aria-busy={isStreaming}>
              {messages.length === 0 ? (
                <div className="vchat-intro">
                  <div className="vchat-hello">
                    <div>
                      <h2>What would you like to know?</h2>
                      <p>Pick one, or type your own.</p>
                    </div>
                    <Vigo mood={mood} />
                  </div>
                  <ul>
                    {QUESTIONS.map((q) => (
                      <li key={q}><button type="button" onClick={() => send(q)}>{q}</button></li>
                    ))}
                  </ul>
                </div>
              ) : messages.map((m, i) => (
                <div key={i} className={m.role === "user" ? "vchat-msg vchat-mine" : "vchat-msg"}>
                  {m.role === "user"
                    ? m.content
                    : renderContent(m.content) || <span className="vchat-wait">Vigo is typing…</span>}
                </div>
              ))}
              {failed && (
                <div className="vchat-msg vchat-error" role="alert">
                  <p>That didn't go through. Your question is still here.</p>
                  <button type="button" onClick={() => ask(messages)}>Try again</button>
                </div>
              )}
            </div>

            <footer className="vchat-foot">
              <form onSubmit={(e) => { e.preventDefault(); send(input); }}>
                <textarea ref={inputRef} rows={1} value={input} placeholder="Type your question"
                  aria-label="Your question" enterKeyHint="send"
                  onChange={(e) => setInput(e.target.value)} onKeyDown={handleKeyDown} />
                <button type="submit" disabled={!input.trim() || isStreaming} aria-label="Send">
                  <ArrowUp size={20} aria-hidden="true" />
                </button>
              </form>
              <p>
                <span>Need a person?</span>
                <a href={whatsappLink("Hi, I have a question about Vigour Pilates")} target="_blank" rel="noopener noreferrer"
                  data-location="chat">WhatsApp the studio</a>
                <a className="vchat-trial" href="#trial" onClick={() => close(false)}>Book a trial</a>
              </p>
            </footer>
            <div className="vchat-veil" aria-hidden="true" />
          </section>
        </>
      )}
      <button type="button" className="vchat-launch" ref={launcherRef} onClick={() => setIsOpen(true)}
        onPointerEnter={(e) => e.pointerType === "mouse" && setIsHinted(true)} onPointerLeave={() => setIsHinted(false)}
        aria-label="Ask a question" aria-expanded={isOpen}>
        <span className="vchat-peek"><Vigo mood={isHinted ? "happy" : "idle"} /></span>
        <span className="vchat-label">Ask a question</span>
      </button>
    </div>
  );
}
