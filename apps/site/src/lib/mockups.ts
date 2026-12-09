import type { ImageMetadata } from "astro";
import ftrWeb from "../assets/screens/ftr-filed-return-web.webp";
import snapPhone from "../assets/screens/snapapps-receipt-phone.webp";
import spamWeb from "../assets/screens/spambank-pay-to-reach-web.webp";
import ytPhone from "../assets/screens/yourtal-cash-wallet-phone.webp";

/**
 * The one place each tool's picture is chosen. The final mockups (2026-12-08) already carry their own browser or
 * phone frame, so `components/Mockup.astro` draws no second frame: `kind` only sets the display size (web 780 px
 * wide, phone 250 px wide). Swap a picture or its alt text here and nowhere else.
 * FTR = web, SnapApps = phone, SpamBank = web, YourTal = phone. Illustrative screens, not live captures
 * (websites/redesign-2026-12-04/MOCKUPS.md).
 */
export type MockupKind = "web" | "phone";

export interface Mockup {
  kind: MockupKind;
  src: ImageMetadata;
  alt: string;
}

export type ToolKey = "ftr" | "snapapps" | "spambank" | "yourtal";

export const MOCKUPS: Record<ToolKey, Mockup> = {
  ftr: {
    kind: "web",
    src: ftrWeb,
    alt: "A filed 2025-26 tax return in Free Tax Returns showing a $5,113 refund from $14,820 of deductions, a lodged-free note, and the deductions list.",
  },
  snapapps: {
    kind: "phone",
    src: snapPhone,
    alt: "A scanned Corner Mart receipt in SnapApps read as $39.55, tagged work clothing and supplies, marked deductible, with the app's duplicate-scan alert, free to start.",
  },
  spambank: {
    kind: "web",
    src: spamWeb,
    alt: "SpamBank Pay to reach: a $1.00 price to open in Australian dollars, $6.00 paid by senders so far, and a table of invoices from generic sender names.",
  },
  yourtal: {
    kind: "phone",
    src: ytPhone,
    alt: "The YourTal wallet showing a cash balance of AUD $40.00 first, 62 points, and the next reward, with cash, points and vouchers listed below.",
  },
};

/** The tool-card key for a brand key from lib/brands.ts ("snapapp" there is "snapapps" here). */
export function mockupFor(brandKey: "ftr" | "snapapp" | "spambank" | "yourtal"): Mockup {
  return MOCKUPS[brandKey === "snapapp" ? "snapapps" : brandKey];
}
