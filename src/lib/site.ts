// Single source of truth for firm details. Edit here — every page, email,
// sitemap entry and JSON-LD block reads from this file.

export const site = {
  name: "DRCO Kenyariri Advocates LLP",
  legalName: "DRCO Kenyariri Advocates LLP",
  tagline: "Considered counsel for consequential matters.",
  // How the firm styles itself professionally, used in straplines and page titles.
  styling: "Advocates, Chartered Arbitrators & Mediators",
  description:
    "DRCO Kenyariri Advocates LLP is an international firm of advocates, chartered arbitrators and mediators headquartered in Nairobi, advising individuals, families, investors, corporations and governments worldwide on international economic and investment law, litigation, corporate, property, family, employment and immigration matters.",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.drcokenyaririadvocatesllp.africa").replace(/\/$/, ""),
  locale: "en_KE",
  foundingYear: 2001,
  phone: "+254 (0) 20 22 48 942",
  phoneHref: "tel:+254202248942",
  mobile: "+254 (0) 720 020 444",
  mobileHref: "tel:+254720020444",
  whatsapp: "254722880881", // WhatsApp, international format, digits only
  whatsappDisplay: "+254 (0) 722 880 881",
  email: "kenyariri@drcokenyaririadvocatesllp.africa",
  // Address for data-protection requests under the Data Protection Act, 2019.
  privacyEmail: "legal@drcokenyaririadvocatesllp.africa",
  address: {
    building: "105 Sandalwood Garden",
    street: "Argwings Kodhek Road",
    poBox: "P.O. Box 2121-00202 KNH",
    city: "Nairobi",
    postalCode: "00202",
    country: "KE",
    countryName: "Kenya",
  },
  geo: { lat: -1.2985, lng: 36.7894 },
  hours: [{ days: "Monday – Friday", time: "8:00 – 17:30" }, { days: "Saturday", time: "9:00 – 13:00 (by appointment)" }],
  openingHoursSpec: [
    { dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "08:00", closes: "17:30" },
    { dayOfWeek: ["Saturday"], opens: "09:00", closes: "13:00" },
  ],
  areaServed: ["Kenya", "Uganda", "Tanzania"],
  // Global positioning: Nairobi-headquartered, instructed internationally.
  servesWorldwide: true,
  // Microsoft Bookings page (included with Microsoft 365 Business). Leave empty to hide.
  bookingsUrl: process.env.NEXT_PUBLIC_BOOKINGS_URL ?? "",
  mapEmbedUrl:
    "https://www.google.com/maps?q=Sandalwood+Garden,+Argwings+Kodhek+Road,+Nairobi&output=embed",
  // Other names the firm is searched by. Published as schema.org alternateName
  // so a query for any of them resolves to this site.
  alsoKnownAs: ["DRCO Kenyariri Advocates", "Kenyariri Advocates", "DRCO Kenyariri Advocates LLP Nairobi"],
  // The firm's Google Business Profile, as a public Maps link. Published in
  // sameAs/hasMap so Google can tie the listing and this site to one entity.
  googleMapsUrl: "https://www.google.com/maps?cid=13337562114628625493",
  // Confirmed profiles only. Anything listed here is published as schema.org
  // sameAs, and a URL that 404s weakens entity matching rather than helping it.
  social: {} as Record<string, string>,
  // M-Pesa for book sales. Payment is confirmed manually today: the buyer pays,
  // then submits the M-Pesa confirmation code with their order. Swap for a
  // Daraja STK push later without changing the page around it.
  mpesa: {
    // TODO: replace with the firm's real Paybill before publishing the page.
    paybill: "000000",
    accountName: "DRCO Kenyariri Advocates LLP",
    // What the buyer types in the "Account no." field on M-Pesa.
    accountRef: "BOOKS",
    configured: false,
  },
  stats: [
    { value: "25+", label: "Years in practice" },
    { value: "600+", label: "Matters concluded" },
    { value: "3", label: "Jurisdictions admitted: KE, UG, TZ" },
    { value: "LSK", label: "Law Society of Kenya members" },
  ],
} as const;

export const nav = [
  { href: "/practice-areas", label: "Practice Areas" },
  { href: "/about", label: "About" },
  { href: "/advocates", label: "Advocates" },
  { href: "/publications", label: "Publications" },
  { href: "/insights", label: "Insights" },
  { href: "/contact", label: "Contact" },
] as const;

export function absoluteUrl(path = "/") {
  return `${site.url}${path.startsWith("/") ? path : `/${path}`}`;
}
