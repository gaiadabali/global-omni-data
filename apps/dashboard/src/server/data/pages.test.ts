import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { allProfiles, featuredMapProfile, featuredProfiles, generateMerchants, generateProfileDetail } from "@god/synthetic";
import { getSuburb } from "@god/geo";
import { createMemoryAuditLog } from "../audit";
import { createMemoryAllowList, createMemorySessionStore } from "../store/memory";
import { ALLOW_LIST_SEED, devSessionSeed } from "../store/seed";
import type { PNum } from "../privacy";
import type { Viewer } from "../types";
import { viewerFromDevCookie } from "../viewer";
import { DataAccessError, getDashboardData } from "./index";
import { syntheticData } from "./synthetic";
import {
  count,
  isRawCount,
  isRawSeries,
  type DashboardData,
  type RawCount,
  type RawSeries,
} from "./types";

const viewer = (cookie: string): Viewer => {
  const v = viewerFromDevCookie(cookie);
  if (!v) throw new Error(cookie);
  return v;
};

/** Every presented count (PNum) anywhere in a page result. */
function pnums(v: unknown, out: PNum[] = []): PNum[] {
  if (Array.isArray(v)) {
    for (const x of v) pnums(x, out);
  } else if (v && typeof v === "object") {
    const o = v as Record<string, unknown>;
    if (
      typeof o.display === "string" &&
      typeof o.suppressed === "boolean" &&
      typeof o.value === "number"
    ) {
      out.push(o as unknown as PNum);
    } else {
      for (const x of Object.values(o)) pnums(x, out);
    }
  }
  return out;
}

/** Every raw count or series a provider returned. */
function raws(v: unknown, out: (RawCount | RawSeries)[] = []): (RawCount | RawSeries)[] {
  if (isRawCount(v) || isRawSeries(v)) out.push(v);
  else if (Array.isArray(v)) for (const x of v) raws(x, out);
  else if (v && typeof v === "object") for (const x of Object.values(v)) raws(x, out);
  return out;
}

const ROLES = ["owner", "executive", "data"] as const;

describe("audience reports", () => {
  it("cover adults only: the age bands start at 18 and nothing mentions a younger audience", async () => {
    for (const role of ROLES) {
      const d = getDashboardData(viewer(role));
      const { entities } = await d.insight({ entity: "southern" });
      for (const e of entities) {
        const t = await d.insight({ entity: e.id });
        expect(t.report.age.map((a) => a.label)).toEqual(["18–24", "25–34", "35–44", "45–54", "55–64", "65+"]);
        expect(t.report.occupation.length).toBeGreaterThan(0);
        expect(t.report.income.length).toBeGreaterThan(0);
        expect(JSON.stringify(t)).not.toMatch(/teens?|guardian/i);
      }
    }
  });
});

describe("brand insight", () => {
  it("export counts are thresholded for everyone: no exact small number reaches a PDF", async () => {
    // A report with groups of 4 and 7 in it, so the threshold has something to hide.
    const real = await syntheticData.insight({ entity: "southern" });
    const small: DashboardData = {
      ...syntheticData,
      insight: async () => ({
        ...real,
        report: {
          ...real.report,
          homeAreas: [
            { ...real.report.homeAreas[0]!, people: count(4) },
            ...real.report.homeAreas.slice(1),
          ],
          segments: [
            { ...real.report.segments[0]!, audience: count(7) },
            ...real.report.segments.slice(1),
          ],
          alsoShopsAt: [
            { label: "Tiny rival", value: count(9, "adult") },
            ...real.report.alsoShopsAt.slice(1),
          ],
        },
      }),
    };

    for (const role of ROLES) {
      const d = getDashboardData(viewer(role), small);
      const printed = await d.insight({ entity: "southern", forExport: true });
      const all = pnums(printed);
      expect(all.length).toBeGreaterThan(30);
      for (const p of all) {
        if (p.suppressed) {
          expect(p.display).toBe("<10");
          expect(p.value).toBe(0);
        } else {
          expect(p.value).toBeGreaterThanOrEqual(10);
        }
      }
      expect(printed.report.homeAreas[0]?.people).toEqual({
        value: 0,
        display: "<10",
        suppressed: true,
      });
      expect(JSON.stringify(printed)).not.toMatch(/small number/);
    }

    // On screen the Owner and Data team still see the exact value, with the marker.
    const screen = await getDashboardData(viewer("owner"), small).insight({ entity: "southern" });
    expect(screen.report.homeAreas[0]?.people).toEqual({
      value: 4,
      display: "4",
      suppressed: true,
    });
    const exec = await getDashboardData(viewer("executive"), small).insight({ entity: "southern" });
    expect(exec.report.homeAreas[0]?.people).toEqual({
      value: 0,
      display: "<10",
      suppressed: true,
    });
  });

  it("sensitive-category reports use the higher threshold", async () => {
    const raw = await syntheticData.insight({ entity: "cat-pharm" });
    const nodes = raws(raw);
    expect(nodes.length).toBeGreaterThan(30);
    for (const n of nodes) expect(n.kind).toBe("sensitive");
  });

  it("refuses an unknown report", async () => {
    await expect(getDashboardData(viewer("owner")).insight({ entity: "nope" })).rejects.toThrow(
      /unknown/,
    );
  });
});

describe("overview: what changed", () => {
  it("prints its numbers through the threshold", async () => {
    const exec = await getDashboardData(viewer("executive")).overview({ period: "month" });
    const owner = await getDashboardData(viewer("owner")).overview({ period: "month" });
    const merge = (o: typeof exec) => o.changes.find((c) => c.title.startsWith("Identity merge"))!;
    // 3 merges undone is under 10: hidden from an executive, exact (and marked) for the Owner.
    expect(merge(exec).detail).toBe("<10 merges undone by the data team");
    expect(merge(owner).detail).toBe("3 (small number) merges undone by the data team");
    expect(exec.changes[0]?.title).toContain("1,420");
    for (const c of exec.changes) expect(`${c.title} ${c.detail}`).not.toMatch(/\{\w+\}/);
  });
});

describe("Person 360", () => {
  const adults = allProfiles();

  it("has about 200 profiles, all adults, with ids like G-XXXX-XXXX", () => {
    expect(allProfiles()).toHaveLength(200);
    for (const p of allProfiles()) expect(p.id).toMatch(/^G-[A-Z0-9]{4}-[A-Z0-9]{4}$/);
  });

  it("exposes only the search and get methods", () => {
    const methods = Object.keys(syntheticData).filter((k) => /person/i.test(k));
    expect(methods.sort()).toEqual(["personGet", "personSearch"]);
  });

  it("a search hit is an id, an age band and the brands", async () => {
    const rows = await syntheticData.personSearch("");
    expect(rows).toHaveLength(adults.length);
    for (const r of rows) expect(Object.keys(r).sort()).toEqual(["ageBand", "brands", "id"]);
  });

  it("an adult profile opens only after a reason, and every opening writes an audit event", async () => {
    const audit = createMemoryAuditLog();
    const id = featuredProfiles().adult.id;
    const owner = getDashboardData(viewer("owner"), syntheticData, audit);
    expect(await owner.personGet(id)).toEqual({ kind: "needs-reason", id });
    await expect(owner.personOpen(id, "short")).rejects.toBeInstanceOf(DataAccessError);
    expect(await audit.list()).toHaveLength(0);

    expect(
      await owner.personOpen(id, "Check a sync or merge problem: two accounts joined"),
    ).toEqual({ kind: "opened", id });
    const [ev] = await audit.list();
    expect(ev).toMatchObject({
      who: "dev-owner",
      action: "person.open",
      target: id,
      outcome: "done",
    });
    expect(ev?.reason).toContain("Check a sync or merge problem");

    const got = await owner.personGet(id);
    expect(got.kind).toBe("profile");
    // The grant is the Owner's own: the Data team has not given a reason.
    const data = getDashboardData(viewer("data"), syntheticData, audit);
    expect(await data.personGet(id)).toEqual({ kind: "needs-reason", id });
    // And it shows who accessed it.
    expect((await owner.personAccessedBy(id)).map((a) => a.who)).toEqual(["Alex Morgan"]);
  });

  it("an adult profile holds no name, email, phone or address", async () => {
    for (const p of adults.slice(0, 25)) {
      const got = await syntheticData.personGet(p.id);
      expect(got.kind).toBe("profile");
      const json = JSON.stringify(got);
      expect(json).not.toMatch(/"(name|email|phone|mobile|address|street|dob|birth)\w*"/i);
      expect(json).not.toMatch(/@[a-z0-9-]+\.[a-z]{2,}/i);
    }
  });

  it("person-level receipts leave out sensitive categories", async () => {
    for (const p of adults.slice(0, 60)) {
      const got = await syntheticData.personGet(p.id);
      if (got.kind !== "profile") continue;
      for (const pl of got.profile.places) expect(pl.category).not.toBe("pharm");
      for (const o of got.profile.activity?.outliers ?? []) expect(o.category).not.toBe("pharm");
      for (const a of got.profile.activity?.areas ?? [])
        for (const c of a.categories) expect(c.category).not.toBe("pharm");
    }
  });

  it("activity areas and outliers: every receipt count is a RawCount from the provider and a presented count for the page", async () => {
    const id = adults.find((p) => {
      const g = generateProfileDetail(p as Parameters<typeof generateProfileDetail>[0]);
      return g.activity !== null && g.activity.areas.length >= 2 && g.activity.outliers.length > 0;
    })?.id;
    expect(id).toBeTruthy();
    const raw = await syntheticData.personGet(id!);
    if (raw.kind !== "profile") throw new Error("expected a profile");
    const a = raw.profile.activity!;
    expect(isRawCount(a.totalReceipts)).toBe(true);
    for (const x of a.areas) {
      expect(isRawCount(x.receipts)).toBe(true);
      for (const c of x.categories) expect(isRawCount(c.receipts)).toBe(true);
    }
    for (const p of a.points) expect(isRawCount(p.receipts)).toBe(true);

    // Through the page's door: Owner and Data team see the exact small count, marked small; nothing raw is left.
    for (const role of ["owner", "data"]) {
      const audit = createMemoryAuditLog();
      const d = getDashboardData(viewer(role), syntheticData, audit);
      await d.personOpen(id!, "Confirm a geocoding result: home area looks too wide");
      const got = await d.personGet(id!);
      if (got.kind !== "profile") throw new Error("expected a profile");
      expect(raws(got.profile)).toEqual([]);
      const act = got.profile.activity!;
      expect(act.areas.length).toBe(a.areas.length);
      for (const [i, x] of act.areas.entries()) {
        expect(x.receipts.value).toBe(a.areas[i]!.receipts.n);
        expect(typeof x.receipts.display).toBe("string");
        expect(x.receipts.suppressed).toBe(x.receipts.value < 10);
      }
      // The fences are plain GeoJSON after presentation.
      expect(["Polygon", "MultiPolygon"]).toContain(act.areas[0]!.fence.type);
      expect(act.outliers.length).toBe(a.outliers.length);
    }
  });

  it("the screenshot route for the activity map opens the featured map profile (an adult with areas and outliers)", async () => {
    const routes = JSON.parse(readFileSync(resolve(process.cwd(), "../../tools/shots/routes.dashboard.json"), "utf8")) as {
      name: string;
      path: string;
    }[];
    const route = routes.find((r) => r.name === "person-map-owner");
    const p = featuredMapProfile();
    expect(p).not.toBeNull();
    expect(route?.path).toBe(`/person?id=${p!.id}`);
    const a = generateProfileDetail(p!).activity!;
    expect(a.areas.length).toBeGreaterThanOrEqual(2);
    expect(a.outliers.length).toBeGreaterThanOrEqual(1);
  });

  it("the activity map never carries a shop's own coordinates", async () => {
    // A shop that sits exactly on its suburb's own point (it could not be moved inside the SA2) shares that public
    // point with a suburb dot, so it is left out: the suburb point is not the shop's secret.
    const merchants = new Set(
      generateMerchants()
        .filter((m) => {
          const s = getSuburb(m.suburbCode);
          return !s || Math.round(s.lat * 1e5) / 1e5 !== m.lat || Math.round(s.lon * 1e5) / 1e5 !== m.lon;
        })
        .map((m) => `${m.lat},${m.lon}`),
    );
    for (const p of adults.slice(0, 40)) {
      const got = await syntheticData.personGet(p.id);
      if (got.kind !== "profile" || !got.profile.activity) continue;
      const a = got.profile.activity;
      for (const pt of a.points) expect(merchants.has(`${pt.lat},${pt.lon}`)).toBe(false);
      for (const o of a.outliers) expect(merchants.has(`${o.lat},${o.lon}`)).toBe(false);
    }
  });

  it("search takes a GOD id or the start of one, and finds nothing by name", async () => {
    const id = adults[0]!.id;
    expect((await syntheticData.personSearch(id)).map((r) => r.id)).toEqual([id]);
    expect((await syntheticData.personSearch(id.slice(0, 6))).some((r) => r.id === id)).toBe(true);
    expect(await syntheticData.personSearch("Jane Citizen")).toEqual([]);
    expect(await syntheticData.personSearch("jane@example.com")).toEqual([]);
  });
});

describe("each page's data refuses the roles it is not for", () => {
  const people = (c: string) => getDashboardData(viewer(c), syntheticData, createMemoryAuditLog());

  it("brand leads get no insight, person, quality or admin data", async () => {
    for (const c of ["brand_lead_yourtal", "brand_lead_snapapp", "brand_lead_ftr"]) {
      const d = people(c);
      await expect(d.insight({ entity: "southern" })).rejects.toBeInstanceOf(DataAccessError);
      await expect(d.personSearch("")).rejects.toBeInstanceOf(DataAccessError);
      await expect(d.personGet("G-AAAA-BBBB")).rejects.toBeInstanceOf(DataAccessError);
      await expect(d.quality()).rejects.toBeInstanceOf(DataAccessError);
      await expect(d.adminAllowList()).rejects.toBeInstanceOf(DataAccessError);
      await expect(d.adminAudit()).rejects.toBeInstanceOf(DataAccessError);
    }
  });

  it("executives get no person, quality or admin data; the Data team gets no admin data", async () => {
    const exec = people("executive");
    await expect(exec.personSearch("")).rejects.toBeInstanceOf(DataAccessError);
    await expect(
      exec.personOpen("G-AAAA-BBBB", "Check a sync or merge problem: x"),
    ).rejects.toBeInstanceOf(DataAccessError);
    await expect(exec.quality()).rejects.toBeInstanceOf(DataAccessError);
    await expect(exec.adminSessions(null)).rejects.toBeInstanceOf(DataAccessError);
    await expect(exec.insight({ entity: "southern" })).resolves.toBeDefined();

    const data = people("data");
    await expect(data.adminAllowList()).rejects.toBeInstanceOf(DataAccessError);
    await expect(data.adminAudit()).rejects.toBeInstanceOf(DataAccessError);
    await expect(data.quality()).resolves.toBeDefined();
    await expect(data.personSearch("")).resolves.toBeDefined();
  });

  it("only the Owner reads the allow-list, the audit log and sessions", async () => {
    const stores = {
      allowList: createMemoryAllowList({ seed: ALLOW_LIST_SEED }),
      sessions: createMemorySessionStore({ seed: devSessionSeed(Date.now()) }),
    };
    const owner = getDashboardData(viewer("owner"), syntheticData, undefined, stores);
    expect((await owner.adminAllowList()).length).toBeGreaterThanOrEqual(5);
    expect((await owner.adminAudit()).rows.length).toBeGreaterThan(0);
    // Dev sign-in has no session id: the viewer's own sessions are "current".
    const sessions = await owner.adminSessions(null);
    expect(sessions.filter((s) => s.current).map((s) => s.person)).toEqual(["Alex Morgan"]);
    expect(sessions.map((s) => s.device)).toContain("Chrome on Windows");
    // With a real session, only that one is "current".
    const marked = await owner.adminSessions("s-dev-2");
    expect(marked.filter((s) => s.current).map((s) => s.id)).toEqual(["s-dev-2"]);
    expect(JSON.stringify(sessions)).not.toMatch(/tokenHash|[0-9a-f]{64}/);
  });
});

describe("data quality", () => {
  it("reports replication lag per source and the merges undone", async () => {
    const q = await getDashboardData(viewer("owner")).quality();
    expect(q.lag).toHaveLength(3);
    expect(q.merges.undone).toEqual({ value: 7, display: "7", suppressed: true });
  });
});
