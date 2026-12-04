import type { BrandKey } from "./brands";

/**
 * The home page's seven points, in the order Ben set (3 Dec 2026) and the owner changed on 4 Dec: seven points across
 * four brands. Points 1 to 3 are one brand each. Point 4, the anonymous avatar, belongs to every member whichever brand
 * they joined through, and links to its own section on the home page. Points 5 to 7 are all YourTal and each link to
 * their section on /brands/yourtal/. offers.test.ts checks the order, the count and the links.
 */
export interface Point {
  key: BrandKey;
  title: string;
  text: string;
  /** This site's page (or section) for the point. The brand's real site comes from lib/brands.ts. */
  href: string;
}

export const SOLO: Point[] = [
  {
    key: "ftr",
    title: "A bigger tax refund, guaranteed, and no fee",
    text: "People pick their occupation and Free Tax Returns digs out the deductions that go with it. There are 40-odd years of chartered accounting behind the questions, and nobody pays a cent. You learn what your customers do for a living and which income bracket they sit in, counted in groups.",
    href: "/brands/free-tax-returns/",
  },
  {
    key: "snapapp",
    title: "Receipts, read line by line",
    text: "Snap a docket and SnapApps reads every line, tracks the spending and keeps a true copy for five years. Work expenses go straight across to Free Tax Returns at tax time. You see which suburbs your customers shop in and what they buy.",
    href: "/brands/snapapp/",
  },
  {
    key: "spambank",
    title: "Spam stopped at the door",
    text: "Members sign up for things with their SpamBank address, and spam and bulk mail get filed away before they land. Their real inbox stays clean, so saying yes to your campaign doesn't cost them a month of junk.",
    href: "/brands/spambank/",
  },
];

export const AVATAR = {
  title: "Every member gets an anonymous avatar",
  text: "A name that isn't theirs, plus their own email address, their own phone number and a real P.O. Box, all in the avatar's name. Their real contact details never leave them, and your entries still arrive complete.",
  href: "#avatar",
};

export const YOURTAL: (Point & { anchor: string })[] = [
  {
    key: "yourtal",
    anchor: "paid",
    title: "Paid participation, on every channel",
    text: "People get paid to take part: watch the ad, answer the questions, try the sample. TV, radio, print, online, direct mail, text, sampling and events. Guaranteed participation or you don't pay.",
    href: "/brands/yourtal/#paid",
  },
  {
    key: "yourtal",
    anchor: "library",
    title: "The discount library and the tender",
    text: "Shoppers search the library for coupons on what they're about to buy, so your offer turns up at the right moment. Or they post a purchase as a tender and let businesses bid for it. Bring your sharpest price.",
    href: "/brands/yourtal/#library",
  },
  {
    key: "yourtal",
    anchor: "freebies",
    title: "Freebies and competitions that fill themselves in",
    text: "Entries come pre-filled with the avatar's name and contacts. People enter in a tap, and you never get a half-finished form.",
    href: "/brands/yourtal/#freebies",
  },
];

/** All seven, in order, with their number. */
export const POINTS = [
  ...SOLO.map((p) => ({ ...p, group: p.key as string })),
  { ...AVATAR, key: null, group: "all" },
  ...YOURTAL.map((p) => ({ ...p, group: "yourtal" })),
].map((p, i) => ({ ...p, n: i + 1 }));
