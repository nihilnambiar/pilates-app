import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { TRIAL_SLOTS, TRIAL_CAPACITY } from '../src/config/trial.js';

if (!getApps().length) {
  initializeApp({
    credential: cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)),
  });
}

export const db = getFirestore();

export { TRIAL_SLOTS, TRIAL_CAPACITY };

export async function getTrialAvailability(date) {
  const counts = {};
  TRIAL_SLOTS.forEach(t => { counts[t] = 0; });

  const [studioSnap, trialSnap] = await Promise.all([
    db.collection('studio_bookings').where('date', '==', date).where('status', '==', 'confirmed').get(),
    db.collection('trialBookings').where('date', '==', date).get(),
  ]);

  studioSnap.docs.forEach(d => {
    const { time } = d.data();
    if (time in counts) counts[time] += 1;
  });
  trialSnap.docs.forEach(d => {
    const { time, status } = d.data();
    if (status === 'cancelled') return;
    if (time in counts) counts[time] += 1;
  });

  const available = {};
  TRIAL_SLOTS.forEach(t => { available[t] = Math.max(0, TRIAL_CAPACITY - counts[t]); });
  return available;
}
