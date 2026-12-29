import { normalizeIndianMobile, PHONE_ERROR } from '../src/utils/phone.js';
import { TRIAL_SLOTS } from '../src/config/trial.js';
import { plans } from '../src/content/home.js';
import { istDate } from './_format.js';

// Returns { booking } or { error }. Pure, so it can be tested without Firebase.
export function validateTrial(body, today = istDate()) {
  const text = (v, max) => String(v ?? '').trim().slice(0, max);
  const name = text(body?.name, 100);
  const email = text(body?.email, 200).toLowerCase();
  const date = text(body?.date, 10);
  const time = text(body?.time, 10);
  const phone = normalizeIndianMobile(body?.phone);

  if (!name || !date || !time) return { error: 'Missing required fields' };
  if (!phone) return { error: PHONE_ERROR };
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: 'Please enter a valid email address, or leave it blank.' };
  if (!TRIAL_SLOTS.includes(time)) return { error: 'Invalid time slot' };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) return { error: 'Invalid date' };
  if (date < today) return { error: 'Please pick a date that has not passed.' };
  if (new Date(`${date}T00:00:00Z`).getUTCDay() === 0) return { error: 'Studio is closed on Sundays' };

  // Only a real plan name is kept; anything else is dropped rather than losing the lead.
  const plan = plans.some((p) => p.name === body?.plan) ? body.plan : '';

  return { booking: { name, email, phone, date, time, plan, message: text(body?.message, 1000) } };
}
