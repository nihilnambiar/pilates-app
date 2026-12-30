import test from 'node:test';
import assert from 'node:assert/strict';
import { QUESTIONS, CLASSES, getResult } from '../src/content/quiz.js';

const every = QUESTIONS.reduce((list, q) => list.flatMap((a) => q.options.map((o) => ({ ...a, [q.id]: o.id }))), [{}]);
const results = every.map((a) => [a, getResult(a)]);

test('every possible set of answers gets a complete result', () => {
  for (const [a, r] of results) {
    assert.ok(r.title && r.reasons.length, JSON.stringify(a));
    if (a.body !== 'pregnant') assert.ok(CLASSES[r.topClass] && CLASSES[r.second] && r.topClass !== r.second);
  }
});

test('pain, injury or recent birth only ever gets the gentler classes, with a warning', () => {
  for (const [a, r] of results) {
    if (a.body === 'pregnant' || (a.body === 'none' && a.goal !== 'pain')) continue;
    assert.ok(['restore', 'cadillac'].includes(r.topClass) && ['restore', 'cadillac'].includes(r.second), JSON.stringify(a));
    assert.match(r.care, /doctor or physio/);
  }
});

test('pregnancy never gets a class', () => {
  for (const [a, r] of results) if (a.body === 'pregnant') assert.deepEqual([r.topClass, r.second], ['talk', null]);
});

test('beginners are never sent to Chair, even as a second choice', () => {
  for (const [a, r] of results) if (['new', 'few'].includes(a.experience)) assert.ok(![r.topClass, r.second].includes('chair'));
});

test('every class can be suggested to people free to take any of them, and none takes over', () => {
  const healthy = results.filter(([a]) => a.body === 'none' && a.goal !== 'pain' && ['months', 'year'].includes(a.experience));
  for (const c of Object.keys(CLASSES)) {
    const share = healthy.filter(([, r]) => r.topClass === c).length / healthy.length;
    assert.ok(share > 0.05 && share < 0.4, `${c}: ${share}`);
  }
});

test('typical visitors', () => {
  const who = (goal, body, experience, activity, pace, outcome) => getResult({ goal, body, experience, activity, pace, outcome }).topClass;
  assert.equal(who('strength', 'none', 'new', 'regular', 'hard', 'core'), 'reformer');
  assert.equal(who('sport', 'none', 'year', 'high', 'hard', 'core'), 'chair');
  assert.equal(who('flexibility', 'none', 'new', 'low', 'slow', 'loose'), 'barrel');
  assert.equal(who('posture', 'none', 'few', 'light', 'steady', 'tall'), 'cadillac');
  assert.equal(who('strength', 'back', 'new', 'regular', 'steady', 'core'), 'restore');
  assert.equal(who('pain', 'back', 'new', 'low', 'slow', 'ease'), 'restore');
});

test('incomplete or made-up answers get nothing', () => {
  assert.equal(getResult({}), null);
  assert.equal(getResult(undefined), null);
  assert.equal(getResult({ ...every[0], goal: 'constructor' }), null);
});

test('the result email is worked out on the server, and a failed email is reported', async (t) => {
  process.env.RESEND_API_KEY = 're_test';
  t.after(() => { delete process.env.RESEND_API_KEY; });
  const { default: handler } = await import('../api/send-quiz-result.js');
  t.mock.method(console, 'error', () => {});
  let status = 200;
  const sent = [];
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    sent.push(JSON.parse(init.body));
    return new Response(JSON.stringify(status === 200 ? { id: '1' } : { name: 'x', message: 'down', statusCode: status }), { status, headers: { 'Content-Type': 'application/json' } });
  });
  const post = async (body) => {
    const out = {};
    const res = { status: (c) => { out.code = c; return res; }, json: (j) => { out.json = j; return res; } };
    await handler({ method: 'POST', body }, res);
    return out;
  };
  const answers = { goal: 'strength', body: 'joints', experience: 'new', activity: 'regular', pace: 'hard', outcome: 'core' };
  const lead = { name: '<b>Asha</b>', email: 'a@example.com', phone: '9876543210', answers };

  assert.equal((await post({ ...lead, topClass: 'chair', analysis: 'injected' })).code, 200);
  const report = sent.find((m) => m.to === 'a@example.com');
  assert.match(report.html, /doctor or physio/);
  assert.doesNotMatch(report.html, /Chair|injected|<b>Asha|undefined/);

  sent.length = 0;
  await post({ ...lead, answers: { ...answers, body: 'pregnant' } });
  assert.match(sent.find((m) => m.to === 'a@example.com').html, /wa\.me/);

  assert.equal((await post({ ...lead, answers: {} })).code, 400);
  status = 500;
  assert.equal((await post(lead)).code, 502);
});
