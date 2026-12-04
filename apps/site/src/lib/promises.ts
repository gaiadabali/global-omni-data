/**
 * The six rules GOD keeps, in plain words. Sources: PLAN.md §3, §4, §6 and CLAUDE.md rule 5
 * (see REDESIGN.md §6). The "⁠" word joiner keeps "<10" from breaking across lines.
 */
export const PROMISES = [
  {
    h: "Businesses see groups",
    p: "Totals and shares. Never a member's real name, email, phone number, or a list.",
  },
  {
    h: "Small groups stay hidden",
    p: "Fewer than 10 people reads “⁠<10”. Sensitive categories need more.",
  },
  {
    h: "Teens only in twenties",
    p: "Groups of 20 or more, no profile of a single teen and no ad targeting. Alcohol, vapes, gambling and sensitive categories never appear.",
  },
  {
    h: "Tax and bank details stay in Free Tax Returns",
    p: "Tax file numbers, bank details, ID documents and the lines of a return never leave it.",
  },
  {
    h: "Staff access is narrow and logged",
    p: "Invitation only, a passkey to sign in, and every look at a record written down.",
  },
  {
    h: "Maps stop at the suburb",
    p: "Never a street. A shop's location comes off its receipt, never from anyone's phone.",
  },
] as const;
