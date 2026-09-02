import { useState } from "react";
import Icon from "../components/ui/Icon.jsx";
import {
  Card,
  PageHeader,
  StatCard,
  Table,
  TableWrap,
  Td,
  Th,
  Tr,
} from "../components/ui/primitives.jsx";
import { SELECT_SM } from "../components/ui/styles.js";

/**
 * NOTE: every figure on this page is placeholder data. There is no analytics
 * endpoint yet — see `SkillAra_server` — so nothing here is wired to the API.
 * The banner below says so rather than letting fabricated numbers read as real.
 */
const ENROLMENT_SERIES = [
  { label: "Mar", value: 3100 },
  { label: "Apr", value: 4200 },
  { label: "May", value: 4500 },
  { label: "Jun", value: 6100 },
  { label: "Jul", value: 7000 },
  { label: "Aug", value: 8400 },
];

const PLAN_SHARE = [
  { label: "Free / Trial", pct: 40, stroke: "var(--color-line-strong)", dot: "bg-line-strong" },
  { label: "Professional", pct: 30, stroke: "var(--color-brand)", dot: "bg-brand" },
  { label: "Starter", pct: 20, stroke: "var(--color-success)", dot: "bg-success" },
  { label: "Enterprise", pct: 10, stroke: "var(--color-warning)", dot: "bg-warning" },
];

const TOP_TENANTS = [
  { name: "Apex Coding Academy", subdomain: "apex-code", users: 1840, courses: 42, activity: "88%" },
  { name: "Oakridge International", subdomain: "oakridge", users: 1205, courses: 28, activity: "81%" },
  { name: "Vellore Tech (VIT)", subdomain: "vit-code", users: 950, courses: 36, activity: "79%" },
  { name: "National Academy", subdomain: "national-acad", users: 840, courses: 14, activity: "74%" },
];

/** Builds the line and area paths for a simple sparkline-style chart. */
function buildPaths(series, width, height) {
  const max = Math.max(...series.map((d) => d.value));
  const min = 0;
  const step = width / (series.length - 1);

  const points = series.map((d, i) => ({
    x: i * step,
    y: height - ((d.value - min) / (max - min)) * height,
  }));

  const line = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
  const area = `${line} L ${width} ${height} L 0 ${height} Z`;
  return { points, line, area };
}

function EnrolmentChart() {
  const W = 500;
  const H = 150;
  const { points, line, area } = buildPaths(ENROLMENT_SERIES, W, H);
  const total = ENROLMENT_SERIES[ENROLMENT_SERIES.length - 1].value;
  const summary = `Learner enrolment from ${ENROLMENT_SERIES[0].label} to ${ENROLMENT_SERIES.at(-1).label}, rising from ${ENROLMENT_SERIES[0].value.toLocaleString()} to ${total.toLocaleString()}.`;

  return (
    <Card className="p-5 lg:col-span-2">
      <figure>
        <figcaption className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <span className="text-base font-semibold text-ink">Learner enrolment growth</span>
          <span className="tabular rounded-chip bg-brand-subtle px-2 py-0.5 text-xs font-semibold text-brand-hover">
            {total.toLocaleString()} learners
          </span>
        </figcaption>

        <div className="rounded-surface bg-surface-sunken p-4">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="h-44 w-full overflow-visible"
            role="img"
            aria-label={summary}
          >
            <defs>
              <linearGradient id="enrolFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--color-brand)" stopOpacity="0.22" />
                <stop offset="100%" stopColor="var(--color-brand)" stopOpacity="0" />
              </linearGradient>
            </defs>

            {[0.25, 0.5, 0.75].map((f) => (
              <line
                key={f}
                x1="0"
                y1={H * f}
                x2={W}
                y2={H * f}
                stroke="var(--color-line)"
                strokeWidth="1"
              />
            ))}

            <path d={area} fill="url(#enrolFill)" />
            <path
              d={line}
              fill="none"
              stroke="var(--color-brand)"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {points.map((p, i) => (
              <circle
                key={ENROLMENT_SERIES[i].label}
                cx={p.x}
                cy={p.y}
                r="4"
                fill="var(--color-brand)"
                stroke="var(--color-surface)"
                strokeWidth="2"
              />
            ))}
          </svg>

          <div className="mt-2 flex justify-between border-t border-line pt-2 text-[11px] font-semibold text-ink-subtle">
            {ENROLMENT_SERIES.map((d) => (
              <span key={d.label}>{d.label}</span>
            ))}
          </div>
        </div>

        {/* Charts are not screen-reader friendly on their own (`data-table`). */}
        <details className="mt-4 border-t border-line pt-3">
          <summary className="cursor-pointer text-sm font-medium text-ink-muted transition-colors duration-150 ease-standard hover:text-ink">
            View as table
          </summary>
          <table className="mt-3 w-full text-left text-sm">
            <caption className="sr-only">{summary}</caption>
            <thead>
              <tr>
                <Th>Month</Th>
                <Th className="text-right">Learners</Th>
              </tr>
            </thead>
            <tbody>
              {ENROLMENT_SERIES.map((d) => (
                <Tr key={d.label}>
                  <Td className="text-ink">{d.label}</Td>
                  <Td className="tabular text-right font-medium text-ink">
                    {d.value.toLocaleString()}
                  </Td>
                </Tr>
              ))}
            </tbody>
          </table>
        </details>
      </figure>
    </Card>
  );
}

function PlanShareChart() {
  const summary = `Subscription share: ${PLAN_SHARE.map((p) => `${p.label} ${p.pct}%`).join(", ")}.`;
  let offset = 0;

  return (
    <Card className="flex flex-col p-5">
      <figure className="flex flex-1 flex-col">
        <figcaption className="mb-2 text-base font-semibold text-ink">
          Subscription share
        </figcaption>

        <div className="flex flex-1 items-center justify-center">
          <svg viewBox="0 0 36 36" className="h-40 w-40 -rotate-90" role="img" aria-label={summary}>
            {PLAN_SHARE.map((seg) => {
              const dash = `${seg.pct} ${100 - seg.pct}`;
              const el = (
                <circle
                  key={seg.label}
                  cx="18"
                  cy="18"
                  r="15.91"
                  fill="none"
                  stroke={seg.stroke}
                  strokeWidth="3.5"
                  strokeDasharray={dash}
                  strokeDashoffset={-offset}
                />
              );
              offset += seg.pct;
              return el;
            })}
          </svg>
        </div>

        {/* Percentages are written out, so the split never depends on hue alone. */}
        <ul className="mt-3 grid grid-cols-2 gap-2 border-t border-line pt-3 text-xs font-medium text-ink-muted">
          {PLAN_SHARE.map((seg) => (
            <li key={seg.label} className="flex items-center gap-1.5">
              <span className={`h-2 w-2 shrink-0 rounded-full ${seg.dot}`} aria-hidden="true" />
              <span className="truncate">
                {seg.label} <span className="tabular text-ink">{seg.pct}%</span>
              </span>
            </li>
          ))}
        </ul>
      </figure>
    </Card>
  );
}

export default function Analytics() {
  const [timeRange, setTimeRange] = useState("30D");

  return (
    <>
      <PageHeader
        title="Platform analytics"
        description="Cross-tenant performance and growth."
        actions={
          <label>
            <span className="sr-only">Time range</span>
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className={`${SELECT_SM} w-auto min-w-[140px]`}
            >
              <option value="7D">Last 7 days</option>
              <option value="30D">Last 30 days</option>
              <option value="90D">Last 90 days</option>
            </select>
          </label>
        }
      />

      <div
        role="status"
        className="mb-6 flex items-start gap-2.5 rounded-surface border border-warning-border bg-warning-subtle p-3 text-sm text-warning"
      >
        <Icon name="warning" size={16} className="mt-0.5 shrink-0" />
        <p>
          <span className="font-semibold">Placeholder data.</span> There is no analytics endpoint
          yet, so every figure on this page is illustrative and not drawn from your platform.
        </p>
      </div>

      <section aria-label="Key metrics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Monthly recurring revenue" value="12,450" prefix="$" delta={18} deltaLabel="vs last period" />
        <StatCard label="Daily active learners" value="4,821" delta={12} deltaLabel="vs last period" />
        <StatCard label="Active tenant portals" value="14" delta={1} deltaLabel="new this period" />
        <StatCard label="Average system CPU" value="24.8" suffix="%" />
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <EnrolmentChart />
        <PlanShareChart />
      </div>

      <section className="mt-8" aria-labelledby="top-orgs">
        <h2 id="top-orgs" className="mb-4 text-lg font-semibold text-ink">
          Top performing organizations
        </h2>

        <TableWrap>
          <Table>
            <thead>
              <tr>
                <Th>Organization</Th>
                <Th>Workspace</Th>
                <Th className="text-right">Users</Th>
                <Th className="text-right">Courses</Th>
                <Th className="text-right">Activity</Th>
              </tr>
            </thead>
            <tbody>
              {TOP_TENANTS.map((t) => (
                <Tr key={t.subdomain}>
                  <Td className="font-medium text-ink">{t.name}</Td>
                  <Td className="break-token font-mono text-xs">{t.subdomain}</Td>
                  <Td className="tabular text-right">{t.users.toLocaleString()}</Td>
                  <Td className="tabular text-right">{t.courses}</Td>
                  <Td className="tabular text-right font-semibold text-ink">{t.activity}</Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        </TableWrap>
      </section>
    </>
  );
}
