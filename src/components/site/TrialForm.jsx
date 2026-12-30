import { useEffect, useRef, useState } from "react";
import { CalendarDays } from "lucide-react";
import { track } from "../../utils/analytics";
import { loadRazorpay } from "../../utils/razorpay";
import { normalizeIndianMobile, PHONE_ERROR } from "../../utils/phone";
import { formatAddress, ONLINE_PLAN_PAYMENTS } from "../../config/site";
import { TRIAL_SLOTS } from "../../config/trial";
import { plans } from "../../content/home";

function DatePicker({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const today = new Date();
  const [view, setView] = useState({ month: today.getMonth(), year: today.getFullYear() });
  const ref = useRef(null);

  useEffect(() => {
    const outside = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const escape = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', outside);
    document.addEventListener('keydown', escape);
    return () => { document.removeEventListener('mousedown', outside); document.removeEventListener('keydown', escape); };
  }, []);

  const DAYS = ['Su','Mo','Tu','We','Th','Fr','Sa'];
  const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

  const firstDay = new Date(view.year, view.month, 1).getDay();
  const daysInMonth = new Date(view.year, view.month + 1, 0).getDate();
  const cells = Array(firstDay).fill(null).concat(Array.from({length: daysInMonth}, (_,i) => i+1));
  while (cells.length % 7 !== 0) cells.push(null);

  const selectDate = (day) => {
    if (!day) return;
    const d = new Date(view.year, view.month, day);
    if (d < new Date(today.getFullYear(), today.getMonth(), today.getDate())) return;
    const iso = `${view.year}-${String(view.month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
    onChange(iso);
    setOpen(false);
  };

  const prevMonth = () => setView(v => v.month === 0 ? {month:11,year:v.year-1} : {month:v.month-1,year:v.year});
  const nextMonth = () => setView(v => v.month === 11 ? {month:0,year:v.year+1} : {month:v.month+1,year:v.year});

  const isSelected = (day) => {
    if (!day || !value) return false;
    const iso = `${view.year}-${String(view.month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
    return iso === value;
  };
  const isPast = (day) => {
    if (!day) return false;
    return new Date(view.year, view.month, day) < new Date(today.getFullYear(), today.getMonth(), today.getDate());
  };
  const isSunday = (day) => {
    if (!day) return false;
    return new Date(view.year, view.month, day).getDay() === 0;
  };
  const isToday = (day) => {
    return day === today.getDate() && view.month === today.getMonth() && view.year === today.getFullYear();
  };

  const displayValue = value
    ? new Date(value + 'T00:00:00').toLocaleDateString('en-IN', {day:'numeric', month:'long', year:'numeric'})
    : 'Select a date';

  return (
    <div ref={ref} className="date">
      <button id="trial-date" type="button" className="field date-button" aria-expanded={open} onClick={() => setOpen(o => !o)}>
        <span className={value ? undefined : "soft"}>{displayValue}</span>
        <CalendarDays size={18} aria-hidden="true" />
      </button>
      {open && (
        <div className="date-pop">
          <div className="date-head">
            <button type="button" onClick={prevMonth} aria-label="Previous month">‹</button>
            <span aria-live="polite">{MONTHS[view.month]} {view.year}</span>
            <button type="button" onClick={nextMonth} aria-label="Next month">›</button>
          </div>
          <div className="date-grid">
            {DAYS.map(d => <span key={d}>{d}</span>)}
            {cells.map((day, i) => day ? (
              <button key={i} type="button" onClick={() => selectDate(day)} disabled={isPast(day) || isSunday(day)}
                title={isSunday(day) ? "Closed on Sundays" : undefined}
                aria-current={isToday(day) ? "date" : undefined} aria-pressed={isSelected(day)}>
                {day}
              </button>
            ) : <span key={i} />)}
          </div>
        </div>
      )}
    </div>
  );
}

// `chosen` is { name } from the pricing button last clicked, `picked` is { date, time }
// from the strip in the hero. Both are new objects each click.
export default function TrialForm({ chosen, picked, onPayOnline }) {
  const [form, setForm] = useState({ name:"",email:"",phone:"",date:"",time:"",message:"",plan:"" });
  const [sent, setSent]       = useState(false);
  const [loading, setLoading] = useState(false);
  const [slots, setSlots]         = useState({});
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [bookError, setBookError] = useState("");
  const [result, setResult] = useState({});        // booking API response
  const [deposit, setDeposit] = useState("idle");  // idle | paying | paid | error
  const set = (k,v) => setForm(f=>({...f,[k]:v}));

  useEffect(() => { if (chosen) set("plan", chosen.name); }, [chosen]);
  useEffect(() => { if (picked) setForm(f => ({ ...f, ...picked })); }, [picked]);

  // Fetch live slot availability for the selected date, refreshed periodically
  useEffect(() => {
    if (!form.date) { setSlots({}); return; }
    let cancelled = false;
    const fetchSlots = async () => {
      setSlotsLoading(true);
      try {
        const res = await fetch(`/api/trial-slots?date=${form.date}`);
        const data = await res.json();
        if (!cancelled) setSlots(data.slots || {});
      } catch {
        if (!cancelled) setSlots({});
      } finally {
        if (!cancelled) setSlotsLoading(false);
      }
    };
    fetchSlots();
    const interval = setInterval(fetchSlots, 8000);
    return () => { cancelled = true; clearInterval(interval); };
  }, [form.date]);

  // If the previously chosen slot fills up while waiting, clear the selection
  useEffect(() => {
    if (form.time && slots[form.time] === 0) set("time", "");
  }, [slots]);

  const submit = async (e) => {
    e.preventDefault();
    if (!normalizeIndianMobile(form.phone)) { setBookError(PHONE_ERROR); return; }
    if (!form.name || !form.date || !form.time) return;
    setLoading(true);
    setBookError("");
    try {
      const res = await fetch("/api/book-trial", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name, email: form.email, phone: form.phone,
          date: form.date, time: form.time, message: form.message, plan: form.plan,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBookError(data.error || "Booking failed. Please try again.");
        // Refresh slot availability so the user can pick another time
        fetch(`/api/trial-slots?date=${form.date}`).then(r=>r.json()).then(d=>setSlots(d.slots || {})).catch(()=>{});
        return;
      }
      setResult(data);
      track("trial_form_submit", { session_date: form.date, session_time: form.time, ...(form.plan && { plan_name: form.plan }) });
      setSent(true);
    } catch (err) {
      console.error("Booking error:", err);
      setBookError("Booking failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const payDeposit = async () => {
    setDeposit("paying");
    try {
      const post = (url, body) => fetch(url, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
      });
      const orderRes = await post("/api/create-razorpay-order", { bookingId: result.bookingId });
      const order = await orderRes.json();
      if (!orderRes.ok || !(await loadRazorpay())) throw new Error(order.error || "Could not open the payment window.");
      new window.Razorpay({
        key: order.key, amount: order.amount, currency: "INR", order_id: order.orderId,
        name: "Vigour Pilates Studio", description: "Trial session deposit", image: "/logop.png",
        prefill: { name: form.name, email: form.email, contact: form.phone },
        modal: { ondismiss: () => setDeposit("idle") },
        handler: async (response) => {
          const ok = await post("/api/verify-payment", response).then(r => r.ok).catch(() => false);
          setDeposit(ok ? "paid" : "error");
        },
      }).open();
    } catch (err) {
      console.error("Deposit error:", err);
      setDeposit("error");
    }
  };

  const calendarLinks = () => {
    const start = new Date(form.date + 'T00:00:00');
    let hour = 10;
    if (form.time) {
      const [, h, period] = form.time.match(/(\d+):\d+\s*(AM|PM)/i) || [];
      if (h) { hour = Number(h) % 12; if (period.toUpperCase() === 'PM') hour += 12; }
    }
    start.setHours(hour, 0, 0, 0);
    const end = new Date(start.getTime() + 60 * 60 * 1000);

    const pad = n => String(n).padStart(2, "0");
    const fmtGoogle = d =>
      `${d.getFullYear()}${pad(d.getMonth()+1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
    const fmtIcs = d =>
      `${d.getFullYear()}${pad(d.getMonth()+1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;

    const title = encodeURIComponent("Trial Pilates Session — Vigour Pilates Studio");
    const details = encodeURIComponent("Your trial session at Vigour Pilates Studio.");
    const location = encodeURIComponent(`Vigour Pilates Studio, ${formatAddress()}`);

    const googleUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${fmtGoogle(start)}/${fmtGoogle(end)}&details=${details}&location=${location}&ctz=Asia/Kolkata`;

    const ics = [
      "BEGIN:VCALENDAR", "VERSION:2.0",
      "PRODID:-//Vigour Pilates//Trial Session//EN",
      "BEGIN:VEVENT",
      `UID:trial-${Date.now()}@vigourpilates.com`,
      `DTSTAMP:${fmtIcs(new Date())}`,
      `DTSTART:${fmtIcs(start)}`,
      `DTEND:${fmtIcs(end)}`,
      "SUMMARY:Trial Pilates Session — Vigour Pilates Studio",
      "DESCRIPTION:Your trial session at Vigour Pilates Studio.",
      `LOCATION:Vigour Pilates Studio\\, ${formatAddress().replace(/,/g, "\\,")}`,
      "END:VEVENT", "END:VCALENDAR",
    ].join("\r\n");

    return { googleUrl, ics };
  };

  const openGoogleCalendar = () => {
    const { googleUrl } = calendarLinks();
    window.open(googleUrl, "_blank", "noopener,noreferrer");
  };

  const downloadIcs = () => {
    const { ics } = calendarLinks();
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "vigour-pilates-trial.ics"; a.click();
    URL.revokeObjectURL(url);
  };

  if (sent) return (
    <div className="done" role="status">
      <h3>Your trial is booked</h3>
      <p>
        {form.time
          ? <>We'll see you at <strong>{form.time}</strong> on {new Date(form.date + "T00:00:00").toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}.</>
          : "We'll contact you within 24 hours to confirm your trial session."}
        {result.whatsappSent && " We've sent the details to your WhatsApp."}
      </p>
      {result.depositInr > 0 && (
        <div className="done-deposit">
          {deposit === "paid" ? (
            <p>Deposit received. Your balance is due at the studio.</p>
          ) : (
            <>
              <p>Optional: pay a ₹{result.depositInr} deposit now by UPI or card. It comes off your ₹1,000 trial fee.</p>
              <button type="button" onClick={payDeposit} disabled={deposit === "paying"} className="btn mt-4">
                {deposit === "paying" ? "Opening payment…" : `Pay ₹${result.depositInr} deposit`}
              </button>
              {deposit === "error" && (
                <p role="alert" className="hint error">
                  We couldn't confirm that payment. Your trial is still booked. If money was deducted, message us on WhatsApp.
                </p>
              )}
            </>
          )}
        </div>
      )}
      {form.date && (
        <div className="done-actions">
          <button type="button" onClick={openGoogleCalendar} className="btn">Add to Google Calendar</button>
          <button type="button" onClick={downloadIcs} className="btn btn-plain">Apple or Outlook</button>
        </div>
      )}
    </div>
  );

  return (
    <form onSubmit={submit} className="form">
      <div>
        <label className="field-label" htmlFor="trial-name">Full name</label>
        <input id="trial-name" name="name" autoComplete="name" className="field" required
          value={form.name} onChange={e => set("name", e.target.value)} />
      </div>
      <div>
        <label className="field-label" htmlFor="trial-phone">Mobile number (WhatsApp)</label>
        <input id="trial-phone" name="tel" type="tel" inputMode="tel" autoComplete="tel" required className="field" placeholder="+91 98765 43210"
          value={form.phone} onChange={e => set("phone", e.target.value)} />
      </div>
      <div>
        <label className="field-label" htmlFor="trial-email">Email (optional)</label>
        <input id="trial-email" name="email" autoComplete="email" type="email" className="field"
          value={form.email} onChange={e => set("email", e.target.value)} />
      </div>
      <div>
        <label className="field-label" htmlFor="trial-date">Date</label>
        <DatePicker value={form.date} onChange={v => { set("date", v); set("time", ""); }} />
      </div>

      {form.date && (
        <div className="full" role="group" aria-label="Time">
          <p className="field-label">Time</p>
          <div className="slots">
            {TRIAL_SLOTS.map(t => {
              const remaining = slots[t];
              const full = remaining === 0;
              return (
                <button key={t} type="button" className="slot" disabled={full} aria-pressed={form.time === t} onClick={() => set("time", t)}>
                  {t}
                  <small>{remaining === undefined ? "…" : full ? "Full" : `${remaining} spot${remaining === 1 ? "" : "s"} left`}</small>
                </button>
              );
            })}
          </div>
          {Object.keys(slots).length === 0 && !slotsLoading && (
            <p className="hint">Studio is closed on this date. Please pick another day.</p>
          )}
        </div>
      )}

      <div className="full">
        <label className="field-label" htmlFor="trial-plan">Plan you're interested in (optional)</label>
        <select id="trial-plan" name="plan" className="field" value={form.plan} onChange={e => set("plan", e.target.value)}>
          <option value="">Just the trial for now</option>
          {plans.map(p => <option key={p.name} value={p.name}>{p.name}: {p.price}, {p.sub}</option>)}
        </select>
        {form.plan && (
          <p className="hint">
            You'll start with a trial, and we'll talk through this plan at the studio.
            {ONLINE_PLAN_PAYMENTS && <>{" "}<button type="button" className="link"
              onClick={() => onPayOnline(plans.find(p => p.name === form.plan))}>Pay for it online instead</button></>}
          </p>
        )}
      </div>

      <div className="full">
        <label className="field-label" htmlFor="trial-notes">Anything we should know? (optional)</label>
        <textarea id="trial-notes" name="message" autoComplete="off" className="field" rows={3}
          placeholder="Injuries, pregnancy, experience, questions"
          value={form.message} onChange={e => set("message", e.target.value)} />
      </div>

      <div className="full">
        {bookError && <p role="alert" className="error mb-3">{bookError}</p>}
        <button type="submit" disabled={loading || !form.date || !form.time} className="btn btn-wide">
          {loading ? "Booking…" : "Book my trial"}
        </button>
        <p className="hint">
          {!form.date ? "Pick a date and time to continue. " : !form.time ? "Pick a time to continue. " : ""}
          You pay ₹1,000 at the studio. We'll use your number to confirm.
        </p>
      </div>
    </form>
  );
}
