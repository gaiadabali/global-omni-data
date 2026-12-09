import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), "utf8");

describe("mobile pinch-zoom lock (one place: the base layout)", () => {
  it("sets the viewport meta that blocks zoom", () => {
    const base = read("../layouts/Base.astro");
    expect(base).toContain(
      "width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover",
    );
  });

  it("blocks pinch and double-tap zoom in CSS but keeps scrolling", () => {
    expect(read("../styles/global.css")).toMatch(/html\s*\{[^}]*touch-action:\s*pan-x pan-y/);
  });

  it("stops the iOS gesturestart from an external module, not an inline script", () => {
    expect(read("../scripts/site.ts")).toMatch(/gesturestart.*preventDefault/);
    expect(read("../layouts/Base.astro")).not.toContain("gesturestart");
  });
});
