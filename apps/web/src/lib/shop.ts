// Shop details shown in the footer. Leave a value empty ('') to hide that line.
// Keep this the same as apps/mobile/src/lib/shop.ts
export const shop = {
  address: '', // e.g. 'No. 12, Main Street, Jaffna'
  hours: '', // e.g. 'Monday to Saturday, 9.00 am to 7.00 pm'
  phone: '', // e.g. '+94 77 123 4567'
  whatsapp: '', // e.g. '+94 77 123 4567'
  mapUrl: '', // Google Maps → Share → Copy link
  facebookUrl: '',
  instagramUrl: '',
};

export const steps = [
  'Find a dress you like',
  'Check your size and note the shop code',
  'Visit the shop and try it on',
];

// '+94 77 123 4567' → links that phones understand
export const phoneLink = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`;
export const whatsappLink = (phone: string) =>
  `https://wa.me/${phone.replace(/\D/g, '')}`;
