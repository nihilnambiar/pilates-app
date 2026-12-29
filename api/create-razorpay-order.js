import { plans } from '../src/content/home.js';
import { razorpay, trialDepositInr } from './_razorpay.js';

// Creates an order for a plan ({ planName }) or a trial deposit ({ bookingId }).
// The amount always comes from the server, never from the browser.
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    return res.status(500).json({ error: 'Razorpay not configured' });
  }

  const { planName, bookingId } = req.body || {};
  let amount, receipt, notes;

  try {
    if (bookingId) {
      amount = trialDepositInr();
      if (!amount) return res.status(400).json({ error: 'Deposits are not enabled' });
      if (typeof bookingId !== 'string' || !/^[A-Za-z0-9]{10,40}$/.test(bookingId)) {
        return res.status(400).json({ error: 'Invalid booking' });
      }
      const { db } = await import('./_firebaseAdmin.js');
      const snap = await db.collection('trialBookings').doc(bookingId).get();
      if (!snap.exists) return res.status(404).json({ error: 'Booking not found' });
      if (snap.data().paymentStatus === 'paid') return res.status(409).json({ error: 'Deposit already paid' });
      receipt = `trial_${bookingId}`;
      notes = { type: 'trial_deposit', bookingId };
    } else {
      const plan = plans.find((p) => p.name === planName);
      if (!plan) return res.status(400).json({ error: 'Unknown plan' });
      amount = plan.amount;
      receipt = `vigour_${plan.name.replace(/\s+/g, '_').toLowerCase()}_${Date.now()}`;
      notes = { type: 'plan', planName: plan.name, studio: 'Vigour Pilates Studio' };
    }

    const order = await razorpay('/orders', {
      method: 'POST',
      body: JSON.stringify({ amount: amount * 100, currency: 'INR', receipt, notes }), // paise
    });
    res.status(200).json({ orderId: order.id, amount: order.amount, key: process.env.RAZORPAY_KEY_ID });
  } catch (err) {
    console.error('create-razorpay-order:', err);
    res.status(500).json({ error: 'Order creation failed' });
  }
}
