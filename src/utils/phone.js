// Returns the bare 10-digit Indian mobile number, or null if it isn't one.
// Accepts the usual ways people type it: +91 98765 43210, 098765-43210, 9876543210.
export function normalizeIndianMobile(input) {
  const raw = String(input ?? '').trim();
  if (!/^\+?[\d\s().-]+$/.test(raw)) return null;
  const digits = raw.replace(/\D/g, '').replace(/^(?:0091|91|0)(?=\d{10}$)/, '');
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}

export const PHONE_ERROR = 'Please enter a valid 10-digit Indian mobile number.';
