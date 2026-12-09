import type { Metadata } from "next";
import "@/components/pages/pages.css";
import { StackedBar } from "@/components/charts";
import { Sparkline } from "@/components/charts/Sparkline";
import { Badge, Card, Num, PageHeader, StatGrid, type BadgeTone } from "@/components/ui";
import { fmtDateTime } from "@/lib/dates";
import { fmtInt, fmtPct } from "@/lib/format";
import { PAGES } from "@/lib/pages";
import { requirePage } from "@/server/access";
import { getDashboardData } from "@/server/data";
import { getViewer } from "@/server/viewer";

export const metadata: Metadata = { title: PAGES.quality.title };

function lagText(s: number): string {
  return s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${s % 60} s`;
}

const JOB_RESULT: Record<string, { tone: BadgeTone; text: string }> = {
  ok: { tone: "ok", text: "Passed" },
  warn: { tone: "warn", text: "Slow" },
  crit: { tone: "crit", text: "Failed, retrying" },
};

/** Data quality: Owner and Data team. Whether GOD matches the apps, how fresh it is. */
export default async function QualityPage() {
  const viewer = requirePage(await getViewer(), "quality");
  const q = await getDashboardData(viewer).quality();
  const totalMerges = q.merges.bySignIn.value + q.merges.byEmail.value;
  const geoTotal = q.geocoding.reduce((a, g) => a + g.value.value, 0) || 1;

  return (
    <div className="page-body">
      <PageHeader title={PAGES.quality.title} sub={PAGES.quality.sub} />

      <StatGrid>
        {q.lag.map((l) => (
          <div className="card kpi" key={l.source}>
            <div className="l">Replication lag, {l.source}</div>
            <div className="v">{lagText(l.seconds)}</div>
            <div className="n">
              <Badge tone={l.status === "ok" ? "ok" : "warn"}>{l.status === "ok" ? "Within 2 min" : "Above 5 min"}</Badge>
            </div>
            <Sparkline values={l.series} color={l.status === "ok" ? "var(--ok)" : "var(--warn)"} />
          </div>
        ))}
        <div className="card kpi">
          <div className="l">Merges undone</div>
          <div className="v">
            <Num n={q.merges.undone} />
          </div>
          <div className="n">
            of {fmtInt(totalMerges)} merges, {fmtPct(q.merges.undone.value / (totalMerges || 1), 2)}
          </div>
        </div>
      </StatGrid>

      <div className="cols">
        <Card title="Rows in GOD against rows in the app" flush>
          <div className="tablewrap">
            <table>
              <caption className="sr-only">Rows in GOD and in each app, by table</caption>
              <thead>
                <tr>
                  <th scope="col">App</th>
                  <th scope="col">Table</th>
                  <th scope="col" className="num">
                    In GOD
                  </th>
                  <th scope="col" className="num">
                    In the app
                  </th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {q.rows.map((r) => {
                  const d = r.inGod.value - r.inApp.value;
                  return (
                    <tr key={`${r.app}-${r.table}`}>
                      <td>{r.app}</td>
                      <td>{r.table}</td>
                      <td className="num">
                        <Num n={r.inGod} />
                      </td>
                      <td className="num">
                        <Num n={r.inApp} />
                      </td>
                      <td>{d === 0 ? <Badge tone="ok">Match</Badge> : <Badge tone="warn">Mismatch {Math.abs(d)}</Badge>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="xs muted pad">Small gaps are rows still in flight. Gaps that stay open for 10 minutes raise an alert.</p>
        </Card>
        <div className="stack">
          <Card title="Geocoding precision">
            <p className="small muted">How exactly each home area was placed.</p>
            <StackedBar
              title="Geocoding precision"
              description="Share of home areas placed at address, suburb or postcode level."
              segments={q.geocoding.map((g, i) => ({
                label: g.label,
                value: g.value.value,
                display: g.value.display,
                color: ["var(--ok)", "var(--info)", "var(--warn)"][i] ?? "var(--acc)",
              }))}
            />
            <p className="xs muted">{fmtPct(q.geocoding[0] ? q.geocoding[0].value.value / geoTotal : 0)} are placed at address level.</p>
          </Card>
          <Card title="Identity merges">
            <p className="small muted">Accounts joined into one person, by how they were linked.</p>
            <StackedBar
              title="Identity merges"
              description="Merges by YourTal sign-in and by verified email."
              segments={[
                { label: "By YourTal sign-in", value: q.merges.bySignIn.value, display: q.merges.bySignIn.display, color: "var(--acc)" },
                { label: "By verified email", value: q.merges.byEmail.value, display: q.merges.byEmail.display, color: "var(--info)" },
              ]}
            />
            <div className="row small">
              <span className="pill plain">
                <Num n={q.merges.undone} /> undone
              </span>
              <span className="muted">An undo splits the person back into separate profiles.</span>
            </div>
          </Card>
        </div>
      </div>

      <Card title="Job runs" flush>
        <div className="tablewrap">
          <table>
            <caption className="sr-only">Scheduled jobs and their last result</caption>
            <thead>
              <tr>
                <th scope="col">Job</th>
                <th scope="col">Schedule</th>
                <th scope="col">Last run</th>
                <th scope="col" className="num">
                  Duration
                </th>
                <th scope="col">Result</th>
              </tr>
            </thead>
            <tbody>
              {q.jobs.map((j) => (
                <tr key={j.name}>
                  <td className="mono">{j.name}</td>
                  <td>{j.schedule}</td>
                  <td>{fmtDateTime(j.lastRun)}</td>
                  <td className="num">{j.duration}</td>
                  <td>
                    <Badge tone={JOB_RESULT[j.result]?.tone ?? "default"}>{JOB_RESULT[j.result]?.text ?? j.result}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
