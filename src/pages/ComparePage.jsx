import Kite, { KITE as K } from "../components/site/Kite";
import SubPage, { TryOne } from "../components/site/SubPage";

const rows = [
  {
    category: "Primary Focus",
    pilates:  "Core strength, posture, full-body alignment & controlled movement",
    gym:      "Muscle hypertrophy, strength gains & cardiovascular fitness",
    yoga:     "Flexibility, breath control, mindfulness & mental clarity",
  },
  {
    category: "Impact Level",
    pilates:  "Low-impact — joint-friendly, safe for all ages and fitness levels",
    gym:      "Moderate to high-impact — can stress joints, especially with heavy lifting",
    yoga:     "Low-impact — gentle on joints, though some styles can be intense",
  },
  {
    category: "Equipment",
    pilates:  "Specialised apparatus: Reformer, Cadillac, Barrel, Chair — providing resistance and support",
    gym:      "Free weights, machines, cables, cardio equipment",
    yoga:     "Mat, blocks, straps — minimal equipment needed",
  },
  {
    category: "Class Size",
    pilates:  "Small, intentional groups (typically 5–8 people) — every body gets attention",
    gym:      "Varies — can be solo or group classes of 20–40+ people",
    yoga:     "Often 10–25 people per class depending on the studio",
  },
  {
    category: "Instructor Attention",
    pilates:  "High — instructors correct form in real-time, personalise every session",
    gym:      "Low in general — personal trainers cost extra",
    yoga:     "Medium — instructor-led but adjustments vary by class size",
  },
  {
    category: "Rehabilitation Suitability",
    pilates:  "Excellent — widely recommended by physiotherapists for back pain, post-surgery, injuries",
    gym:      "Limited — risk of aggravating injuries if not properly guided",
    yoga:     "Good — particularly restorative yoga styles, though not a clinical tool",
  },
  {
    category: "Posture & Back Pain",
    pilates:  "Direct focus — many members report significant back pain relief within weeks",
    gym:      "Indirect — heavy lifting without proper form can worsen posture",
    yoga:     "Moderate benefit — spinal mobility and flexibility help over time",
  },
  {
    category: "Weight Loss",
    pilates:  "Effective through body recomposition — builds lean muscle that burns fat at rest",
    gym:      "Very effective — high calorie burn, especially with cardio and strength training",
    yoga:     "Mild — most styles have low calorie burn, though active styles help",
  },
  {
    category: "PCOD / Hormonal Health",
    pilates:  "Highly recommended — low-impact, reduces cortisol, improves insulin sensitivity",
    gym:      "Moderate — high-intensity workouts can spike cortisol and worsen hormonal imbalance",
    yoga:     "Good — stress reduction and hormonal regulation through breathwork",
  },
  {
    category: "Mind-Body Connection",
    pilates:  "Strong — every movement is intentional, breath is integrated into exercise",
    gym:      "Low — typically exercise-focused without mindfulness component",
    yoga:     "Very strong — mindfulness, meditation and breathwork are central",
  },
  {
    category: "Visible Results Timeline",
    pilates:  "10 sessions to feel it. 20 sessions to see it. 30 sessions to have a new body.",
    gym:      "4–8 weeks for noticeable change with consistent effort and nutrition",
    yoga:     "6–12 weeks for flexibility gains; longer for visible body changes",
  },
  {
    category: "Suitable For",
    pilates:  "All levels — beginners, post-injury recovery, seniors, athletes, prenatal/postnatal",
    gym:      "Generally healthy adults — beginners need guidance to avoid injury",
    yoga:     "Most people — particularly those seeking stress relief and flexibility",
  },
];

const verdict = [
  {
    title: "Choose Pilates if…",
    points: [
      "You have back pain, posture issues or a past injury",
      "You want a lean, toned body without bulk",
      "You want personalised attention in every session",
      "You're dealing with PCOD, hormonal imbalance or stress",
      "You want long-term results that actually stick",
    ],
  },
  {
    title: "Choose Gym if…",
    points: [
      "Your primary goal is maximum muscle mass",
      "You enjoy high-intensity cardio or powerlifting",
      "You prefer working out solo at your own pace",
      "You want a wide variety of equipment",
    ],
  },
  {
    title: "Choose Yoga if…",
    points: [
      "Stress relief and mental clarity are your top priority",
      "You want to build flexibility and breathwork",
      "You prefer a meditative, spiritual practice",
      "You want a complementary practice alongside other workouts",
    ],
  },
];

const COLUMNS = [["pilates", "Pilates"], ["gym", "Gym"], ["yoga", "Yoga"]];

// Three kites on three strings, one for each way to train.
const threeKites = (
  <div className="trio" aria-hidden="true">
    <Kite colors={[K.marigold, K.orange, K.marigold, K.magenta, K.lime]} style={{ "--tilt": "-9deg" }} />
    <Kite colors={[K.lime, K.paper, K.lime, K.lime, K.marigold]} style={{ "--tilt": "14deg" }} />
    <Kite colors={[K.magenta, K.magenta, K.paper, K.orange, K.lime]} style={{ "--tilt": "-20deg" }} />
  </div>
);

export default function ComparePage() {
  return (
    <SubPage sky="blue" art={threeKites}
      title={<><span>Pilates</span> <span>vs Gym</span> <span>vs Yoga</span></>}
      intro="All three are excellent, but they’re built for very different goals. Here’s everything you need to decide what’s right for your body.">
      <div className="wrap section">
        {/* Explicit roles: phones restack this with display: block, which would otherwise drop the table semantics. */}
        <table className="versus" role="table" aria-label="Pilates, gym and yoga compared">
          <thead role="rowgroup">
            <tr role="row">
              <td role="cell" />
              {COLUMNS.map(([key, label]) => <th key={key} role="columnheader" scope="col">{label}</th>)}
            </tr>
          </thead>
          <tbody role="rowgroup">
            {rows.map((row) => (
              <tr key={row.category} role="row">
                <th role="rowheader" scope="row">{row.category}</th>
                {COLUMNS.map(([key, label]) => <td key={key} role="cell" data-label={label}>{row[key]}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section className="verdict" aria-labelledby="verdict-title">
        <h2 id="verdict-title" className="wrap">So, which is right for you?</h2>
        <div className="verdict-grid">
          {verdict.map((v) => (
            <div key={v.title}>
              <h3>{v.title}</h3>
              <ul className="ticks">{v.points.map((p) => <li key={p}>{p}</li>)}</ul>
            </div>
          ))}
        </div>
      </section>

      <TryOne title="Experience Pilates for ₹1,000" text="One trial session. One hour. Zero commitment. Most people tell us they wish they’d started sooner." />
    </SubPage>
  );
}
