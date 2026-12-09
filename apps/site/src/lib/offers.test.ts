import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { AVATAR_HREF, POINTS } from "./offers";

describe("home page: the seven points", () => {
  it("lists seven points in Ben's order", () => {
    expect(POINTS).toHaveLength(7);
    expect(POINTS.map((p) => p.n)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(POINTS[3]?.title).toMatch(/GOD profile/i);
  });

  it("names no tool: the seven points stand on their own", () => {
    const all = POINTS.map((p) => `${p.title} ${p.text}`).join(" ");
    expect(all).not.toMatch(/free tax returns|snapapp|spambank|yourtal/i);
  });

  it("states the avatar's email, phone and P.O. Box without 'coming soon'", () => {
    const avatar = POINTS[3]!;
    expect(avatar.text).toMatch(/email/);
    expect(avatar.text).toMatch(/phone number/);
    expect(avatar.text).toMatch(/P\.O\. Box/);
    expect(avatar.text.toLowerCase()).not.toMatch(/coming|soon/);
  });

  it("says nothing about under-18s", () => {
    const all = POINTS.map((p) => `${p.title} ${p.text}`).join(" ");
    expect(all).not.toMatch(/teen|minor|guardian|under.?18|age band/i);
  });
});

describe("point 6: two things, the library and the tender", () => {
  it("says the library is for before you buy and the tender is for when you are buying", () => {
    const p = POINTS[5]!;
    expect(p.text).toMatch(/two things/i);
    expect(p.text).toMatch(/discount library/i);
    expect(p.text).toMatch(/before they buy/i);
    expect(p.text).toMatch(/tender/i);
    expect(p.text).toMatch(/best-price list, lowest price first/i);
    expect(p.text).toMatch(/pick the winner/i);
  });
});

describe("anchors on the home page", () => {
  it("has the avatar section the fourth point lands on", () => {
    const home = readFileSync(new URL("../pages/index.astro", import.meta.url), "utf8");
    expect(AVATAR_HREF).toBe("#avatar");
    expect(home).toContain('id="avatar"');
  });
});
