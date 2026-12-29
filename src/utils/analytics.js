// All tracking goes through Google Tag Manager. GA4 and the Meta Pixel are tags
// inside the GTM container (see docs/launch-setup.md), so there is one ID here.
import { GTM_ID } from '../config/site';

export function track(event, params = {}) {
  window.dataLayer = window.dataLayer || [];
  // Tag Manager remembers values between events, so clear the ones this event lacks.
  window.dataLayer.push({ link_location: undefined, plan_name: undefined, contact_given: undefined, event, ...params });
}

export function initAnalytics() {
  // One listener covers every WhatsApp, phone and directions link on the site.
  document.addEventListener('click', (e) => {
    const link = e.target.closest?.('a[href]');
    if (!link) return;
    const href = link.getAttribute('href');
    const location = link.dataset.location || 'page';
    if (link.dataset.track) track(link.dataset.track, { link_location: location });
    else if (href.startsWith('https://wa.me/')) track('whatsapp_click', { link_location: location });
    else if (href.startsWith('tel:')) track('call_click', { link_location: location });
  }, { capture: true });

  // Real site only, so previews and local work don't pollute the reports.
  if (!/(^|\.)vigourpilates\.com$/.test(window.location.hostname)) return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(GTM_ID)}`;
  // After the page itself, so tracking never delays it. Earlier events wait in dataLayer.
  const load = () => document.head.appendChild(s);
  if (document.readyState === 'complete') load();
  else window.addEventListener('load', load, { once: true });
}
