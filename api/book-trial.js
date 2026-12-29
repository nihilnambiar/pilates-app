import { db, TRIAL_CAPACITY } from './_firebaseAdmin.js';
import { FieldValue } from 'firebase-admin/firestore';
import { validateTrial } from './_validateTrial.js';
import { sendTrialEmails } from './_trialEmails.js';
import { sendTrialConfirmation, sendStudioAlert } from './_whatsapp.js';
import { trialDepositInr } from './_razorpay.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { booking, error } = validateTrial(req.body);
  if (error) return res.status(400).json({ error });
  const { name, email, phone, date, time, plan, message } = booking;

  const trialRef = db.collection('trialBookings').doc();
  const studioRef = db.collection('studio_bookings').doc();

  try {
    await db.runTransaction(async (tx) => {
      const [studioSnap, trialSnap] = await Promise.all([
        tx.get(db.collection('studio_bookings').where('date', '==', date).where('time', '==', time).where('status', '==', 'confirmed')),
        tx.get(db.collection('trialBookings').where('date', '==', date).where('time', '==', time)),
      ]);

      const studioCount = studioSnap.size;
      const trialCount = trialSnap.docs.filter(d => d.data().status !== 'cancelled').length;

      if (studioCount + trialCount >= TRIAL_CAPACITY) {
        throw new Error('SLOT_FULL');
      }

      tx.set(trialRef, {
        name, email, phone, date, time, plan, message,
        status: 'pending',
        paymentStatus: 'unpaid',
        createdAt: FieldValue.serverTimestamp(),
      });

      tx.set(studioRef, {
        name, memberName: name, email,
        date, time,
        status: 'confirmed',
        isTrial: true,
        createdAt: FieldValue.serverTimestamp(),
      });
    });
  } catch (err) {
    if (err.message === 'SLOT_FULL') {
      return res.status(409).json({ error: 'This slot just filled up. Please pick another time.' });
    }
    console.error('book-trial error:', err);
    return res.status(500).json({ error: 'Booking failed. Please try again.' });
  }

  // The booking is saved; a failed message must not turn it into an error.
  const [whatsapp, studio] = await Promise.allSettled([
    sendTrialConfirmation(booking),
    sendStudioAlert(booking),
    sendTrialEmails(booking),
  ]);
  for (const r of [whatsapp, studio]) if (r.status === 'rejected') console.error(r.reason);

  res.status(200).json({
    success: true,
    bookingId: trialRef.id,
    whatsappSent: whatsapp.value?.sent === true,
    depositInr: trialDepositInr(),
  });
}
