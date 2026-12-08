import type { ImageMetadata } from "astro";
import ftrWeb from "../assets/screens/ftr-worksheet-desktop.webp";
import snapPhone from "../assets/screens/snapapp-how.webp";
import spamWeb from "../assets/screens/yourtal-mail-spam.webp";
import ytPhone from "../assets/screens/yourtal-mail-phone.webp";

/**
 * The one place each tool's picture is chosen. `kind` picks the frame: "web" draws a desktop browser window, "phone"
 * draws a phone. Every tool card and tool page reads its hero picture through `components/Mockup.astro` from this map,
 * so the final mockups are dropped in by changing the entries below and nothing else (owner, 8 Dec 2026):
 * FTR = web, SnapApps = phone, SpamBank = web, YourTal = phone. The sources are the existing screenshots for now.
 */
export type MockupKind = "web" | "phone";

export interface Mockup {
  kind: MockupKind;
  src: ImageMetadata;
  alt: string;
  /** The address shown in the browser bar, for a "web" frame. */
  url?: string;
}

export type ToolKey = "ftr" | "snapapps" | "spambank" | "yourtal";

export const MOCKUPS: Record<ToolKey, Mockup> = {
  ftr: {
    kind: "web",
    src: ftrWeb,
    alt: "The Free Tax Returns worksheet, step 1 of 3: “Let's build your profile”, with empty fields for first name and email",
    url: "freetaxreturns.com.au/worksheet",
  },
  snapapps: {
    kind: "phone",
    src: snapPhone,
    alt: "A paper receipt from a roadhouse beside the SnapApps record of it: a $32.20 total marked as a valid tax invoice, $16.80 GST-free and $15.40 taxable, with six lines read",
  },
  spambank: {
    kind: "web",
    src: spamWeb,
    alt: "The Mail screen in YourTal for the address geewizduck@yourtal.gaiada.com, showing the Spam folder: 4 bulk mails filed in the last 30 days and three obvious spam messages kept out of the inbox",
    url: "member.yourtal.gaiada.com/mail",
  },
  yourtal: {
    kind: "phone",
    src: ytPhone,
    alt: "SpamBank's mailbox inside YourTal on a phone: the address geewizduck@yourtal.gaiada.com at the top and the Spam folder holding mail kept out of the inbox",
  },
};

/** The tool-card key for a brand key from lib/brands.ts ("snapapp" there is "snapapps" here). */
export function mockupFor(brandKey: "ftr" | "snapapp" | "spambank" | "yourtal"): Mockup {
  return MOCKUPS[brandKey === "snapapp" ? "snapapps" : brandKey];
}
