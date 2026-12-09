import { describe, expect, it } from "vitest";
import { mapMeta, parseActivityQuery } from "./map-api";

describe("mapMeta", () => {
  const meta = mapMeta();

  it("lists 24 months ending at the current month", () => {
    expect(meta.months).toHaveLength(24);
    expect(meta.months.at(-1)).toBe(meta.currentMonth);
  });

  it("lists the adult age bands and flags pharmacy as sensitive", () => {
    expect(meta.ageBands).toEqual(["18–24", "25–34", "35–44", "45–54", "55–64", "65+"]);
    expect(meta.categories.filter((c) => c.sensitive).map((c) => c.id)).toEqual(["pharm"]);
  });

  it("agrees with the activity query validation: every listed age band and category is accepted", () => {
    for (const band of meta.ageBands) {
      for (const c of meta.categories) {
        const q = parseActivityQuery(new URLSearchParams(`ageBand=${encodeURIComponent(band.replace("–", "-"))}&category=${c.id}&h3=5`));
        expect(q.ok).toBe(true);
      }
    }
  });
});
