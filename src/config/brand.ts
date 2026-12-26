/**
 * Central brand configuration.
 *
 * Everything the business will provide later (name, logo, WhatsApp number, contact
 * details, homepage copy) lives here as a default. The admin area can override any
 * field; overrides are stored in Lovable Cloud and merged on top of these defaults.
 * Empty strings mean "not configured yet": the site hides that item.
 */

/** International format, digits only, e.g. "919876543210". Empty = ordering not enabled. */
export const WHATSAPP_NUMBER = "";

export type SiteSettings = {
  brandName: string;
  logoUrl: string;
  tagline: string;
  description: string;
  announcement: string;
  whatsappNumber: string;
  phone: string;
  email: string;
  address: string;
  hours: string;
  instagram: string;
  facebook: string;
  youtube: string;
  siteUrl: string;
  heroHeadline: string;
  heroText: string;
  aboutHeading: string;
  aboutBody: string;
  promiseText: string;
};

export const defaultSettings: SiteSettings = {
  brandName: "C’Real",
  logoUrl: "",
  tagline: "Real Food. Real Tradition. Real Satisfaction.",
  description:
    "Residue-free grains, pulses and millets, traditional cold-pressed oils and natural jaggery, brought from farm to kitchen with honest sourcing and minimal processing.",
  announcement: "Farm-sourced essentials • Traditional processing • Order directly on WhatsApp",
  whatsappNumber: WHATSAPP_NUMBER,
  phone: "",
  email: "",
  address: "",
  hours: "",
  instagram: "",
  facebook: "",
  youtube: "",
  siteUrl: "",
  heroHeadline: "Real Food. Real Tradition. Real Satisfaction.",
  heroText:
    "Discover thoughtfully sourced grains, pulses, traditional cold-pressed oils and natural jaggery, brought from farm to kitchen with honest sourcing and minimal processing.",
  aboutHeading: "Rooted in Soil. Made for the Kitchen.",
  aboutBody: [
    "Every great meal begins long before it reaches the kitchen. It starts with the soil, the farmer, and the care taken at every stage of production.",
    "We work with dedicated farmers who follow natural farming practices and focus on soil health. Our approach emphasizes honest sourcing, appropriate harvesting, and minimal processing to preserve the natural character of everyday food staples.",
    "From wholesome grains and pulses to traditionally cold-pressed oils and unrefined jaggery, our aim is to bring authentic farm-sourced products to family kitchens.",
  ].join("\n\n"),
  promiseText:
    "We believe in selective produce, honest sourcing, and complete transparency. Our approach prioritizes natural ingredients, traditional processing, and care throughout the journey from farm to kitchen.",
};

export const settingsFields: { key: keyof SiteSettings; label: string; group: "Brand" | "Contact" | "Homepage"; long?: boolean; hint?: string }[] = [
  { key: "brandName", label: "Brand name", group: "Brand" },
  { key: "tagline", label: "Tagline", group: "Brand" },
  { key: "description", label: "Short brand description", group: "Brand", long: true },
  { key: "announcement", label: "Announcement bar text", group: "Brand" },
  { key: "siteUrl", label: "Website address", group: "Brand", hint: "For example https://www.yourbrand.com. Used for search engines once your domain is live." },
  { key: "whatsappNumber", label: "WhatsApp number", group: "Contact", hint: "With country code, digits only. Example: 919876543210" },
  { key: "phone", label: "Business phone", group: "Contact" },
  { key: "email", label: "Business email", group: "Contact" },
  { key: "address", label: "Business address", group: "Contact", long: true },
  { key: "hours", label: "Working hours", group: "Contact" },
  { key: "instagram", label: "Instagram link", group: "Contact" },
  { key: "facebook", label: "Facebook link", group: "Contact" },
  { key: "youtube", label: "YouTube link", group: "Contact" },
  { key: "heroHeadline", label: "Main headline", group: "Homepage" },
  { key: "heroText", label: "Main supporting text", group: "Homepage", long: true },
  { key: "aboutHeading", label: "About heading", group: "Homepage" },
  { key: "aboutBody", label: "About text", group: "Homepage", long: true, hint: "Leave a blank line between paragraphs." },
  { key: "promiseText", label: "Our Promise text", group: "Homepage", long: true },
];

export function mergeSettings(overrides: unknown): SiteSettings {
  const merged: SiteSettings = { ...defaultSettings };
  if (overrides && typeof overrides === "object") {
    const record = overrides as Record<string, unknown>;
    for (const key of Object.keys(defaultSettings) as (keyof SiteSettings)[]) {
      const value = record[key];
      if (typeof value === "string" && value.trim() !== "") merged[key] = value;
    }
  }
  return merged;
}
