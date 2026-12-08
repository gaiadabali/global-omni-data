import { describe, expect, it } from "vitest";
import { BRANDS } from "./brands";
import { canonicalUrl, inSection, isCurrent, NAV, normalisePath } from "./site";

describe("navigation helpers", () => {
  it("compares paths with and without a trailing slash", () => {
    expect(normalisePath("/contact/")).toBe("/contact");
    expect(normalisePath("/")).toBe("/");
    expect(isCurrent("/tools/", "/tools")).toBe(true);
    expect(isCurrent("/tools/", "/brand-marketing/")).toBe(false);
  });

  it("marks exactly one nav item as current on each page", () => {
    for (const item of NAV) {
      expect(NAV.filter((n) => isCurrent(n.href, item.href))).toHaveLength(1);
    }
    expect(NAV.filter((n) => isCurrent(n.href, "/404.html"))).toHaveLength(0);
  });

  it("puts each brand page inside the Our tools section, and nothing else", () => {
    for (const b of BRANDS) {
      expect(NAV.filter((n) => inSection(n.href, b.page)).map((n) => n.href)).toEqual(["/tools/"]);
    }
    expect(inSection("/tools/", "/tools/")).toBe(false);
    expect(inSection("/tools/", "/brand-marketing/")).toBe(false);
    expect(NAV.filter((n) => inSection(n.href, "/"))).toHaveLength(0);
  });

  it("builds canonical URLs on the live host with a trailing slash", () => {
    expect(canonicalUrl("/")).toBe("https://god.gaiada.com/");
    expect(canonicalUrl("/contact")).toBe("https://god.gaiada.com/contact/");
    expect(canonicalUrl("/brand-marketing/")).toBe("https://god.gaiada.com/brand-marketing/");
  });
});

describe("brands", () => {
  it("lists the four GOD brands once each, with pages under /tools/", () => {
    expect(BRANDS.map((b) => b.name)).toEqual([
      "Free Tax Returns",
      "SnapApps",
      "SpamBank",
      "YourTal",
    ]);
    for (const b of BRANDS) expect(b.page.startsWith("/tools/")).toBe(true);
  });
});

describe("navigation labels and URLs (owner, 8 Dec 2026)", () => {
  it("uses the new names and addresses, with no About page", () => {
    expect(NAV.map((n) => [n.href, n.label])).toEqual([
      ["/tools/", "Our tools"],
      ["/brand-marketing/", "Brand marketing"],
      ["/how-it-works/", "How it works"],
      ["/trust-and-privacy/", "Trust and privacy"],
      ["/contact/", "Talk to us"],
    ]);
  });

  it("builds canonical URLs for the renamed pages", () => {
    expect(canonicalUrl("/tools")).toBe("https://god.gaiada.com/tools/");
    expect(canonicalUrl("/trust-and-privacy/")).toBe("https://god.gaiada.com/trust-and-privacy/");
  });
});
