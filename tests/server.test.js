import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { validateTrial } from '../api/_validateTrial.js';
import { istDate, escapeHtml, longDate } from '../api/_format.js';
import { templatePayload, sendTrialConfirmation } from '../api/_whatsapp.js';
import { trialDepositInr, validSignature } from '../api/_razorpay.js';
import { formatAddress, whatsappLink } from '../src/config/site.js';
import { studioSchema } from '../src/content/seo.js';

const ok = { name: 'Asha Rao', phone: '+91 98765 43210', date: '2027-01-04', time: '9:00 AM' };
const today = '2027-01-01';

test('a trial needs a mobile number but not an email', () => {
  assert.equal(validateTrial(ok, today).booking.phone, '9876543210');
  assert.match(validateTrial({ ...ok, phone: '' }, today).error, /10-digit/);
  assert.match(validateTrial({ ...ok, email: 'nope' }, today).error, /email/);
});

test('keeps the chosen plan only when it is a real one', () => {
  assert.equal(validateTrial({ ...ok, plan: 'Starter' }, today).booking.plan, 'Starter');
  assert.equal(validateTrial({ ...ok, plan: '<b>Free</b>' }, today).booking.plan, '');
  assert.equal(validateTrial(ok, today).booking.plan, '');
});

test('rejects past dates, Sundays, unknown slots and junk', () => {
  assert.ok(validateTrial({ ...ok, date: '2026-12-31' }, today).error);
  assert.match(validateTrial({ ...ok, date: '2027-01-03' }, today).error, /Sunday/);
  assert.ok(validateTrial({ ...ok, time: '6:00 PM' }, today).error);
  assert.ok(validateTrial({ ...ok, date: '2027-13-45' }, today).error);
  assert.ok(validateTrial(undefined, today).error);
});

test('dates are Indian dates even though the server runs in UTC', () => {
  const lateEveningUtc = new Date('2027-01-01T20:00:00Z'); // 1:30 AM on the 2nd in India
  assert.equal(istDate(0, lateEveningUtc), '2027-01-02');
  assert.equal(istDate(1, lateEveningUtc), '2027-01-03');
  assert.match(longDate('2027-01-04'), /Monday/);
});

test('WhatsApp template parameters are never empty or multi-line', () => {
  const params = templatePayload('91', 't', ['a\n b', '']).template.components[0].parameters;
  assert.deepEqual(params.map((p) => p.text), ['a b', '-']);
});

test('WhatsApp confirmation: skipped when unconfigured, sent to the lead when configured', async (t) => {
  const booking = validateTrial(ok, today).booking;
  assert.deepEqual(await sendTrialConfirmation(booking), { skipped: true });
  process.env.WHATSAPP_ACCESS_TOKEN = 'x'; process.env.WHATSAPP_PHONE_NUMBER_ID = '1';
  t.after(() => { delete process.env.WHATSAPP_ACCESS_TOKEN; delete process.env.WHATSAPP_PHONE_NUMBER_ID; });
  const f = t.mock.method(globalThis, 'fetch', async () => new Response('{}'));
  assert.deepEqual(await sendTrialConfirmation(booking), { sent: true });
  const sent = JSON.parse(f.mock.calls[0].arguments[1].body);
  assert.equal(sent.to, '919876543210');
  assert.equal(sent.template.components[0].parameters.length, 4);
});

test('deposits are off unless an amount and Razorpay keys are set', () => {
  assert.equal(trialDepositInr(), 0);
  process.env.TRIAL_DEPOSIT_INR = '200';
  assert.equal(trialDepositInr(), 0);
  Object.assign(process.env, { RAZORPAY_KEY_ID: 'k', RAZORPAY_KEY_SECRET: 's' });
  assert.equal(trialDepositInr(), 200);
});

test('payment signatures', () => {
  const sig = crypto.createHmac('sha256', 's').update('o|p').digest('hex');
  assert.equal(validSignature('o', 'p', sig, 's'), true);
  assert.equal(validSignature('o', 'other', sig, 's'), false);
  assert.equal(validSignature('o', 'p', undefined, 's'), false);
  assert.equal(validSignature('o', 'p', sig, ''), false);
});

test('address, once filled in, reaches the text and the structured data', () => {
  const a = { street: '1 Test Rd', landmark: 'Opp X', locality: 'NIBM', city: 'Pune', region: 'Maharashtra', postalCode: '411000' };
  assert.equal(formatAddress(a), '1 Test Rd, Opp X, NIBM, Pune, Maharashtra 411000');
  assert.equal(studioSchema(a).address.streetAddress, '1 Test Rd, Opp X, NIBM');
  assert.equal(studioSchema(a).address.postalCode, '411000');
});

test('helpers', () => {
  assert.equal(escapeHtml('<a href="x">&'), '&lt;a href=&quot;x&quot;&gt;&amp;');
  assert.ok(whatsappLink().includes(encodeURIComponent('book a trial session at Vigour Pilates')));
});
