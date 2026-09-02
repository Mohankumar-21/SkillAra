import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { fetchTenants, fetchPlatformCourseStats, fetchPlans } from "../api/admin.js";
import { getRootDomain } from "../utils/tenant.js";
import Icon from "../components/ui/Icon.jsx";
import {
  Card,
  EmptyState,
  ErrorState,
  PageHeader,
  SectionHeading,
  Skeleton,
  StatCard,
  StatusDot,
  Table,
  TableSkeleton,
  TableWrap,
  Td,
  Th,
  Tr,
} from "../components/ui/primitives.jsx";

const GrowthChart = lazy(() => import("../components/dashboard/GrowthChart.jsx"));

const MONTHS = 12;

const STATUS_VARIANT = { ACTIVE: "success", TRIAL: "warning", EXPIRED: "error" };
const STATUS_LABEL = { ACTIVE: "Active", TRIAL: "Trial", EXPIRED: "Expired" };

function tenantStatus(t) {
  return t.subscriptionStatus || (t.status ? "ACTIVE" : "EXPIRED");
}

/** Normalises any billing cycle to a monthly figure so plans are comparable. */
function monthlyPrice(plan) {
  const price = Number(plan?.price);
  if (!Number.isFinite(price)) return null;
  const cycle = String(plan?.billingCycle || "").toLowerCase();
  if (cycle.startsWith("year") || cycle.startsWith("annual")) return price / 12;
  if (cycle.startsWith("quarter")) return price / 3;
  return price;
}

/** Cumulative organization count at the end of each of the last 12 months. */
function buildGrowthSeries(tenants) {
  const now = new Date();
  const buckets = [];

  for (let i = MONTHS - 1; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    buckets.push({
      key: `${d.getFullYear()}-${d.getMonth()}`,
      label: d.toLocaleDateString(undefined, { month: "short" }),
      fullLabel: d.toLocaleDateString(undefined, { month: "long", year: "numeric" }),
      end: new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999).getTime(),
      added: 0,
      total: 0,
    });
  }

  const dated = tenants
    .map((t) => (t.createdAt ? new Date(t.createdAt).getTime() : null))
    .filter((ms) => Number.isFinite(ms));

  for (const b of buckets) {
    b.total = dated.filter((ms) => ms <= b.end).length;
  }
  for (let i = 0; i < buckets.length; i += 1) {
    const prev = i === 0 ? 0 : buckets[i - 1].total;
    buckets[i].added = Math.max(0, buckets[i].total - prev);
  }

  return { buckets, hasDates: dated.length > 0 };
}

export default function Dashboard() {
  const root = getRootDomain() || "skillara.com";

  const [tenants, setTenants] = useState([]);
  const [courseStats, setCourseStats] = useState(null);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    const [tenantsRes, statsRes, plansRes] = await Promise.allSettled([
      fetchTenants(),
      fetchPlatformCourseStats(),
      fetchPlans(),
    ]);

    if (tenantsRes.status === "rejected") {
      setError("We could not load platform data.");
      setLoading(false);
      return;
    }

    setTenants(Array.isArray(tenantsRes.value) ? tenantsRes.value : []);
    setCourseStats(statsRes.status === "fulfilled" ? statsRes.value : null);
    setPlans(plansRes.status === "fulfilled" && Array.isArray(plansRes.value) ? plansRes.value : []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const metrics = useMemo(() => {
    const totalUsers = tenants.reduce((sum, t) => sum + (Number(t.user_count) || 0), 0);

    const cutoff = Date.now() - 30 * 24 * 60 * 60 * 1000;
    const newThisMonth = tenants.filter(
      (t) => t.createdAt && new Date(t.createdAt).getTime() >= cutoff
    ).length;

    const byName = new Map(
      plans.filter((p) => p?.name).map((p) => [String(p.name).toLowerCase(), p])
    );

    let mrr = 0;
    let matched = 0;
    for (const t of tenants) {
      if (tenantStatus(t) !== "ACTIVE") continue;
      const plan = byName.get(String(t.plan || "").toLowerCase());
      const price = monthlyPrice(plan);
      if (price === null) continue;
      mrr += price;
      matched += 1;
    }

    return {
      totalUsers,
      newThisMonth,
      mrr: Math.round(mrr),
      /* Only claim a revenue figure when plans actually resolved. Showing $0
         because the join failed would be a fabricated number. */
      mrrAvailable: plans.length > 0 && matched > 0,
    };
  }, [tenants, plans]);

  const growth = useMemo(() => buildGrowthSeries(tenants), [tenants]);

  const recent = useMemo(
    () =>
      [...tenants]
        .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
        .slice(0, 6),
    [tenants]
  );

  if (error) {
    return (
      <>
        <PageHeader title="Platform dashboard" />
        <Card>
          <ErrorState description={error} onRetry={load} />
        </Card>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Platform dashboard"
        description="Everything running on SkillAra, at a glance."
      />

      <section aria-label="Key metrics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Organizations"
          value={tenants.length}
          delta={loading ? undefined : metrics.newThisMonth}
          deltaLabel="in the last 30 days"
          loading={loading}
        />
        <StatCard label="Total users" value={metrics.totalUsers} loading={loading} />
        <StatCard
          label="Published courses"
          value={courseStats ? courseStats.published : "—"}
          loading={loading}
        />
        <StatCard
          label="Monthly recurring"
          value={metrics.mrrAvailable ? metrics.mrr : "—"}
          prefix={metrics.mrrAvailable ? "$" : ""}
          loading={loading}
        />
      </section>

      {!loading && !metrics.mrrAvailable && (
        <p className="mt-2 flex items-center gap-1.5 text-xs text-ink-subtle">
          <Icon name="info" size={13} />
          Monthly recurring revenue needs active organizations on a priced plan.
        </p>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Suspense fallback={<Card className="p-5"><Skeleton className="h-4 w-40" /><Skeleton className="mt-4 h-56 w-full" /></Card>}>
            <GrowthChart
              buckets={growth.buckets}
              hasDates={growth.hasDates}
              loading={loading}
            />
          </Suspense>
        </div>

        <Card className="p-5">
          <SectionHeading>Course catalog</SectionHeading>
          {loading ? (
            <div className="space-y-3">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : courseStats ? (
            <dl className="divide-y divide-line">
              {[
                { label: "Published", value: courseStats.published, variant: "success" },
                { label: "Draft", value: courseStats.draft, variant: "default" },
                { label: "Archived", value: courseStats.archived, variant: "default" },
                { label: "Blocked", value: courseStats.blocked, variant: "error" },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between py-3">
                  <dt>
                    <StatusDot variant={row.variant}>{row.label}</StatusDot>
                  </dt>
                  <dd className="tabular text-sm font-semibold text-ink">{row.value ?? 0}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <EmptyState
              icon="courses"
              title="Course stats unavailable"
              description="They will appear once the catalog service responds."
            />
          )}
        </Card>
      </div>

      <section className="mt-8" aria-labelledby="recent-orgs">
        <SectionHeading
          id="recent-orgs"
          actions={
            <Link
              to="/tenants"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-control border border-line-strong bg-surface px-3 text-sm font-medium text-ink-muted transition-colors duration-200 ease-standard hover:bg-surface-sunken hover:text-ink"
            >
              View all
              <Icon name="chevronRight" size={14} />
            </Link>
          }
        >
          Recent organizations
        </SectionHeading>

        <TableWrap>
          {loading ? (
            <TableSkeleton rows={5} columns={4} />
          ) : recent.length === 0 ? (
            <EmptyState
              icon="organizations"
              title="No organizations yet"
              description="Create the first academy to start onboarding learners."
              action={
                <Link
                  to="/tenants/new"
                  className="inline-flex min-h-9 items-center gap-2 rounded-control bg-brand px-4 text-sm font-semibold text-brand-fg transition-colors duration-200 ease-standard hover:bg-brand-hover"
                >
                  <Icon name="plus" size={16} />
                  New organization
                </Link>
              }
            />
          ) : (
            <Table>
              <thead>
                <tr>
                  <Th>Organization</Th>
                  <Th>Workspace</Th>
                  <Th className="text-right">Users</Th>
                  <Th>Plan</Th>
                  <Th>Status</Th>
                </tr>
              </thead>
              <tbody>
                {recent.map((t) => {
                  const status = tenantStatus(t);
                  return (
                    <Tr key={t._id}>
                      <Td className="font-medium text-ink">{t.tenant_name || "—"}</Td>
                      <Td className="break-token">
                        {t.sub_domain}.{root}
                      </Td>
                      <Td className="tabular text-right">{t.user_count || 0}</Td>
                      <Td>{t.plan || "FREE"}</Td>
                      <Td>
                        <StatusDot variant={STATUS_VARIANT[status] || "default"}>
                          {STATUS_LABEL[status] || status}
                        </StatusDot>
                      </Td>
                    </Tr>
                  );
                })}
              </tbody>
            </Table>
          )}
        </TableWrap>
      </section>
    </>
  );
}
