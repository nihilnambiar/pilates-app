// Daily cron (see vercel.json): 12:30 UTC = 6 PM IST. Reminds everyone who has
// a trial tomorrow. Vercel sends CRON_SECRET as a bearer token.
import { db } from './_firebaseAdmin.js';
import { FieldValue } from 'firebase-admin/firestore';
import { istDate } from './_format.js';
import { sendTrialReminder, whatsappConfigured } from './_whatsapp.js';

export default async function handler(req, res) {
  if (!process.env.CRON_SECRET || req.headers.authorization !== `Bearer ${process.env.CRON_SECRET}`) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  if (!whatsappConfigured()) return res.status(200).json({ skipped: 'WhatsApp is not configured' });

  const snap = await db.collection('trialBookings').where('date', '==', istDate(1)).get();
  const due = snap.docs.filter((d) => {
    const b = d.data();
    return b.status !== 'cancelled' && !b.reminderSentAt && /^\d{10}$/.test(b.phone || '');
  });

  const results = await Promise.allSettled(due.map(async (d) => {
    await sendTrialReminder(d.data());
    await d.ref.update({ reminderSentAt: FieldValue.serverTimestamp() });
  }));
  const failed = results.filter((r) => r.status === 'rejected');
  failed.forEach((r) => console.error('Trial reminder failed:', r.reason));

  res.status(failed.length ? 500 : 200).json({ sent: due.length - failed.length, failed: failed.length });
}
