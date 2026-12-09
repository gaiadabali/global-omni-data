/**
 * The home page's seven points, in the order Ben set (3 Dec 2026). They are the points themselves: no tool names, no
 * tool links and no tool colours are attached (owner, 8 Dec 2026), so the copy below names no product either. Point 4,
 * the anonymous avatar, links to its own section further down the home page. offers.test.ts checks the order, the
 * count and that no brand name creeps back in.
 */
export interface Point {
  title: string;
  text: string;
}

export const POINTS: (Point & { n: number })[] = (
  [
    {
      title: "A bigger tax refund, guaranteed, plus extra refunds, and no fee",
      text: "People pick their occupation and a free tax worksheet digs out the deductions that go with it. Over 40 years of chartered accounting and almost 100,000 interviews sit behind the questions, and nobody pays a cent. You learn what your customers do for a living and which income bracket they sit in, counted in groups.",
    },
    {
      title: "Receipts, read line by line",
      text: "Snap a docket and the receipt app reads every line, tracks the spending and keeps a true copy for five years. Work expenses go straight across to the tax worksheet at tax time. You see which suburbs your customers shop in and what they buy.",
    },
    {
      title: "Spam stopped at the door",
      text: "Members sign up for things with a free filtered address, and spam and bulk mail get filed away before they land. Their real inbox stays clean, so saying yes to your campaign doesn't cost them a month of junk.",
    },
    {
      title: "Every member gets their own GOD profile and contacts",
      text: "Each member has their own GOD personal profile, with an email address, a phone number and a real P.O. Box. You can still contact them, and your contacts work harder: you can reward people for reading them. Your entries still arrive complete.",
    },
    {
      title: "Paid participation, on every channel",
      text: "People get paid to take part: watch the ad, answer the questions, try the sample. TV, radio, print, online, direct mail, text, sampling and events. Guaranteed participation or you don't pay.",
    },
    {
      title: "The discount library and the tender",
      text: "Two things here. The discount library is where shoppers search before they buy, so the coupon for what they're about to buy is there, and yours turns up at the right moment. The tender is for when they're buying: they put the purchase up, businesses bid, and they get one best-price list, lowest price first, and pick the winner. Bring your sharpest price.",
    },
    {
      title: "Freebies and competitions where entry forms fill themselves in",
      text: "Entries come pre-filled with the member's GOD profile name and contacts. People enter in a tap, and you never get a half-finished form.",
    },
  ] satisfies Point[]
).map((p, i) => ({ ...p, n: i + 1 }));

/** Where the avatar point lands: its own section on the home page. */
export const AVATAR_HREF = "#avatar";
