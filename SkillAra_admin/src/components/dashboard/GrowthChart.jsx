import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion.js";
import {
  Card,
  EmptyState,
  Skeleton,
  Td,
  Th,
  Tr,
} from "../ui/primitives.jsx";

const MONTHS = 12;

function ChartTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload;
  return (
    <div className="rounded-control border border-line bg-surface px-3 py-2 shadow-pop">
      <p className="text-xs font-semibold text-ink">{row.fullLabel}</p>
      <p className="tabular mt-0.5 text-xs text-ink-muted">
        {row.total} total · +{row.added} new
      </p>
    </div>
  );
}

/**
 * Growth chart. Ships a text summary for screen readers and a visible data
 * table fallback, because a chart alone is not accessible
 * (`screen-reader-summary`, `data-table`).
 */
export default function GrowthChart({ buckets, hasDates, loading }) {
  const reducedMotion = usePrefersReducedMotion();

  if (loading) {
    return (
      <Card className="p-5">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="mt-4 h-56 w-full" />
      </Card>
    );
  }

  const first = buckets[0]?.total ?? 0;
  const last = buckets[buckets.length - 1]?.total ?? 0;
  const net = last - first;

  if (!hasDates) {
    return (
      <Card>
        <EmptyState
          icon="chart"
          title="No growth data yet"
          description="Organization growth appears here once organizations have been created."
        />
      </Card>
    );
  }

  const summary = `Organization growth over the last ${MONTHS} months: ${first} at the start, ${last} now, a net change of ${net >= 0 ? "+" : ""}${net}.`;

  return (
    <Card className="p-5">
      <figure>
        <figcaption className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <span className="text-base font-semibold text-ink">Organization growth</span>
          <span className="text-xs text-ink-subtle">Cumulative, last {MONTHS} months</span>
        </figcaption>

        <div className="h-56 w-full" role="img" aria-label={summary}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={buckets} margin={{ top: 4, right: 8, bottom: 0, left: -20 }}>
              <defs>
                <linearGradient id="growthFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-brand)" stopOpacity={0.22} />
                  <stop offset="100%" stopColor="var(--color-brand)" stopOpacity={0} />
                </linearGradient>
              </defs>
              {/* Grid stays low-contrast so it never competes with the data
                  (`gridline-subtle`). */}
              <CartesianGrid stroke="var(--color-line)" vertical={false} />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={{ stroke: "var(--color-line)" }}
                tick={{ fill: "var(--color-ink-subtle)", fontSize: 12 }}
                interval="preserveStartEnd"
              />
              <YAxis
                allowDecimals={false}
                tickLine={false}
                axisLine={false}
                width={44}
                tick={{ fill: "var(--color-ink-subtle)", fontSize: 12 }}
              />
              <Tooltip content={<ChartTooltip />} cursor={{ stroke: "var(--color-line-strong)" }} />
              <Area
                type="monotone"
                dataKey="total"
                name="Organizations"
                stroke="var(--color-brand)"
                strokeWidth={2}
                fill="url(#growthFill)"
                dot={false}
                activeDot={{ r: 4, fill: "var(--color-brand)" }}
                isAnimationActive={!reducedMotion}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <details className="mt-4 border-t border-line pt-3">
          <summary className="cursor-pointer text-sm font-medium text-ink-muted transition-colors duration-150 ease-standard hover:text-ink">
            View as table
          </summary>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">{summary}</caption>
              <thead>
                <tr>
                  <Th>Month</Th>
                  <Th className="text-right">New</Th>
                  <Th className="text-right">Total</Th>
                </tr>
              </thead>
              <tbody>
                {buckets.map((b) => (
                  <Tr key={b.key}>
                    <Td className="text-ink">{b.fullLabel}</Td>
                    <Td className="tabular text-right">+{b.added}</Td>
                    <Td className="tabular text-right font-medium text-ink">{b.total}</Td>
                  </Tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </figure>
    </Card>
  );
}
