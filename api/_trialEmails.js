import { Resend } from 'resend';
import { formatAddress } from '../src/config/site.js';
import { escapeHtml, longDate } from './_format.js';


// Emails the studio, and the guest too when they gave an email address.
// Never rejects: a booking must not fail because an email did.
export async function sendTrialEmails(booking) {
  if (!process.env.RESEND_API_KEY) return console.error('Trial emails skipped: RESEND_API_KEY is not set');
  const resend = new Resend(process.env.RESEND_API_KEY);
  const { email, phone, date, time } = booking;
  const name = escapeHtml(booking.name);
  const message = escapeHtml(booking.message);
  const firstName = name.trim().split(/\s+/)[0];
  const preferredDate = longDate(date);
  const address = escapeHtml(formatAddress());

  const html = `<!DOCTYPE html>
<html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f9f6f1;font-family:Georgia,'Times New Roman',serif;">
<div style="max-width:560px;margin:0 auto;padding:48px 24px 40px;">

  <!-- Logo -->
  <div style="margin-bottom:40px;">
    <p style="margin:0;font-family:Arial,sans-serif;font-size:11px;letter-spacing:0.2em;text-transform:uppercase;color:#c9a84c;font-weight:600;">Vigour Pilates Studio</p>
  </div>

  <p style="font-size:22px;color:#1a1a1a;margin:0 0 24px;line-height:1.4;font-weight:normal;">Hi ${firstName},</p>

  <p style="font-size:16px;color:#3a3a3a;line-height:1.8;margin:0 0 16px;">
    We just received your trial session request — and we're excited to have you experience Pilates with us.
  </p>

  <p style="font-size:16px;color:#3a3a3a;line-height:1.8;margin:0 0 16px;">
    You're booked in for <strong style="color:#1a1a1a;">${preferredDate}</strong> at <strong style="color:#1a1a1a;">${time}</strong> — your spot is reserved.<br/>
    One of our team members may still reach out via call or WhatsApp to say hi before your session.
  </p>

  <p style="font-size:16px;color:#3a3a3a;line-height:1.8;margin:0 0 28px;">
    Need to change the time? Just reply to this email or message us on WhatsApp.
  </p>

  <div style="margin:0 0 8px;border-top:1px solid #e8e0d4;"></div>

  <p style="font-family:Arial,sans-serif;font-size:13px;font-weight:600;color:#1a1a1a;margin:24px 0 12px;letter-spacing:0.01em;">Here's how to prepare for your session:</p>
  <ul style="padding-left:20px;margin:0 0 28px;">
    <li style="font-size:15px;color:#3a3a3a;line-height:2.2;">Wear comfortable, form-fitting clothes</li>
    <li style="font-size:15px;color:#3a3a3a;line-height:2.2;">Grip socks are recommended (available at the studio if needed)</li>
    <li style="font-size:15px;color:#3a3a3a;line-height:2.2;">Bring a water bottle</li>
    <li style="font-size:15px;color:#3a3a3a;line-height:2.2;">Arrive 5 minutes early so we can get you settled in</li>
  </ul>

  <div style="margin:0 0 8px;border-top:1px solid #e8e0d4;"></div>

  <p style="font-family:Arial,sans-serif;font-size:13px;font-weight:600;color:#1a1a1a;margin:24px 0 12px;letter-spacing:0.01em;">Trial Details:</p>
  <ul style="padding-left:20px;margin:0 0 28px;">
    <li style="font-size:15px;color:#3a3a3a;line-height:2.2;">Session Fee: <strong style="color:#1a1a1a;">₹1,000</strong> (pay at the studio via cash or UPI)</li>
    <li style="font-size:15px;color:#3a3a3a;line-height:2.2;">Where: ${address}</li>
    <li style="font-size:15px;color:#3a3a3a;line-height:2.2;">Experience Level: Absolute beginners welcome</li>
  </ul>

  <p style="font-size:16px;color:#3a3a3a;line-height:1.8;margin:0 0 28px;">
    You don't need any prior experience — your instructor will guide you step-by-step. Most of our members start exactly where you are, and within a few sessions, they begin to feel stronger, more flexible, and more confident in their body.
  </p>

  <div style="margin:0 0 28px;border-top:1px solid #e8e0d4;"></div>

  <p style="font-size:16px;color:#3a3a3a;line-height:1.8;margin:0 0 24px;">
    We're looking forward to welcoming you to the studio, ${firstName} — this could be the start of something really powerful for your body and mind.
  </p>

  <p style="font-size:16px;color:#3a3a3a;line-height:1.8;margin:0 0 8px;">See you soon,</p>
  <p style="font-size:16px;color:#1a1a1a;font-weight:bold;margin:0 0 4px;">The Vigour Team</p>
  <p style="font-family:Arial,sans-serif;font-size:13px;color:#999;margin:0;">Vigour Pilates Studio, Pune</p>

  <div style="margin:40px 0 24px;border-top:1px solid #e8e0d4;"></div>

  <p style="font-family:Arial,sans-serif;font-size:12px;color:#bbb;margin:0;line-height:1.8;">
    Questions? Reply to this email or call us at <a href="tel:+917070211070" style="color:#c9a84c;text-decoration:none;">+91 70702 11070</a><br>
    <a href="https://vigourpilates.com" style="color:#bbb;text-decoration:none;">vigourpilates.com</a>
  </p>

</div>
</body></html>`;

  const adminHtml = `<!DOCTYPE html>
<html><head><meta charset="UTF-8"></head>
<body style="margin:0;padding:24px;background:#fff;font-family:Arial,sans-serif;">
<p style="font-size:13px;color:#888;margin:0 0 16px;">New trial booking via vigourpilates.com</p>
<table style="border-collapse:collapse;font-size:14px;">
  <tr><td style="padding:6px 16px 6px 0;color:#888;">Name</td><td style="color:#111;font-weight:600;">${name}</td></tr>
  <tr><td style="padding:6px 16px 6px 0;color:#888;">Email</td><td style="color:#111;">${escapeHtml(email) || '—'}</td></tr>
  ${phone ? `<tr><td style="padding:6px 16px 6px 0;color:#888;">Phone</td><td style="color:#111;">${phone}</td></tr>` : ''}
  ${preferredDate ? `<tr><td style="padding:6px 16px 6px 0;color:#888;">Date</td><td style="color:#111;">${preferredDate}</td></tr>` : ''}
  ${time ? `<tr><td style="padding:6px 16px 6px 0;color:#888;">Time</td><td style="color:#111;font-weight:600;">${time}</td></tr>` : ''}
  ${booking.plan ? `<tr><td style="padding:6px 16px 6px 0;color:#888;">Selected plan</td><td style="color:#111;font-weight:600;">${escapeHtml(booking.plan)}</td></tr>` : ''}
  ${message ? `<tr><td style="padding:6px 16px 6px 0;color:#888;vertical-align:top;">Note</td><td style="color:#555;font-style:italic;">"${message}"</td></tr>` : ''}
</table>
<p style="font-size:12px;color:#bbb;margin-top:20px;"><a href="https://vigourpilates.com/admin/trials" style="color:#c9a84c;">View in admin panel →</a></p>
</body></html>`;

  const text = `Hi ${firstName},\n\nWe just received your trial session request — and we're excited to have you experience Pilates with us.\n\nYou're booked in for ${preferredDate} at ${time} — your spot is reserved. One of our team members may still reach out via call or WhatsApp to say hi before your session.\n\nNeed to change the time? Just reply to this email or message us on WhatsApp.\n\n---\n\nHere's how to prepare:\n- Wear comfortable, form-fitting clothes\n- Grip socks are recommended (available at the studio if needed)\n- Bring a water bottle\n- Arrive 5 minutes early\n\nTrial Details:\n- Session Fee: ₹1,000 (pay at the studio via cash or UPI)\n- Where: ${address}\n- Experience Level: Absolute beginners welcome\n\nYou don't need any prior experience — your instructor will guide you step-by-step. Most of our members start exactly where you are, and within a few sessions, they begin to feel stronger, more flexible, and more confident in their body.\n\n---\n\nWe're looking forward to welcoming you to the studio, ${firstName} — this could be the start of something really powerful for your body and mind.\n\nSee you soon,\nThe Vigour Team\nVigour Pilates Studio, Pune\n\nQuestions? Reply here or call us at +91 70702 11070\nvigourpilates.com`;

  const jobs = [
    resend.emails.send({
      from: 'Vigour Pilates Studio <hello@vigourpilates.com>',
      to: 'get2nihil17@gmail.com',
      subject: `New trial booking — ${booking.name}`,
      html: adminHtml,
    }),
  ];
  if (email) {
    jobs.push(resend.emails.send({
      from: 'Vigour Pilates Studio <hello@vigourpilates.com>',
      to: email,
      subject: `${booking.name.trim().split(/\s+/)[0]}, you're booked for your trial 🌿`,
      html,
      text,
    }));
  }

  // Resend reports API failures in `error` rather than by rejecting.
  for (const r of await Promise.allSettled(jobs)) {
    const err = r.status === 'rejected' ? r.reason : r.value?.error;
    if (err) console.error('Trial email failed:', err);
  }
}
