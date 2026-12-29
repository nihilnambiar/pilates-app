// The studio's public address. Copy it EXACTLY from the Google Business Profile.
//
// Until `street` and `postalCode` are filled in, the site shows only the area
// ("NIBM, Pune, Maharashtra"). Once they are, the full address appears in Find us,
// the footer, the landing pages, the structured data and the booking messages.
export const address = {
  street: '',      // e.g. 'Shop 4, Building Name, Road Name'
  landmark: '',    // e.g. 'Opposite ...'
  locality: 'NIBM',
  city: 'Pune',
  region: 'Maharashtra',
  postalCode: '',  // e.g. '411060'
  latitude: null,  // optional, from the Google Maps pin
  longitude: null,
};
