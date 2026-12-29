// WhatsApp Cloud API (Meta). Business-initiated messages must use pre-approved
// templates; see docs/launch-setup.md for the exact template text to submit.
import { formatAddress } from '../src/config/site.js';
import { longDate } from './_format.js';

const GRAPH_VERSION = process.env.WHATSAPP_GRAPH_VERSION || 'v23.0';

export const whatsappConfigured = () =>
  Boolean(process.env.WHATSAPP_ACCESS_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID);

// Template parameters may not be empty or contain newlines, tabs or long runs of spaces.
const clean = (v) => String(v || '-').replace(/\s+/g, ' ').trim().slice(0, 500) || '-';

export function templatePayload(to, name, params) {
  return {
    messaging_product: 'whatsapp',
    to,
    type: 'template',
    template: {
      name,
      language: { code: process.env.WHATSAPP_TEMPLATE_LANG || 'en' },
      components: [{ type: 'body', parameters: params.map((p) => ({ type: 'text', text: clean(p) })) }],
    },
  };
}

async function sendTemplate(to, name, params) {
  if (!whatsappConfigured()) return { skipped: true };
  const res = await fetch(
    `https://graph.facebook.com/${GRAPH_VERSION}/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.WHATSAPP_ACCESS_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(templatePayload(to, name, params)),
      signal: AbortSignal.timeout(8000),
    },
  );
  if (!res.ok) throw new Error(`WhatsApp ${name} failed: ${res.status} ${await res.text()}`);
  return { sent: true };
}

const firstName = (name) => String(name).trim().split(/\s+/)[0];

// Booking phones are stored as bare 10-digit Indian mobiles.
export const sendTrialConfirmation = (b) =>
  sendTemplate(`91${b.phone}`, 'trial_confirmation', [firstName(b.name), longDate(b.date), b.time, formatAddress()]);

export const sendTrialReminder = (b) =>
  sendTemplate(`91${b.phone}`, 'trial_reminder', [firstName(b.name), longDate(b.date), b.time, formatAddress()]);

export const sendStudioAlert = (b) => {
  const to = process.env.STUDIO_WHATSAPP_NUMBER; // with country code, digits only
  if (!to) return Promise.resolve({ skipped: true });
  return sendTemplate(to, 'studio_new_trial', [b.name, `+91 ${b.phone}`, longDate(b.date), b.time]);
};
