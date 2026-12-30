import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { TRIAL_SLOTS } from "../../config/trial";

const pad = (n) => String(n).padStart(2, "0");

// The next six mornings the studio is open, starting tomorrow.
function nextMornings() {
  const days = [];
  const d = new Date();
  while (days.length < 6) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() === 0) continue;
    days.push({
      iso: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
      week: d.toLocaleDateString("en-IN", { weekday: "short" }),
      date: d.getDate(),
      month: d.toLocaleDateString("en-IN", { month: "short" }),
    });
  }
  return days;
}

// Pick a day, see its live times, pick one: the form below opens with both filled in.
export default function TrialStrip({ onPick }) {
  const [days, setDays] = useState(null); // the pre-rendered page can't know today's date
  const [day, setDay] = useState(null);
  const [slots, setSlots] = useState(null); // null while loading, false if it failed

  useEffect(() => { setDays(nextMornings()); }, []);

  useEffect(() => {
    if (!day) return;
    let gone = false;
    setSlots(null);
    fetch(`/api/trial-slots?date=${day.iso}`)
      .then((r) => { if (!r.ok) throw new Error(`Slots ${r.status}`); return r.json(); })
      .then((d) => { if (!gone) setSlots(d.slots || {}); })
      .catch(() => { if (!gone) setSlots(false); });
    return () => { gone = true; };
  }, [day]);

  const closed = slots && Object.keys(slots).length === 0;

  return (
    <div className="strip">
      <p className="strip-title">{day ? `${day.week} ${day.date} ${day.month}` : <>Try one session <span>for ₹1,000</span></>}</p>
      {!day ? (
        <div className="strip-row" role="group" aria-label="Pick a morning for your trial">
          {days
            ? days.map((d) => (
              <button key={d.iso} type="button" onClick={() => setDay(d)} aria-label={`${d.week} ${d.date} ${d.month}`}>
                {d.week}<small>{d.date} <span>{d.month}</span></small>
              </button>
            ))
            : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => <a key={d} href="#trial">{d}<small>Morning</small></a>)}
        </div>
      ) : slots === false || closed ? (
        <p className="strip-note" role="status">
          {closed ? "The studio is closed that day. Pick another morning." : <>We couldn't load the times. <a href="#trial" onClick={() => onPick({ date: day.iso, time: "" })}>Choose in the form</a></>}
        </p>
      ) : (
        <div className="strip-row strip-times" role="group" aria-label="Pick a time" aria-busy={slots === null}>
          {TRIAL_SLOTS.map((t) => {
            const left = slots?.[t];
            return (
              <button key={t} type="button" disabled={!left} onClick={() => onPick({ date: day.iso, time: t })}>
                {t.replace(":00", "")}<small>{slots === null ? "…" : left ? `${left} left` : "Full"}</small>
              </button>
            );
          })}
        </div>
      )}
      {day
        ? <button type="button" className="btn btn-ink" onClick={() => setDay(null)}><ArrowLeft size={18} aria-hidden="true" />Other days</button>
        : <a href="#trial" className="btn btn-ink">All dates</a>}
    </div>
  );
}
