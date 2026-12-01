// The data of the wallpapers. To add an event, add one object to DOMEO_EVENTS.

// The person who uses the wallpaper. The QR code gives this contact as a vCard.
window.DOMEO_PROFILE = {
  firstName: "Alessandro",
  lastName: "Marra",
  role: "CEO & Co-Founder",
  company: "Domeo",
  email: "partnership@domeo.it",
  phone: "+39 375 684 6515",
  website: "www.domeo.it",
};

// The events. The first event is the default event.
window.DOMEO_EVENTS = [
  {
    id: "sinergie-2026",
    name: "Sinergie 2026",
    tagline: "L'evento immobiliare · 9ª edizione",
    dateLabel: "27 novembre 2026",
    shortDate: "27.11.2026",
    city: "Genova",
    venue: "Magazzini del Cotone",
    // Optional: the stand of Domeo at the event, for example "Stand 12".
    stand: null,
    // The main text of the wallpaper. Use 2 short lines at maximum.
    headline: "Parliamo di locazioni?",
    // The text under the headline.
    claim: "Contratti, registrazioni e pagamenti degli affitti in un'unica piattaforma.",
  },
];

// The screen sizes of the phones, in pixels.
window.DOMEO_PHONES = [
  { id: "iphone-pro", label: "iPhone 15/16/17 Pro", width: 1179, height: 2556 },
  { id: "iphone-pro-max", label: "iPhone 15/16/17 Pro Max", width: 1290, height: 2796 },
  { id: "iphone", label: "iPhone 13/14", width: 1170, height: 2532 },
  { id: "android", label: "Android (FHD+)", width: 1080, height: 2400 },
];
