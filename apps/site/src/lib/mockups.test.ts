import { describe, expect, it } from "vitest";
import { MOCKUPS, mockupFor } from "./mockups";

describe("tool mockups", () => {
  it("gives each tool the frame the owner chose", () => {
    expect(MOCKUPS.ftr.kind).toBe("web");
    expect(MOCKUPS.snapapps.kind).toBe("phone");
    expect(MOCKUPS.spambank.kind).toBe("web");
    expect(MOCKUPS.yourtal.kind).toBe("phone");
  });

  it("has an image and a real description for every tool", () => {
    for (const m of Object.values(MOCKUPS)) {
      expect(m.src).toBeTruthy();
      expect(m.alt.length).toBeGreaterThan(20);
      if (m.kind === "web") expect(m.url).toBeTruthy();
    }
  });

  it("maps the brand key snapapp to the snapapps entry", () => {
    expect(mockupFor("snapapp")).toBe(MOCKUPS.snapapps);
    expect(mockupFor("ftr")).toBe(MOCKUPS.ftr);
  });
});
