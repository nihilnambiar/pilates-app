const goals = [
  { name: "Weight loss", text: "Full-body resistance work that raises your heart rate and is easier on your joints.", classes: "Reformer" },
  { name: "Back pain", text: "Guided, low-impact work for the muscles that support your spine, adapted to your back.", classes: "Core & Restore",
    href: "/pilates-for-back-pain-pune", link: "More on back pain" },
  { name: "Strength and flexibility", text: "Work against springs through your full range of movement, building strength and mobility together.", classes: "Reformer or Barrel Ladder",
    href: "/reformer-pilates-pune", link: "More on reformer classes" },
  { name: "Posture", text: "Train the muscles that hold you upright after long hours at a desk.", classes: "Cadillac" },
  { name: "PCOD and PCOS", text: "Low-impact strength sessions you can keep up, alongside your doctor’s advice.", classes: "Core & Restore",
    href: "/pilates-for-pcos-pune", link: "More on PCOD and PCOS" },
  { name: "After an injury", text: "Once your physio has cleared you, build back strength and confidence step by step.", classes: "Chair Pilates" },
];

const focus = "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-4 focus-visible:outline-[#1E80C2]";

export default function Goals() {
  return (
    <>
      <div className="max-w-2xl mb-10 md:mb-14">
        <h2 className="font-display font-semibold text-[#0a1e32] leading-[1.05] text-[clamp(2.6rem,5.5vw,4.5rem)]">What’s your goal?</h2>
        <p className="font-body text-[17px] md:text-lg leading-relaxed text-[#46576a] mt-5">
          Tell your trainer what you’re working towards and they’ll adapt each session to you. These are the reasons people come to us most.
        </p>
      </div>

      <div className="grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-8 lg:gap-16">
        {/* Three stacked photos in one file. Wide slots below lg show only the middle one. */}
        <img src="/photos/studio.jpg" srcSet="/photos/studio-720.jpg 720w, /photos/studio.jpg 1024w" sizes="(min-width: 1024px) 560px, 100vw"
          width="1024" height="1536" loading="lazy" alt="Pilates reformers, a Cadillac, a chair and a barrel in warm light"
          className="w-full aspect-[2.06/1] lg:aspect-auto lg:h-full lg:min-h-0 object-cover object-center rounded-lg" />

        <div>
          <ul className="border-b border-[#cfd9e4]">
            {goals.map((g) => (
              <li key={g.name} className="border-t border-[#cfd9e4] py-5 md:grid md:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] md:gap-8">
                <h3 className="font-display font-semibold text-[1.4rem] leading-snug text-[#0a1e32]">{g.name}</h3>
                <div className="font-body mt-1.5 md:mt-0.5">
                  <p className="text-base leading-relaxed text-[#46576a]">{g.text}</p>
                  <p className="text-[15px] mt-2 flex flex-wrap gap-x-5 gap-y-1.5 text-[#0a1e32]">
                    <span>Try: {g.classes}</span>
                    {g.href && (
                      <a href={g.href} className={`text-[15px] font-semibold text-[#14578a] underline underline-offset-4 decoration-1 hover:decoration-2 ${focus}`}>{g.link}</a>
                    )}
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <div className="font-body mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <a href="#quiz" className={`inline-block bg-[#0a1e32] hover:bg-[#1a3d6b] text-white font-semibold text-base px-7 py-3.5 rounded-lg transition-colors ${focus}`}>Find my class</a>
            <p className="text-base text-[#46576a]">Not sure? The quiz takes two minutes.</p>
          </div>
        </div>
      </div>
    </>
  );
}
