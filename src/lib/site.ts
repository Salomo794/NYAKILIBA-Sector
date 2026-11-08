import type { Messages } from "@/i18n/dictionaries";

export const SITE = {
  name: "Nyakiliba Sector",
  tagline: "our better choice",
  officePhoto: "/images/nyakiliba-sector-office.jpg",
  officePhotoWidth: 500,
  officePhotoHeight: 381,
  officePhotoAlt:
    "Staff and community members standing in front of the Nyakiliba Sector office building.",
  mapEmbedFallback: "https://maps.google.com/maps?q=Nyakiliba%20Sector%2C%20Rwanda&output=embed",
  social: {
    facebook: "https://www.facebook.com/", // replace with official page URL
    instagram: "https://www.instagram.com/", // replace with official profile URL
    whatsapp: "https://wa.me/", // replace with number, e.g. https://wa.me/2507XXXXXXXX
    x: "https://x.com/", // replace with official profile URL
  },
  // External websites/tools used by leaders or staff. Add { label, href } entries as needed.
  leaderLinks: [
    // { label: "Example portal", href: "https://example.gov.rw" },
  ] as ReadonlyArray<{ label: string; href: string }>,
} as const;

export type NavItem = {
  href: string;
  labelKey: keyof Messages;
};

export const publicNav: NavItem[] = [
  { href: "", labelKey: "nav.home" },
  { href: "/about", labelKey: "nav.about" },
  { href: "/leadership", labelKey: "nav.leadership" },
  { href: "/services", labelKey: "nav.services" },
  { href: "/news", labelKey: "nav.news" },
  { href: "/events", labelKey: "nav.events" },
  { href: "/gallery", labelKey: "nav.gallery" },
  { href: "/contact", labelKey: "nav.contact" },
];

export const adminNav: Array<{ href: string; labelKey: keyof Messages; roles: string[] }> = [
  { href: "/admin", labelKey: "admin.dashboard", roles: ["ADMIN", "STAFF"] },
  { href: "/admin/news", labelKey: "admin.news", roles: ["ADMIN", "STAFF"] },
  { href: "/admin/events", labelKey: "admin.events", roles: ["ADMIN", "STAFF"] },
  { href: "/admin/gallery", labelKey: "admin.gallery", roles: ["ADMIN", "STAFF"] },
  { href: "/admin/leaders", labelKey: "admin.leaders", roles: ["ADMIN"] },
  { href: "/admin/services", labelKey: "admin.services", roles: ["ADMIN"] },
  { href: "/admin/contacts", labelKey: "admin.contacts", roles: ["ADMIN"] },
  { href: "/admin/messages", labelKey: "admin.messages", roles: ["ADMIN"] },
  { href: "/admin/requests", labelKey: "admin.requests", roles: ["ADMIN"] },
  { href: "/admin/appointments", labelKey: "admin.appointments", roles: ["ADMIN", "STAFF"] },
  { href: "/admin/users", labelKey: "admin.users", roles: ["ADMIN"] },
  { href: "/admin/settings", labelKey: "admin.settings", roles: ["ADMIN"] },
];
