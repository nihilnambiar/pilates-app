export const escapeHtml = (v) =>
  String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// YYYY-MM-DD in India, `offsetDays` from now. Vercel functions run in UTC.
export const istDate = (offsetDays = 0, now = new Date()) =>
  new Date(now.getTime() + (5.5 * 60 + offsetDays * 24 * 60) * 60 * 1000).toISOString().slice(0, 10);

export const longDate = (iso) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-IN', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
  });
