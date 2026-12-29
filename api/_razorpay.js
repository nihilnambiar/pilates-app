import crypto from 'crypto';

const configured = () => Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);

// Optional trial deposit in rupees. 0 (off) until the studio sets TRIAL_DEPOSIT_INR.
export function trialDepositInr() {
  const n = Number(process.env.TRIAL_DEPOSIT_INR);
  return configured() && Number.isFinite(n) && n >= 1 ? Math.round(n) : 0;
}

export async function razorpay(path, init = {}) {
  const auth = Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString('base64');
  const res = await fetch(`https://api.razorpay.com/v1${path}`, {
    ...init,
    headers: { Authorization: `Basic ${auth}`, 'Content-Type': 'application/json' },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.description || `Razorpay ${path} failed: ${res.status}`);
  return data;
}

export function validSignature(orderId, paymentId, signature, secret = process.env.RAZORPAY_KEY_SECRET) {
  if (!secret || typeof signature !== 'string') return false;
  const expected = crypto.createHmac('sha256', secret).update(`${orderId}|${paymentId}`).digest('hex');
  return signature.length === expected.length &&
    crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
}
