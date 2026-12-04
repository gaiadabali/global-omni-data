import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BRANDS } from "./brands";
import { AVATAR, POINTS, SOLO, YOURTAL } from "./offers";

describe("home page: seven points across four brands", () => {
  it("lists seven points in Ben's order", () => {
    expect(POINTS).toHaveLength(7);
    expect(POINTS.map((p) => p.group)).toEqual([
      "ftr",
      "snapapp",
      "spambank",
      "all",
      "yourtal",
      "yourtal",
      "yourtal",
    ]);
    expect(POINTS.map((p) => p.n)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it("covers exactly the four brands, with YourTal holding points 5 to 7", () => {
    const brands = new Set(POINTS.map((p) => p.key).filter(Boolean));
    expect([...brands].sort()).toEqual(BRANDS.map((b) => b.key).sort());
    expect(YOURTAL).toHaveLength(3);
    expect(SOLO.map((p) => p.key)).toEqual(["ftr", "snapapp", "spambank"]);
  });

  it("links each point to its page or section on this site, never to another site", () => {
    expect(SOLO.map((p) => p.href)).toEqual([
      "/brands/free-tax-returns/",
      "/brands/snapapp/",
      "/brands/spambank/",
    ]);
    expect(AVATAR.href).toBe("#avatar");
    expect(YOURTAL.map((p) => p.href)).toEqual([
      "/brands/yourtal/#paid",
      "/brands/yourtal/#library",
      "/brands/yourtal/#freebies",
    ]);
    for (const p of YOURTAL) expect(p.href.endsWith(`#${p.anchor}`)).toBe(true);
    for (const p of POINTS) expect(p.href.startsWith("http")).toBe(false);
  });

  it("states the avatar's email, phone and P.O. Box without 'coming soon'", () => {
    expect(AVATAR.text).toMatch(/email/);
    expect(AVATAR.text).toMatch(/phone number/);
    expect(AVATAR.text).toMatch(/P\.O\. Box/);
    expect(AVATAR.text.toLowerCase()).not.toMatch(/coming|soon/);
  });
});

describe("anchors the home page links to", () => {
  it("exist on the YourTal page and the home page", () => {
    const yt = readFileSync(new URL("../pages/brands/yourtal.astro", import.meta.url), "utf8");
    for (const p of YOURTAL) expect(yt).toContain(`id="${p.anchor}"`);
    const home = readFileSync(new URL("../pages/index.astro", import.meta.url), "utf8");
    expect(home).toContain('id="avatar"');
  });
});
