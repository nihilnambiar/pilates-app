// The class quiz: questions, safety rules and wording. The page, the result
// email and the tests all use this file, so change the rules only here.

export const CLASSES = {
  reformer: { name: 'Reformer', why: 'works your whole body against springs, so you build strength with control' },
  barrel: { name: 'Barrel Ladder', why: 'opens up the spine, hips and shoulders and builds control on the way' },
  restore: { name: 'Core & Restore', why: 'combines deep core work with therapeutic stretching at a gentle pace' },
  chair: { name: 'Chair Pilates', why: 'is our most demanding class, with a spring pedal that tests strength and balance' },
  cadillac: { name: 'Cadillac Machine Pilates', why: 'uses bars, straps and springs to support you while you strengthen and lengthen' },
};

// `points` are added up; `me` finishes the sentence "You ...". The first question
// also decides ties, so its classes are listed best first.
export const QUESTIONS = [
  {
    id: 'goal', q: 'What’s bringing you to Pilates?',
    options: [
      { id: 'strength', label: 'Get stronger and more toned', points: { reformer: 4, chair: 3, cadillac: 1 }, me: 'want to get stronger and more toned' },
      { id: 'flexibility', label: 'Become more flexible', points: { barrel: 4, cadillac: 3, restore: 1 }, me: 'want to become more flexible' },
      { id: 'posture', label: 'Improve my posture', points: { cadillac: 4, barrel: 3, reformer: 1 }, me: 'want to improve your posture' },
      { id: 'pain', label: 'Ease pain or recover', points: { restore: 4, cadillac: 3 }, me: 'want to ease pain or recover' },
      { id: 'sport', label: 'Support my sport or gym training', points: { chair: 4, reformer: 3, cadillac: 1 }, me: 'want to support your other training' },
      { id: 'calm', label: 'De-stress and slow down', points: { restore: 4, barrel: 3, cadillac: 1 }, me: 'want to de-stress and slow down' },
    ],
  },
  {
    id: 'body', q: 'Is there anything we should be careful with?', hint: 'If you’re pregnant, choose that one even if others apply.',
    options: [
      { id: 'none', label: 'Nothing right now' },
      { id: 'back', label: 'Back or neck pain', points: { restore: 4 }, care: 'have back or neck pain' },
      { id: 'joints', label: 'Knee, hip or other joint trouble', points: { restore: 2 }, care: 'have joint trouble' },
      { id: 'injury', label: 'A recent injury or surgery', points: { restore: 3 }, care: 'are recovering from an injury or surgery' },
      { id: 'postpartum', label: 'I’ve recently given birth', points: { restore: 3 }, care: 'have recently given birth' },
      { id: 'pregnant', label: 'I’m pregnant' },
    ],
  },
  {
    id: 'experience', q: 'Have you done Pilates before?',
    options: [
      { id: 'new', label: 'No, I’m completely new', beginner: 'New to Pilates? This suits beginners, and your trainer will show you every movement.' },
      { id: 'few', label: 'Once or twice', beginner: 'You’re still new to Pilates, and your trainer will start at your level.' },
      { id: 'months', label: 'Yes, for a few months', points: { reformer: 1, cadillac: 1 } },
      { id: 'year', label: 'Yes, for a year or more', points: { chair: 2, reformer: 1 } },
    ],
  },
  {
    id: 'activity', q: 'How active are you at the moment?',
    options: [
      { id: 'low', label: 'Not very, I’m just starting', points: { restore: 1, barrel: 1 } },
      { id: 'light', label: 'Walks and light stretching', points: { barrel: 1, cadillac: 1 } },
      { id: 'regular', label: 'Exercise most weeks', points: { reformer: 1, cadillac: 1 } },
      { id: 'high', label: 'Train five or more days a week', points: { chair: 1, reformer: 1 } },
    ],
  },
  {
    id: 'pace', q: 'How should a class feel?',
    options: [
      { id: 'slow', label: 'Slow and calming', points: { restore: 2, barrel: 1 }, me: 'like a slow, calming class' },
      { id: 'steady', label: 'Steady, not too easy', points: { cadillac: 2, reformer: 1, barrel: 1 }, me: 'like a steady pace' },
      { id: 'hard', label: 'Challenging, I want to sweat', points: { chair: 2, reformer: 2 }, me: 'like a challenge' },
      { id: 'mixed', label: 'A mix of everything', points: { reformer: 2, cadillac: 2 }, me: 'like variety' },
    ],
  },
  {
    id: 'outcome', q: 'What would you most like to notice after a month?',
    options: [
      { id: 'core', label: 'A stronger core', points: { reformer: 2, restore: 1, chair: 1 }, me: 'are hoping for a stronger core' },
      { id: 'ease', label: 'Everyday movement feels easier', points: { restore: 2, cadillac: 1 }, me: 'are hoping everyday movement will feel easier' },
      { id: 'tall', label: 'Standing taller', points: { cadillac: 2, barrel: 1 }, me: 'are hoping to stand taller' },
      { id: 'loose', label: 'Less stiffness', points: { barrel: 2, restore: 1 }, me: 'are hoping to feel less stiff' },
    ],
  },
];

const GENTLE = ['restore', 'cadillac'];

// answers: { goal: 'strength', body: 'none', ... }. Returns null if any is missing or unknown.
export function getResult(answers) {
  const picked = {};
  for (const q of QUESTIONS) {
    picked[q.id] = q.options.find((o) => o.id === answers?.[q.id]);
    if (!picked[q.id]) return null;
  }
  const { goal, body, experience, pace, outcome } = picked;

  if (body.id === 'pregnant') {
    return {
      topClass: 'talk', second: null, gentle: true, title: 'Let’s talk first',
      reasons: ['The right session depends on your stage and how you feel, so we’d rather talk to you than suggest a class from a quiz.'],
      care: 'Please get your doctor’s approval before starting or continuing exercise in pregnancy. Then message us with your stage and any advice you’ve been given.',
    };
  }

  // Safety comes before points: pain, injury or a recent birth allows only the
  // gentler classes, and Chair is only for people who already do Pilates.
  const gentle = Boolean(body.care) || goal.id === 'pain';
  const allowed = Object.keys(CLASSES).filter((c) =>
    gentle ? GENTLE.includes(c) : c !== 'chair' || ['months', 'year'].includes(experience.id));

  const score = (c) => Object.values(picked).reduce((sum, o) => sum + (o.points?.[c] || 0), 0);
  const goalRank = (c) => goal.points[c] || 0;
  const [topClass, second] = allowed.sort((a, b) => score(b) - score(a) || goalRank(b) - goalRank(a));

  const cls = CLASSES[topClass];
  const support = [pace, outcome].find((o) => o.points[topClass] === 2);
  const reasons = [
    `You ${goal.me}${support ? ` and you ${support.me}` : ''}. ${cls.name} ${cls.why}.`,
    body.care && `Because you ${body.care}, we’d start gently and build up from there.`,
    experience.beginner,
  ].filter(Boolean);

  return {
    topClass, second, gentle, title: cls.name, reasons,
    care: gentle ? 'Please check with your doctor or physio before you book, and tell your trainer before the session so they can adapt it.' : '',
  };
}
