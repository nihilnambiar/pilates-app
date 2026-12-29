// Single source of truth for studio facts. Used by the React app, the build-time
// pre-renderer and the /api functions, so keep it free of browser or Vite globals.
import { address } from './address.js';

export const SITE_URL = 'https://vigourpilates.com';
export const STUDIO_NAME = 'Vigour Pilates Studio';

export const PHONE_E164 = '+917070211070';
export const PHONE_DISPLAY = '+91 70702 11070';

export const WHATSAPP_TRIAL_MESSAGE = 'Hi, I’d like to book a trial session at Vigour Pilates';

export const whatsappLink = (message = WHATSAPP_TRIAL_MESSAGE) =>
  `https://wa.me/${PHONE_E164.replace('+', '')}?text=${encodeURIComponent(message)}`;

export const ADDRESS = address;

// "Street, Landmark, Locality, Pune, Maharashtra 411xxx", skipping blank parts.
export const formatAddress = (a = ADDRESS) =>
  [a.street, a.landmark, a.locality, a.city, [a.region, a.postalCode].filter(Boolean).join(' ')]
    .filter(Boolean)
    .join(', ');

export const DIRECTIONS_URL = 'https://share.google/nFWKDIzAMm9hc5J24';
export const GOOGLE_REVIEWS_URL = 'https://share.google/nFWKDIzAMm9hc5J24';
export const INSTAGRAM_URL = 'https://www.instagram.com/vigourpilatessstudio/';

// Google Tag Manager container. Public by design; it is visible in the page source.
export const GTM_ID = 'GTM-PFTQ7P5H';

export const RATING = '4.9';

// Set to true once the Razorpay keys are in Vercel. Shows "Pay for it online" in the trial form.
export const ONLINE_PLAN_PAYMENTS = false;

export const TRIAL_PRICE = 1000;
