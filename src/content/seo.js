// Per-route <head> data and structured data. Read by the pre-renderer at build
// time, and by the app to keep document.title right during client navigation.
import { SITE_URL, STUDIO_NAME, PHONE_E164, ADDRESS, DIRECTIONS_URL, INSTAGRAM_URL } from '../config/site.js';
import { faqs } from './home.js';
import { landingPages } from './landingPages.js';

const faqSchema = (items) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: items.map(({ q, a }) => ({
    '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a },
  })),
});

export const studioSchema = (a = ADDRESS) => ({
  '@context': 'https://schema.org',
  '@type': 'ExerciseGym',
  '@id': `${SITE_URL}/#studio`,
  name: STUDIO_NAME,
  description: "Pune's premium boutique Pilates studio offering Reformer, Barre, Cadillac, Chair, Barrel Ladder, and Core & Restore classes. Small batches, personalised instruction.",
  url: `${SITE_URL}/`,
  telephone: PHONE_E164,
  address: {
    '@type': 'PostalAddress',
    ...(a.street && { streetAddress: [a.street, a.landmark, a.locality].filter(Boolean).join(', ') }),
    addressLocality: a.city,
    addressRegion: a.region,
    ...(a.postalCode && { postalCode: a.postalCode }),
    addressCountry: 'IN',
  },
  ...(a.latitude && a.longitude && {
    geo: { '@type': 'GeoCoordinates', latitude: a.latitude, longitude: a.longitude },
  }),
  hasMap: DIRECTIONS_URL,
  priceRange: '₹₹',
  currenciesAccepted: 'INR',
  paymentAccepted: 'Cash, UPI',
  openingHoursSpecification: [['08:00', '13:00'], ['17:00', '20:00']].map(([opens, closes]) => ({
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    opens, closes,
  })),
  image: `${SITE_URL}/gallery/1.jpeg`,
  ...(INSTAGRAM_URL && { sameAs: [INSTAGRAM_URL] }),
});

export const publicRoutes = [
  {
    path: '/',
    title: 'Vigour Pilates Studio Pune | Reformer, Barre & Cadillac Classes',
    description: "Vigour is Pune's premium boutique Pilates studio. Reformer, Barre, Cadillac, Chair & Core & Restore classes. Small batches, expert instructors. Book your trial session for ₹1,000.",
    schema: [studioSchema(), faqSchema(faqs)],
  },
  ...landingPages.map((p) => ({
    path: p.path, title: p.title, description: p.description, schema: [studioSchema(), faqSchema(p.faqs)],
  })),
  {
    path: '/compare',
    title: 'Pilates vs Gym vs Yoga: Which Is Right for You? | Vigour Pilates Pune',
    description: 'How Pilates, the gym and yoga compare on strength, flexibility, impact, class size and instructor attention, and how to choose the one that fits your goal.',
    schema: [],
  },
  {
    path: '/terms',
    title: 'Terms & Conditions | Vigour Pilates Studio, Pune',
    description: 'Booking, cancellation, freezing, payment and safety terms for Vigour Pilates Studio, Pune.',
    schema: [],
  },
];
