const goals = [
  { name: "Weight loss", text: "Full-body resistance work that raises your heart rate and is easier on your joints.", classes: "Reformer" },
  { name: "Back pain", text: "Guided, low-impact work for the muscles that support your spine, adapted to your back.", classes: "Core & Restore",
    href: "/pilates-for-back-pain-pune", link: "More on back pain" },
  { name: "Strength and flexibility", text: "Work against springs through your full range of movement, building strength and mobility together.", classes: "Reformer or Barrel Ladder",
    href: "/reformer-pilates-pune", link: "More on reformer classes" },
  { name: "Posture", text: "Train the muscles that hold you upright after long hours at a desk.", classes: "Cadillac" },
  { name: "PCOD and PCOS", text: "Low-impact strength sessions you can keep up, alongside your doctor’s advice.", classes: "Core & Restore",
    href: "/pilates-for-pcos-pune", link: "More on PCOD and PCOS" },
  { name: "After an injury", text: "Once your physio has cleared you, build back strength and confidence step by step.", classes: "Core & Restore" },
];

export default function Goals() {
  return (
    <section id="classes" className="goals">
      <div className="wrap goals-intro">
        <h2>What’s your goal?</h2>
        <p className="lede">Tell your trainer what you’re working towards and they’ll adapt each session to you. These are the reasons people come to us most.</p>
      </div>
      <ul>
        {goals.map((g) => (
          <li key={g.name}>
            <div className="wrap">
              <h3>{g.name}</h3>
              <div>
                <p>{g.text}</p>
                <p className="goals-try"><strong>Try: {g.classes}</strong>{g.href && <a href={g.href}>{g.link}</a>}</p>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <div className="wrap goals-end">
        <a href="#quiz" className="btn btn-ink">Find my class</a>
        <p>Not sure? The quiz takes about a minute.</p>
      </div>
    </section>
  );
}
