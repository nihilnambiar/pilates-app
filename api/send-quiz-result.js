import { Resend } from 'resend';
import { escapeHtml } from './_format.js';
import { normalizeIndianMobile } from '../src/utils/phone.js';
import { CLASSES, getResult } from '../src/content/quiz.js';
import { whatsappLink } from '../src/config/site.js';

const resend = new Resend(process.env.RESEND_API_KEY);

const COLORS = { reformer: '#1E80C2', barrel: '#6f8f14', restore: '#2f8f6b', chair: '#c9551f', cadillac: '#8b4fd1', talk: '#c80a58' };

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  // Email is optional: a quiz lead with only a phone number still alerts the studio.
  // The result is worked out here from the answers, never taken from the browser.
  const { email, answers } = req.body || {};
  const name = escapeHtml(req.body?.name);
  const phone = normalizeIndianMobile(req.body?.phone);
  const result = getResult(answers);
  if (!name || !result || (!email && !phone)) return res.status(400).json({ error: 'Missing fields' });

  const firstName = name.split(' ')[0];
  const isTalk = result.topClass === 'talk';
  const color = COLORS[result.topClass];
  const second = CLASSES[result.second];
  const paragraphs = [
    ...result.reasons,
    result.care && `Before you book: ${result.care}`,
    second && `Also worth trying: ${second.name}. It ${second.why}.`,
  ].filter(Boolean);
  const cta = isTalk
    ? { label: 'Message us on WhatsApp', url: whatsappLink('Hi, I took the class quiz and I’d like some advice before I book.') }
    : { label: 'Book a trial session', url: 'https://vigourpilates.com/#trial' };

  const html = `<!DOCTYPE html>
<html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f9f6f1;font-family:Georgia,'Times New Roman',serif;">
<div style="max-width:560px;margin:0 auto;padding:48px 24px 40px;">

  <!-- Logo -->
  <div style="margin-bottom:40px;">
    <p style="margin:0;font-family:Arial,sans-serif;font-size:11px;letter-spacing:0.2em;text-transform:uppercase;color:#c9a84c;font-weight:600;">Vigour Pilates Studio</p>
  </div>

  <!-- Greeting -->
  <p style="font-size:22px;color:#1a1a1a;margin:0 0 24px;line-height:1.4;font-weight:normal;">
    Hi ${firstName},
  </p>

  <p style="font-size:16px;color:#3a3a3a;line-height:1.8;margin:0 0 20px;">
    Here’s your class quiz result.
  </p>

  <!-- Class recommendation -->
  <div style="margin:28px 0;padding:24px;background:#fff;border-left:3px solid ${color};border-radius:0 8px 8px 0;">
    ${isTalk ? '' : `<p style="margin:0 0 8px;font-family:Arial,sans-serif;font-size:14px;color:${color};">We suggest you start with</p>`}
    <p style="margin:0;font-size:20px;color:#1a1a1a;font-weight:bold;">${result.title}</p>
  </div>

  ${paragraphs.map((p) => `<p style="font-size:16px;color:#3a3a3a;line-height:1.8;margin:0 0 20px;">${p}</p>`).join('\n  ')}

  ${isTalk ? '' : `<p style="font-size:16px;color:#3a3a3a;line-height:1.8;margin:0 0 20px;">
    A trial session is ₹1,000 and takes an hour.
  </p>`}

  <div style="margin:28px 0;">
    <a href="${cta.url}" style="display:inline-block;background:#c9a84c;color:#fff;padding:14px 28px;border-radius:8px;text-decoration:none;font-family:Arial,sans-serif;font-weight:600;font-size:14px;">${cta.label}</a>
  </div>

  <p style="font-size:16px;color:#3a3a3a;line-height:1.8;margin:0 0 8px;">
    Any questions at all — just reply to this email. We're happy to help.
  </p>

  <p style="font-size:16px;color:#3a3a3a;line-height:1.8;margin:0 0 8px;">
    Warmly,
  </p>
  <p style="font-size:16px;color:#1a1a1a;font-weight:bold;margin:0 0 4px;">The Vigour Team</p>
  <p style="font-family:Arial,sans-serif;font-size:13px;color:#999;margin:0;">Vigour Pilates Studio, Pune</p>

  <div style="margin:40px 0 24px;border-top:1px solid #e8e0d4;"></div>

  <p style="font-family:Arial,sans-serif;font-size:12px;color:#bbb;margin:0;line-height:1.8;">
    <a href="https://vigourpilates.com" style="color:#bbb;text-decoration:none;">vigourpilates.com</a> · +91 70702 11070
  </p>

</div>
</body></html>`;

  const text = [`Hi ${firstName},`, isTalk ? result.title : `We suggest you start with ${result.title}.`, ...paragraphs,
    `${cta.label}: ${cta.url}`, 'Any questions? Just reply to this email.', 'The Vigour Team\nVigour Pilates Studio, Pune\nvigourpilates.com | +91 70702 11070'].join('\n\n');

  const adminHtml = `<p>New quiz result</p><table><tr><td>Name</td><td>${name}</td></tr><tr><td>Phone</td><td>${phone ? `+91 ${phone}` : '—'}</td></tr><tr><td>Email</td><td>${escapeHtml(email) || '—'}</td></tr><tr><td>Result</td><td>${result.title}</td></tr></table>`;

  // Resend reports most failures in the reply instead of throwing.
  const send = async (message) => {
    try {
      const { error } = await resend.emails.send({ from: 'Vigour Pilates Studio <hello@vigourpilates.com>', ...message });
      if (error) console.error('Quiz email error:', error);
      return !error;
    } catch (err) {
      console.error('Quiz email error:', err);
      return false;
    }
  };

  const [reportSent] = await Promise.all([
    email ? send({ to: email, subject: isTalk ? `${firstName}, let’s talk before you book` : `${firstName}, we suggest starting with ${result.title}`, html, text }) : true,
    send({ to: 'get2nihil17@gmail.com', subject: `Quiz result: ${name}, ${result.title}`, html: adminHtml }),
  ]);
  if (!reportSent) return res.status(502).json({ error: 'Failed to send email' });
  return res.status(200).json({ success: true });
}
