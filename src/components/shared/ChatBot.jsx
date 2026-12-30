import { useState, useRef, useEffect } from "react";
import { X, Send } from "lucide-react";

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
₹1,000 paid at the studio (no online payment). Full 60-min session with a senior instructor. Book via the "Book Trial" button or the booking form on the page. The slot is booked as soon as the form is submitted; phone number required, email optional.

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
  const lines = text.split("\n");
  const elements = [];
  let bulletBuffer = [];

  const flushBullets = () => {
    if (bulletBuffer.length) {
      elements.push(
        <ul key={elements.length} style={{ paddingLeft: "16px", margin: "6px 0", listStyleType: "disc" }}>
          {bulletBuffer.map((b, i) => (
            <li key={i} style={{ marginBottom: "4px", lineHeight: "1.55" }}>{b}</li>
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
        elements.push(<p key={i} style={{ margin: "4px 0", lineHeight: "1.6" }}>{trimmed}</p>);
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

// ─── Chat window ──────────────────────────────────────────────
// Opened from the contact bar, and only downloaded the first time it opens.
const IDEAS = ["What classes do you offer?", "How much does it cost?", "How do I book a trial?"];

export default function ChatBot({ isOpen, onClose }) {
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Hi, I'm Vigo, the studio's AI assistant. Ask me about classes, prices, trainers or how to get started." },
  ]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState(null);
  const logRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => { logRef.current?.scrollTo({ top: logRef.current.scrollHeight }); }, [messages, isStreaming, isOpen]);
  useEffect(() => {
    if (!isOpen) return;
    inputRef.current?.focus();
    const escape = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [isOpen]);

  const send = async (text) => {
    const content = text.trim();
    if (!content || isStreaming) return;
    const history = [...messages, { role: "user", content }];
    setError(null);
    setInput("");
    setIsStreaming(true);
    setMessages([...history, { role: "assistant", content: "" }]);
    try {
      let reply = "";
      await streamChat([
        { role: "system", content: buildSystemPrompt() },
        ...history.slice(-6), // keep the request small
      ], (delta) => {
        reply += delta;
        setMessages([...history, { role: "assistant", content: reply }]);
      });
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
      setMessages(history);
    } finally {
      setIsStreaming(false);
    }
  };

  if (!isOpen) return null;
  return (
    <section className="chat" role="dialog" aria-label="Chat with the studio assistant">
      <div className="chat-head">
        <p>Vigo<span>AI assistant. For exact schedules, contact the studio</span></p>
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Close chat"><X size={20} aria-hidden="true" /></button>
      </div>
      <div className="chat-log" ref={logRef} aria-live="polite">
        {messages.map((m, i) => (
          <div key={i} className={m.role === "user" ? "chat-msg mine" : "chat-msg"}>
            {m.role === "user" ? m.content : renderContent(m.content) || <span className="soft">Typing…</span>}
          </div>
        ))}
        {error && <p role="alert" className="error">{error}</p>}
      </div>
      {messages.length === 1 && (
        <div className="chat-ideas">
          {IDEAS.map((q) => <button key={q} type="button" onClick={() => send(q)}>{q}</button>)}
        </div>
      )}
      <form className="chat-form" onSubmit={(e) => { e.preventDefault(); send(input); }}>
        <input ref={inputRef} className="field" value={input} onChange={(e) => setInput(e.target.value)}
          aria-label="Your question" placeholder="Type your question" autoComplete="off" />
        <button type="submit" className="btn" disabled={!input.trim() || isStreaming} aria-label="Send"><Send size={18} aria-hidden="true" /></button>
      </form>
    </section>
  );
}
