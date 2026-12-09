import { CITIES, STATE_CODES, SUBURBS, kmBetween, stateAt } from "./geo";
import { mulberry32, type Rng } from "./rng";
import { trend } from "./series";
import { CATEGORIES, MONTHS } from "./world";

/**
 * Brand insight: who shops at a fictional chain, merchant or category. Exact numbers; the
 * dashboard's data layer turns every count into a thresholded figure for the viewer. Deterministic: the same
 * entity gives the same report on every machine. Ported from the approved prototype (2026-11-26).
 */

export interface InsightEntity {
  id: string;
  name: string;
  kind: string;
  group: "Chains and merchants" | "Categories";
  /** Index into CATEGORIES. */
  category: number;
  /** Registered people who shopped here (adults). */
  audience: number;
  /** The metropolitan areas it trades in, most important first. */
  cities: readonly string[];
  seed: number;
}

const CATEGORY_AUDIENCE = [41200, 58900, 26300, 33700, 12800, 17400] as const;

export const INSIGHT_ENTITIES: readonly InsightEntity[] = [
  {
    id: "southern",
    name: "Southern Cross Fuel",
    kind: "Fuel chain, 212 sites",
    group: "Chains and merchants",
    category: 0,
    audience: 18420,
    cities: ["Brisbane", "Gold Coast", "Sydney", "Perth", "Newcastle"],
    seed: 11,
  },
  {
    id: "harbour",
    name: "Harbour & Bean",
    kind: "Café group, 64 sites",
    group: "Chains and merchants",
    category: 2,
    audience: 7960,
    cities: ["Sydney", "Melbourne", "Brisbane", "Perth"],
    seed: 12,
  },
  {
    id: "kidzone",
    name: "Kidzone Play",
    kind: "Kids' entertainment, 38 venues",
    group: "Chains and merchants",
    category: 5,
    audience: 3240,
    cities: ["Brisbane", "Gold Coast", "Sunshine Coast", "Sydney"],
    seed: 13,
  },
  {
    id: "coastline",
    name: "Coastline Grocers",
    kind: "Grocery chain, 91 stores",
    group: "Chains and merchants",
    category: 1,
    audience: 24150,
    cities: ["Gold Coast", "Sunshine Coast", "Newcastle", "Brisbane", "Wollongong"],
    seed: 14,
  },
  ...CATEGORIES.map(
    (c, i): InsightEntity => ({
      id: `cat-${c.id}`,
      name: `Category: ${c.name}`,
      kind: `All ${c.name.toLowerCase()} merchants in the data`,
      group: "Categories",
      category: i,
      audience: CATEGORY_AUDIENCE[i]!,
      cities: ["Sydney", "Melbourne", "Brisbane", "Perth", "Adelaide", "Gold Coast"],
      seed: 20 + i,
    }),
  ),
];

export function insightEntity(id: string): InsightEntity | undefined {
  return INSIGHT_ENTITIES.find((e) => e.id === id);
}

/** Whether the entity's category is sensitive (pharmacy and health): higher threshold. */
export function isSensitiveEntity(e: InsightEntity): boolean {
  return CATEGORIES[e.category]?.sensitive === true;
}

/* ---------------- vocabulary ---------------- */

const SEGMENTS: Record<number, readonly string[]> = {
  0: ["Commuter, fuel twice a week", "Tradies and fleet drivers", "Weekend road-trippers", "Fuel-and-snack stoppers", "Price-led, switches often"],
  1: ["Family grocery shopper", "Weekly big shop", "Health-conscious cook", "Student budget", "Late-night top-up"],
  2: ["Coffee daily", "Weekday lunch", "Weekend brunch", "Remote workers", "Takeaway commuters"],
  3: ["Home upgraders", "Gift buyers", "Bargain hunters", "Outdoor enthusiasts", "Fashion regulars"],
  4: ["Family health stock-up", "Skincare buyers", "Seasonal-wellness buyers", "Regular repeat scripts", "Baby and toddler care"],
  5: ["Family weekend planners", "Birthday-party hosts", "School-holiday parents", "Date-night goers", "Friend-group outings"],
};

const COMPETITORS: Record<number, readonly string[]> = {
  0: ["Pacific Petroleum", "Ironbark Fuel", "Wattle Energy"],
  1: ["FreshMart Co-op", "Bluegum Foods", "Outback Outfitters"],
  2: ["Laneway Roasters", "Brew Society", "Coastline Grocers"],
  3: ["Kestrel Home", "Tidewater Fashion", "Outback Outfitters"],
  4: ["Wattle Pharmacy", "Care Corner Pharmacy", "Coastline Grocers"],
  5: ["Jumpworks Arena", "Starlight Cinemas", "Little Orbit Play"],
};

const FREQUENCY = [
  [18, 34, 32, 16],
  [9, 30, 41, 20],
  [14, 30, 34, 22],
  [52, 34, 11, 3],
  [22, 44, 26, 8],
  [44, 38, 15, 3],
] as const;
export const FREQUENCY_LABELS = ["Once a month or less", "2 to 3 times a month", "Weekly", "Two or more a week"] as const;

const SPEND: Record<number, { labels: readonly string[]; weights: readonly number[] }> = {
  0: { labels: ["Under AUD $40", "AUD $40–79", "AUD $80–119", "AUD $120+"], weights: [10, 38, 38, 14] },
  1: { labels: ["Under AUD $30", "AUD $30–79", "AUD $80–149", "AUD $150+"], weights: [12, 31, 36, 21] },
  2: { labels: ["Under AUD $8", "AUD $8–14", "AUD $15–29", "AUD $30+"], weights: [26, 44, 24, 6] },
  3: { labels: ["Under AUD $30", "AUD $30–99", "AUD $100–249", "AUD $250+"], weights: [24, 40, 24, 12] },
  4: { labels: ["Under AUD $15", "AUD $15–39", "AUD $40–89", "AUD $90+"], weights: [28, 36, 24, 12] },
  5: { labels: ["Under AUD $25", "AUD $25–59", "AUD $60–119", "AUD $120+"], weights: [14, 34, 32, 20] },
};

/** Adult age mix by category, bands 18–24 to 65+. */
const AGE_MIX: Record<number, readonly number[]> = {
  0: [0.18, 0.3, 0.22, 0.15, 0.1, 0.05],
  1: [0.1, 0.22, 0.28, 0.2, 0.12, 0.08],
  2: [0.26, 0.32, 0.2, 0.12, 0.07, 0.03],
  3: [0.14, 0.26, 0.26, 0.18, 0.1, 0.06],
  4: [0.08, 0.2, 0.22, 0.2, 0.16, 0.14],
  5: [0.04, 0.2, 0.34, 0.22, 0.1, 0.1],
};
export const ADULT_AGE_LABELS = ["18–24", "25–34", "35–44", "45–54", "55–64", "65+"] as const;

export const OCCUPATIONS = [
  "Hospitality and retail",
  "Healthcare and care",
  "Trades and construction",
  "Office and admin",
  "Education",
  "Students",
  "Other",
] as const;
export const INCOME_BANDS = [
  "Up to AUD $18,200",
  "AUD $18,201–45,000",
  "AUD $45,001–120,000",
  "AUD $120,001–180,000",
  "Over AUD $180,000",
] as const;

/* ---------------- result shape ---------------- */

export interface ShareRow {
  label: string;
  /** People in the group. */
  n: number;
}
export interface AreaRow {
  name: string;
  postcode: string;
  state: string;
  n: number;
}
export interface SegmentRow {
  name: string;
  n: number;
  /** Share (0..1) of the people living in the same areas who fit the segment. */
  areaShare: number;
  /** 100 is average for the area. */
  index: number;
}

export interface AudienceReport {
  entity: InsightEntity;
  /** Registered people in the audience. */
  audience: number;
  /** The last 12 months, oldest first. */
  months: string[];
  series: number[];
  /** Growth in the last 90 days (a rate, 0.12 is +12%). */
  growth90: number;
  visitsPerMonth: number;
  homeAreas: AreaRow[];
  activityAreas: AreaRow[];
  age: ShareRow[];
  occupation: ShareRow[];
  income: ShareRow[];
  segments: SegmentRow[];
  frequency: ShareRow[];
  spend: ShareRow[];
  alsoShopsAt: ShareRow[];
  godBrands: ShareRow[];
  census: { medianWeeklyHouseholdIncome: number; householdsWithChildrenPct: number; bornOverseasPct: number };
}

/* ---------------- generation ---------------- */

const METRO = CITIES.filter((c) => c.kind !== "town");
const metroCache = new Map<number, number>();

/** Index into CITIES of the metropolitan area a suburb belongs to. */
function metroOfSuburb(i: number): number {
  const hit = metroCache.get(i);
  if (hit !== undefined) return hit;
  const s = SUBURBS[i]!;
  let best = METRO[0]!;
  let bd = Infinity;
  for (const c of METRO) {
    const d = kmBetween(s[3], s[2], c.lat, c.lon);
    if (d < bd) {
      bd = d;
      best = c;
    }
  }
  metroCache.set(i, best.index);
  return best.index;
}

function norm(v: readonly number[]): number[] {
  const t = v.reduce((a, b) => a + b, 0) || 1;
  return v.map((x) => x / t);
}
function jit(r: Rng, v: readonly number[]): number[] {
  return norm(v.map((x) => x * (0.8 + r() * 0.4)));
}
function rows(labels: readonly string[], shares: readonly number[], a: number): ShareRow[] {
  return labels.map((label, i) => ({ label, n: Math.round((shares[i] ?? 0) * a) }));
}

function areas(e: InsightEntity, r: Rng, a: number, spill: boolean): AreaRow[] {
  const wanted = new Set(e.cities);
  const scored: { i: number; w: number }[] = [];
  SUBURBS.forEach((_, i) => {
    const city = CITIES[metroOfSuburb(i)]!;
    if (!wanted.has(city.name)) return;
    const rank = e.cities.indexOf(city.name);
    scored.push({ i, w: (0.25 + r()) * Math.pow(spill ? 0.62 : 0.45, rank) });
  });
  scored.sort((x, y) => y.w - x.w);
  const top = scored.slice(0, spill ? 9 : 8);
  const weights = top.map((o) => Math.pow(o.w, 1.4));
  const total = weights.reduce((x, y) => x + y, 0) || 1;
  // The listed areas hold about two thirds of the audience; the rest is spread thinly elsewhere.
  const coverage = spill ? 0.57 : 0.68;
  return top
    .map((o, k) => {
      const s = SUBURBS[o.i]!;
      const city = CITIES[metroOfSuburb(o.i)]!;
      const st = stateAt(s[3], s[2]);
      return {
        name: s[0],
        postcode: s[1],
        state: STATE_CODES[st >= 0 ? st : city.state] ?? "",
        n: Math.round((weights[k]! / total) * coverage * a),
      };
    })
    .sort((x, y) => y.n - x.n);
}

/** The audience report for one entity. */
export function audienceReport(e: InsightEntity): AudienceReport {
  const r = mulberry32(e.seed * 91);
  const a = e.audience;

  const gs = trend(e.seed * 7, a * 0.34, a, 0.02).slice(-12);
  gs[gs.length - 1] = a;
  const g90 = (gs[11]! - gs[8]!) / gs[8]!;

  const homeAreas = areas(e, r, a, false);
  const activityAreas = areas(e, r, a, true);

  const age = rows(ADULT_AGE_LABELS, jit(r, AGE_MIX[e.category]!), a);
  const occupation = rows(OCCUPATIONS, jit(r, [24, 17, 15, 14, 9, 12, 9]), a);
  const income = rows(INCOME_BANDS, jit(r, [11, 31, 48, 8, 2]), a);

  const segNames = SEGMENTS[e.category] ?? [];
  const segments: SegmentRow[] = segNames
    .map((name, i) => {
      const sh = 0.34 - i * 0.045 + (r() - 0.5) * 0.04;
      const ar = 0.12 + r() * 0.08;
      return { name, n: Math.round(sh * a), areaShare: ar, index: Math.round((sh / ar) * 100) };
    })
    .sort((x, y) => y.index - x.index);

  const frequency = rows(FREQUENCY_LABELS, norm(FREQUENCY[e.category]!), a);
  const sp = SPEND[e.category]!;
  const spend = rows(sp.labels, norm(sp.weights), a);
  const alsoShopsAt = (COMPETITORS[e.category] ?? [])
    .map((name) => ({ label: name, n: Math.round((0.18 + r() * 0.38) * a) }))
    .sort((x, y) => y.n - x.n);

  const brandShares = [0.64 + r() * 0.1, 0.38 + r() * 0.14, 0.1 + r() * 0.08];
  const godBrands: ShareRow[] = rows(["YourTal", "SnapApp", "Free Tax Returns"], brandShares, a);

  return {
    entity: e,
    audience: a,
    months: MONTHS.slice(-12),
    series: gs,
    growth90: g90,
    visitsPerMonth: Math.round((1.4 + r() * 3.1) * 10) / 10,
    homeAreas,
    activityAreas,
    age,
    occupation,
    income,
    segments,
    frequency,
    spend,
    alsoShopsAt,
    godBrands,
    census: {
      medianWeeklyHouseholdIncome: 1650 + (e.seed % 7) * 35,
      householdsWithChildrenPct: 28 + (e.seed % 5),
      bornOverseasPct: 22 + (e.seed % 6),
    },
  };
}
