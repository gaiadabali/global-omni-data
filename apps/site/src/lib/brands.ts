/**
 * The four GOD brands, in one place for the home page, the brands overview, the brand pages and the footer.
 * Every line here comes from the brand's own repo or live site; REDESIGN.md §6 lists the source of each.
 * This file is also the only place a brand's own web address is written, so a domain change is a one-line edit. Brand colours live in `styles/brands.css`.
 */
export type BrandKey = "yourtal" | "snapapp" | "ftr" | "spambank";

export type BrandStatus = "live" | "beta" | "review";

export interface Brand {
  key: BrandKey;
  name: string;
  /**
   * "app" is a product with its own site and its own data that feeds GOD (YourTal, SnapApps, Free Tax Returns).
   * "feature" lives inside the apps (SpamBank): it has its own site too, and its card also lists the apps it lives in.
   */
  kind: "app" | "feature";
  /** This site's page about the brand. */
  page: string;
  /** The brand's own site, or null if it has none yet. */
  href: string | null;
  host: string | null;
  /** For a feature: the apps it lives in, which its card and page list. */
  availableIn?: BrandKey[];
  /** A second address that is the product itself rather than its marketing site (SnapApps' web app). */
  webApp?: { href: string; host: string };
  /** The brand's tagline. */
  tagline: string;
  /** Two plain sentences on what it does. */
  summary: string;
  /** Who it serves, in a few words. */
  serves: string;
  facts: [string, string];
  status: { kind: BrandStatus; label: string };
  /** What the brand contributes to GOD's aggregate picture. */
  adds: string;
}

export const BRANDS: Brand[] = [
  {
    key: "ftr",
    name: "Free Tax Returns",
    kind: "app",
    page: "/brands/free-tax-returns/",
    href: "https://freetaxreturns.com.au",
    host: "freetaxreturns.com.au",
    tagline: "A bigger refund, guaranteed.",
    summary:
      "A free deduction worksheet for Australian workers. They pick their occupation, list what they spent and copy the exact totals into their own return on myGov.",
    serves: "Australian workers at tax time",
    facts: ["No fees and no sign-up to start", "Never lodges or sends anything to the ATO"],
    status: { kind: "live", label: "Live at freetaxreturns.com.au" },
    adds: "Occupation, income bracket and return status. Never a tax file number or bank details",
  },
  {
    key: "snapapp",
    name: "SnapApps",
    kind: "app",
    page: "/brands/snapapp/",
    href: "https://snapapps.gaiada.com",
    host: "snapapps.gaiada.com",
    webApp: { href: "https://app.snapapps.gaiada.com", host: "app.snapapps.gaiada.com" },
    tagline: "The receipt app that reads every line.",
    summary:
      "People photograph a docket and SnapApps reads each line, splits GST-free from taxable, checks it's a valid tax invoice and keeps a true copy for five years.",
    serves: "People and households",
    facts: [
      "10 free scans, then 10 cents a scan",
      "Work expenses can go straight to Free Tax Returns",
    ],
    status: { kind: "live", label: "Android and web app · iPhone coming" },
    adds: "Where people shop, by the suburb printed on the receipt, and what they buy by category",
  },
  {
    key: "spambank",
    name: "SpamBank",
    kind: "feature",
    page: "/brands/spambank/",
    // Its own site. The apps it lives in are still listed on its card and page.
    href: "https://spambank.gaiada.com",
    host: "spambank.gaiada.com",
    availableIn: ["snapapp", "yourtal", "ftr"],
    tagline: "Your real inbox, kept clean.",
    summary:
      "One free email address per member, shared across SnapApps, YourTal and Free Tax Returns. They sign up for things with it, and spam and bulk mail get filed in Junk before they land.",
    serves: "Adults who sign up for things online",
    facts: ["One address, the same mail in all three apps", "Adults only"],
    status: { kind: "live", label: "Free address inside the apps" },
    adds: "Nothing from anyone's mail. SpamBank keeps the real inbox clean, and GOD never reads what's in it",
  },
  {
    key: "yourtal",
    name: "YourTal",
    kind: "app",
    page: "/brands/yourtal/",
    href: "https://yourtal.gaiada.com",
    host: "yourtal.gaiada.com",
    tagline: "Get paid for taking part.",
    summary:
      "Businesses pay people to take part: watch a video, answer a question, enter a competition. Members are paid in cash, points, coupons, freebies, prizes and instant gifts, and they do it all under an anonymous avatar.",
    serves: "Members and the businesses that want them",
    facts: [
      "Teens join from 13 with a guardian's approval",
      "Businesses only ever see grouped results",
    ],
    status: { kind: "live", label: "Web app at yourtal.gaiada.com" },
    adds: "Declared interests, area by postcode, age band, and what people choose to watch",
  },
];

export function brand(key: BrandKey): Brand {
  const b = BRANDS.find((x) => x.key === key);
  if (!b) throw new Error(`unknown brand ${key}`);
  return b;
}

/** The apps a feature lives in, with their sites. Empty for a brand that is not a feature. */
export function appsFor(b: Brand): { key: BrandKey; name: string; href: string; host: string }[] {
  return (b.availableIn ?? []).flatMap((k) => {
    const a = brand(k);
    return a.href && a.host ? [{ key: a.key, name: a.name, href: a.href, host: a.host }] : [];
  });
}

/** Where a brand can be reached on the web: its own site, or the apps a feature lives in. */
export function sitesFor(b: Brand): { key: BrandKey; name: string; href: string; host: string }[] {
  if (b.href && b.host) return [{ key: b.key, name: b.name, href: b.href, host: b.host }];
  return (b.availableIn ?? []).flatMap((k) => {
    const a = brand(k);
    return a.href && a.host ? [{ key: a.key, name: a.name, href: a.href, host: a.host }] : [];
  });
}
