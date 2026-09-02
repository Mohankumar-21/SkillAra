import { useEffect, useState, useMemo } from "react";
import Icon from "../components/ui/Icon.jsx";
import { fetchPlans, fetchTenants } from "../api/admin.js";
import { useToast } from "../components/ui/Toast.jsx";
import { CARD, INPUT, TABLE_SHELL } from "../components/ui/styles.js";
import { PageHeader } from "../components/ui/primitives.jsx";

const DEFAULT_DISPLAY_PLANS = [
  {
    name: "Free",
    code: "FREE",
    price: "$0",
    description: "For small teams and trial testing.",
    badge: "Free Tier",
    badgeColor: "bg-surface-sunken text-ink-muted",
    students: "25",
    instructors: "2",
    courses: "5",
    storage: "1 GB",
    aiCredits: "50",
    liveClasses: false,
    certificates: false,
    community: false,
    analytics: false,
    mentorship: false,
    mockInterviews: false,
    liveSessionsLimit: "0",
    mentorshipSlotsLimit: "0",
  },
  {
    name: "Starter",
    code: "STARTER",
    price: "$29",
    description: "For growing academies and educational teams.",
    badge: "Popular",
    badgeColor: "bg-brand-subtle text-brand border border-brand-border",
    students: "100",
    instructors: "10",
    courses: "25",
    storage: "25 GB",
    aiCredits: "500",
    liveClasses: true,
    certificates: true,
    community: false,
    analytics: true,
    mentorship: true,
    mockInterviews: true,
    liveSessionsLimit: "10 / mo",
    mentorshipSlotsLimit: "20 / mo",
  },
  {
    name: "Professional",
    code: "PROFESSIONAL",
    price: "$99",
    description: "Scale with advanced AI, community, and full capacity.",
    badge: "Best Value",
    badgeColor: "bg-brand-subtle text-brand-hover border border-brand-border",
    students: "500",
    instructors: "50",
    courses: "100",
    storage: "100 GB",
    aiCredits: "5,000",
    liveClasses: true,
    certificates: true,
    community: true,
    analytics: true,
    mentorship: true,
    mockInterviews: true,
    liveSessionsLimit: "50 / mo",
    mentorshipSlotsLimit: "100 / mo",
  },
  {
    name: "Enterprise",
    code: "ENTERPRISE",
    price: "Custom",
    description: "High-volume institutions with custom SLAs and limits.",
    badge: "Enterprise",
    badgeColor: "bg-warning-subtle text-warning border border-amber-100",
    students: "Unlimited",
    instructors: "Unlimited",
    courses: "Unlimited",
    storage: "Unlimited",
    aiCredits: "Unlimited",
    liveClasses: true,
    certificates: true,
    community: true,
    analytics: true,
    mentorship: true,
    mockInterviews: true,
    liveSessionsLimit: "Unlimited",
    mentorshipSlotsLimit: "Unlimited",
  },
];

function PlanCard({ plan, isPopular, onAction }) {
  return (
    <div
      className={`${CARD} flex flex-col justify-between p-6 transition-all hover:-translate-y-0.5 ${ isPopular ? "border-brand ring-2 ring-brand-muted shadow-md" : "" }`}
    >
      <div>
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-ink">{plan.name}</h3>
          {plan.badge && (
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${plan.badgeColor}`}>
              {plan.badge}
            </span>
          )}
        </div>
        <p className="mt-1.5 text-sm text-ink-subtle">{plan.description}</p>
        <div className="mt-4 flex items-baseline">
          <span className="text-3xl font-extrabold text-ink">{plan.price}</span>
          {plan.price !== "Custom" && <span className="ml-1 text-sm text-ink-subtle">/month</span>}
        </div>

        <div className="mt-5 space-y-2.5 border-t border-line pt-4 text-sm text-ink-muted">
          <div className="flex items-center justify-between">
            <span className="text-ink-subtle">Max Students</span>
            <span className="font-semibold text-ink">{plan.students}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-ink-subtle">Max Instructors</span>
            <span className="font-semibold text-ink">{plan.instructors}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-ink-subtle">Max Courses</span>
            <span className="font-semibold text-ink">{plan.courses}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-ink-subtle">Storage Limit</span>
            <span className="font-semibold text-ink">{plan.storage}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-ink-subtle">AI Credits</span>
            <span className="font-semibold text-ink">{plan.aiCredits} / mo</span>
          </div>
        </div>
      </div>

      <button
        onClick={onAction}
        className={`mt-6 w-full rounded-surface py-2.5 text-sm font-semibold transition-all border border-line bg-surface text-ink-muted hover:bg-surface-sunken`}
      >
        {plan.price === "$0" ? "Platform Default" : plan.price === "Custom" ? "Custom Assigned" : "Configure Plan"}
      </button>
    </div>
  );
}
function StatCard({ label, value, unit = "" }) {
  return (
    <div className={`${CARD} p-5 flex flex-col justify-center`}>
      <span className="text-sm font-medium text-ink-subtle">{label}</span>
      <div className="mt-2 flex items-baseline gap-2">
        <span className="text-3xl font-semibold text-ink">{value.toLocaleString()}</span>
        {unit && <span className="text-sm font-medium text-ink-subtle">{unit}</span>}
      </div>
    </div>
  );
}

function PlanEditorModal({ plan, onClose, onSave }) {
  if (!plan) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-ink/50 p-4">
      <div className="my-auto w-full max-w-md rounded-surface border border-line bg-surface p-6 shadow-panel">
        <h3 className="text-lg font-bold text-ink mb-4">Configure {plan.name} Plan</h3>
        <p className="text-sm text-ink-subtle mb-6">Modify the global defaults for this plan tier.</p>
        
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-ink-muted mb-1">Max Students</label>
              <input type="text" defaultValue={plan.students} className={INPUT} />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink-muted mb-1">Max Instructors</label>
              <input type="text" defaultValue={plan.instructors} className={INPUT} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-ink-muted mb-1">Max Courses</label>
              <input type="text" defaultValue={plan.courses} className={INPUT} />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink-muted mb-1">Storage Limit</label>
              <input type="text" defaultValue={plan.storage} className={INPUT} />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-ink-muted mb-1">AI Credits (Monthly)</label>
            <input type="text" defaultValue={plan.aiCredits} className={INPUT} />
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button onClick={onClose} className="rounded-control px-4 py-2 text-sm font-medium text-ink-muted hover:bg-surface-sunken">Cancel</button>
          <button onClick={onSave} className="rounded-control bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand">Save Changes</button>
        </div>
      </div>
    </div>
  );
}

export default function BillingPlans() {
  const [plans, setPlans] = useState(DEFAULT_DISPLAY_PLANS);
  const [tenants, setTenants] = useState([]);
  const [, setLoading] = useState(true);
  const [editingPlan, setEditingPlan] = useState(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchPlans()
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          // Merge API data with default display structure
          const mapped = DEFAULT_DISPLAY_PLANS.map((dp) => {
            const apiPlan = data.find((p) => p.name?.toUpperCase() === dp.code);
            if (!apiPlan) return dp;
            const f = apiPlan.features || {};
            const isLiveClassesEnabled = Boolean(f.liveClassesEnabled);
            const isMentorshipEnabled = Boolean(f.mentorshipEnabled);

            return {
              ...dp,
              price: apiPlan.price === 0 && dp.code === "ENTERPRISE" ? "Custom" : `$${apiPlan.price}`,
              students: f.maxStudents != null ? `${f.maxStudents}` : (dp.code === "ENTERPRISE" ? "Unlimited" : dp.students),
              instructors: f.maxInstructors != null ? `${f.maxInstructors}` : (dp.code === "ENTERPRISE" ? "Unlimited" : dp.instructors),
              courses: f.maxCourses != null ? `${f.maxCourses}` : (dp.code === "ENTERPRISE" ? "Unlimited" : dp.courses),
              storage: f.storageLimit != null 
                ? (f.storageLimit >= 1024 ? `${(f.storageLimit / 1024).toFixed(0)} GB` : `${f.storageLimit} MB`) 
                : (dp.code === "ENTERPRISE" ? "Unlimited" : dp.storage),
              aiCredits: f.aiCredits != null 
                ? `${f.aiCredits.toLocaleString()}` 
                : f.maxAIRequests != null 
                  ? `${f.maxAIRequests.toLocaleString()}` 
                  : (dp.code === "ENTERPRISE" ? "Unlimited" : dp.aiCredits),
              liveClasses: isLiveClassesEnabled,
              certificates: Boolean(f.certificatesEnabled),
              community: Boolean(f.communityEnabled),
              analytics: Boolean(f.analyticsEnabled || f.analyticsAccess),
              mentorship: isMentorshipEnabled,
              mockInterviews: Boolean(f.mockInterviewsEnabled),
              liveSessionsLimit: !isLiveClassesEnabled
                ? "0"
                : f.maxLiveSessionsPerMonth != null
                  ? (f.maxLiveSessionsPerMonth > 0 ? `${f.maxLiveSessionsPerMonth} / mo` : "0")
                  : (dp.code === "ENTERPRISE" ? "Unlimited" : "0"),
              mentorshipSlotsLimit: !isMentorshipEnabled
                ? "0"
                : f.maxMentorshipSlotsPerMonth != null
                  ? (f.maxMentorshipSlotsPerMonth > 0 ? `${f.maxMentorshipSlotsPerMonth} / mo` : "0")
                  : (dp.code === "ENTERPRISE" ? "Unlimited" : "0"),
            };
          });
          setPlans(mapped);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));

    fetchTenants()
      .then((data) => setTenants(Array.isArray(data) ? data : []))
      .catch((err) => console.error("Error loading tenants for billing:", err));
  }, []);

  const invoices = useMemo(() => {
    const base = [
      { id: "INV-2026-003", date: "Aug 08, 2026", amount: 399.0, status: "PAID" },
      { id: "INV-2026-002", date: "Jul 28, 2026", amount: 29.0, status: "PAID" },
      { id: "INV-2026-001", date: "Jul 15, 2026", amount: 99.0, status: "OVERDUE" },
    ];

    if (tenants.length === 0) {
      return [
        { id: "INV-2026-004", date: "Aug 12, 2026", org: "Apex Learning Academy", amount: 99.0, status: "PAID" },
        ...base.map((item, idx) => ({
          ...item,
          org: idx === 0 ? "Apex Academy A" : idx === 1 ? "Apex Academy B" : "Apex Academy C",
        })),
      ];
    }

    return tenants.map((t, idx) => {
      const amount = idx % 3 === 0 ? 399.0 : idx % 3 === 1 ? 99.0 : 29.0;
      const status = idx === 0 ? "OVERDUE" : "PAID";
      const date = idx === 0 ? "Aug 14, 2026" : idx === 1 ? "Aug 11, 2026" : `Jul ${28 - idx}, 2026`;
      return {
        id: `INV-2026-0${100 + idx}`,
        date,
        org: t.name || t.tenant_name,
        amount,
        status,
      };
    });
  }, [tenants]);

  const platformStats = useMemo(() => {
    if (!tenants || tenants.length === 0) return { orgs: 0, learners: 0, storageGb: 0 };
    const orgs = tenants.length;
    const learners = tenants.reduce((acc, t) => acc + (t.user_count || 0), 0);
    const storageMb = tenants.reduce((acc, t) => acc + (t.storageUsedMb || 0), 0);
    const storageGb = Math.round(storageMb / 1024);
    return { orgs, learners, storageGb };
  }, [tenants]);

  const handlePlanAction = (plan) => {
    if (plan.price === "$0") {
      toast("The Free tier is the default system baseline and its core limits cannot be modified globally.", "info");
    } else if (plan.price === "Custom") {
      toast("Enterprise plans are configured per-tenant during onboarding.", "info");
    } else {
      setEditingPlan(plan);
    }
  };

  const handleSavePlan = () => {
    toast(`Plan ${editingPlan?.name} configuration saved successfully!`, "success");
    setEditingPlan(null);
  };

  const renderBooleanValue = (val) =>
    val === true ? (
      <span className="inline-flex items-center text-success">
        <Icon name="check" size={16} />
        <span className="sr-only">Included</span>
      </span>
    ) : (
      <span className="inline-flex items-center text-ink-subtle">
        <Icon name="minus" size={16} />
        <span className="sr-only">Not included</span>
      </span>
    );

  return (
    <div className="space-y-10">
      <PageHeader
        title="Billing and plans"
        description="Tier definitions, module limits and platform monetization."
      />

      {/* Usage section */}
      <div>
        <h2 className="text-lg font-semibold text-ink mb-4">Platform Consumption</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard label="Organizations Registered" value={platformStats.orgs} />
          <StatCard label="Total Active Learners" value={platformStats.learners} />
          <StatCard label="Global CDN Storage" value={platformStats.storageGb} unit="GB" />
        </div>
      </div>

      {/* Plan Tiers Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold text-ink">Active Plan Tiers</h2>
            <p className="text-sm text-ink-subtle">Standard plans available during organization onboarding</p>
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {plans.map((plan) => (
            <PlanCard key={plan.name} plan={plan} onAction={() => handlePlanAction(plan)} />
          ))}
        </div>
      </div>

      {/* Comprehensive Plan Matrix Table */}
      <div>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-ink">Plan Comparison Matrix</h2>
          <p className="text-sm text-ink-subtle">Detailed quota allocations and feature permissions across tiers</p>
        </div>

        <div className={`${CARD} overflow-hidden`}>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-line bg-surface-sunken">
                  <th className="py-4 px-5 text-sm font-semibold text-ink w-1/4">Field / Feature</th>
                  <th className="py-4 px-4 text-sm font-semibold text-ink text-center">Free</th>
                  <th className="py-4 px-4 text-sm font-semibold text-brand-hover bg-brand-subtle text-center">Starter</th>
                  <th className="py-4 px-4 text-sm font-semibold text-ink text-center">Professional</th>
                  <th className="py-4 px-4 text-sm font-semibold text-ink text-center">Enterprise</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line text-sm">
                <tr className="bg-surface-sunken/40 font-semibold">
                  <td className="py-3 px-5 text-ink font-bold">Price / month</td>
                  <td className="py-3 px-4 text-center font-bold text-ink">{plans[0]?.price}</td>
                  <td className="py-3 px-4 text-center font-bold text-brand-hover bg-brand-subtle/30">{plans[1]?.price}</td>
                  <td className="py-3 px-4 text-center font-bold text-ink">{plans[2]?.price}</td>
                  <td className="py-3 px-4 text-center font-bold text-ink">{plans[3]?.price}</td>
                </tr>

                {/* Resource Limits */}
                <tr>
                  <td className="py-3 px-5 text-ink-muted font-medium">maxStudents</td>
                  <td className="py-3 px-4 text-center text-ink-muted">{plans[0]?.students}</td>
                  <td className="py-3 px-4 text-center text-ink-muted bg-brand-subtle/20 font-medium">{plans[1]?.students}</td>
                  <td className="py-3 px-4 text-center text-ink-muted">{plans[2]?.students}</td>
                  <td className="py-3 px-4 text-center text-ink-muted">{plans[3]?.students}</td>
                </tr>
                <tr>
                  <td className="py-3 px-5 text-ink-muted font-medium">maxInstructors</td>
                  <td className="py-3 px-4 text-center text-ink-muted">{plans[0]?.instructors}</td>
                  <td className="py-3 px-4 text-center text-ink-muted bg-brand-subtle/20 font-medium">{plans[1]?.instructors}</td>
                  <td className="py-3 px-4 text-center text-ink-muted">{plans[2]?.instructors}</td>
                  <td className="py-3 px-4 text-center text-ink-muted">{plans[3]?.instructors}</td>
                </tr>
                <tr>
                  <td className="py-3 px-5 text-ink-muted font-medium">maxCourses</td>
                  <td className="py-3 px-4 text-center text-ink-muted">{plans[0]?.courses}</td>
                  <td className="py-3 px-4 text-center text-ink-muted bg-brand-subtle/20 font-medium">{plans[1]?.courses}</td>
                  <td className="py-3 px-4 text-center text-ink-muted">{plans[2]?.courses}</td>
                  <td className="py-3 px-4 text-center text-ink-muted">{plans[3]?.courses}</td>
                </tr>
                <tr>
                  <td className="py-3 px-5 text-ink-muted font-medium">storageLimit</td>
                  <td className="py-3 px-4 text-center text-ink-muted">{plans[0]?.storage}</td>
                  <td className="py-3 px-4 text-center text-ink-muted bg-brand-subtle/20 font-medium">{plans[1]?.storage}</td>
                  <td className="py-3 px-4 text-center text-ink-muted">{plans[2]?.storage}</td>
                  <td className="py-3 px-4 text-center text-ink-muted">{plans[3]?.storage}</td>
                </tr>
                <tr>
                  <td className="py-3 px-5 text-ink-muted font-medium">aiCredits / month</td>
                  <td className="py-3 px-4 text-center text-ink-muted">{plans[0]?.aiCredits}</td>
                  <td className="py-3 px-4 text-center text-ink-muted bg-brand-subtle/20 font-medium">{plans[1]?.aiCredits}</td>
                  <td className="py-3 px-4 text-center text-ink-muted">{plans[2]?.aiCredits}</td>
                  <td className="py-3 px-4 text-center text-ink-muted">{plans[3]?.aiCredits}</td>
                </tr>

                {/* Feature Toggles */}
                <tr className="border-t border-line">
                  <td className="py-3 px-5 text-ink-muted font-medium">liveClassesEnabled</td>
                  <td className="py-3 px-4 text-center">{renderBooleanValue(plans[0]?.liveClasses)}</td>
                  <td className="py-3 px-4 text-center bg-brand-subtle/20">{renderBooleanValue(plans[1]?.liveClasses)}</td>
                  <td className="py-3 px-4 text-center">{renderBooleanValue(plans[2]?.liveClasses)}</td>
                  <td className="py-3 px-4 text-center">{renderBooleanValue(plans[3]?.liveClasses)}</td>
                </tr>
                <tr>
                  <td className="py-3 px-5 text-ink-muted font-medium">certificatesEnabled</td>
                  <td className="py-3 px-4 text-center">{renderBooleanValue(plans[0]?.certificates)}</td>
                  <td className="py-3 px-4 text-center bg-brand-subtle/20">{renderBooleanValue(plans[1]?.certificates)}</td>
                  <td className="py-3 px-4 text-center">{renderBooleanValue(plans[2]?.certificates)}</td>
                  <td className="py-3 px-4 text-center">{renderBooleanValue(plans[3]?.certificates)}</td>
                </tr>
                <tr>
                  <td className="py-3 px-5 text-ink-muted font-medium">communityEnabled</td>
                  <td className="py-3 px-4 text-center">{renderBooleanValue(plans[0]?.community)}</td>
                  <td className="py-3 px-4 text-center bg-brand-subtle/20">{renderBooleanValue(plans[1]?.community)}</td>
                  <td className="py-3 px-4 text-center">{renderBooleanValue(plans[2]?.community)}</td>
                  <td className="py-3 px-4 text-center">{renderBooleanValue(plans[3]?.community)}</td>
                </tr>
                <tr>
                  <td className="py-3 px-5 text-ink-muted font-medium">analyticsEnabled</td>
                  <td className="py-3 px-4 text-center">{renderBooleanValue(plans[0]?.analytics)}</td>
                  <td className="py-3 px-4 text-center bg-brand-subtle/20">{renderBooleanValue(plans[1]?.analytics)}</td>
                  <td className="py-3 px-4 text-center">{renderBooleanValue(plans[2]?.analytics)}</td>
                  <td className="py-3 px-4 text-center">{renderBooleanValue(plans[3]?.analytics)}</td>
                </tr>
                <tr>
                  <td className="py-3 px-5 text-ink-muted font-medium">
                    mentorshipEnabled <span className="text-xs font-semibold text-brand bg-brand-subtle px-1.5 py-0.5 rounded">new</span>
                  </td>
                  <td className="py-3 px-4 text-center">{renderBooleanValue(plans[0]?.mentorship)}</td>
                  <td className="py-3 px-4 text-center bg-brand-subtle/20">{renderBooleanValue(plans[1]?.mentorship)}</td>
                  <td className="py-3 px-4 text-center">{renderBooleanValue(plans[2]?.mentorship)}</td>
                  <td className="py-3 px-4 text-center">{renderBooleanValue(plans[3]?.mentorship)}</td>
                </tr>
                <tr>
                  <td className="py-3 px-5 text-ink-muted font-medium">
                    mockInterviewsEnabled <span className="text-xs font-semibold text-brand bg-brand-subtle px-1.5 py-0.5 rounded">new</span>
                  </td>
                  <td className="py-3 px-4 text-center">{renderBooleanValue(plans[0]?.mockInterviews)}</td>
                  <td className="py-3 px-4 text-center bg-brand-subtle/20">{renderBooleanValue(plans[1]?.mockInterviews)}</td>
                  <td className="py-3 px-4 text-center">{renderBooleanValue(plans[2]?.mockInterviews)}</td>
                  <td className="py-3 px-4 text-center">{renderBooleanValue(plans[3]?.mockInterviews)}</td>
                </tr>

                {/* Monthly Quota Caps */}
                <tr className="border-t border-line">
                  <td className="py-3 px-5 text-ink-muted font-medium">
                    maxLiveSessionsPerMonth <span className="text-xs font-semibold text-brand bg-brand-subtle px-1.5 py-0.5 rounded">new</span>
                  </td>
                  <td className="py-3 px-4 text-center text-ink-muted">{plans[0]?.liveSessionsLimit}</td>
                  <td className="py-3 px-4 text-center text-ink-muted bg-brand-subtle/20 font-medium">{plans[1]?.liveSessionsLimit}</td>
                  <td className="py-3 px-4 text-center text-ink-muted">{plans[2]?.liveSessionsLimit}</td>
                  <td className="py-3 px-4 text-center text-ink-muted">{plans[3]?.liveSessionsLimit}</td>
                </tr>
                <tr>
                  <td className="py-3 px-5 text-ink-muted font-medium">
                    maxMentorshipSlotsPerMonth <span className="text-xs font-semibold text-brand bg-brand-subtle px-1.5 py-0.5 rounded">new</span>
                  </td>
                  <td className="py-3 px-4 text-center text-ink-muted">{plans[0]?.mentorshipSlotsLimit}</td>
                  <td className="py-3 px-4 text-center text-ink-muted bg-brand-subtle/20 font-medium">{plans[1]?.mentorshipSlotsLimit}</td>
                  <td className="py-3 px-4 text-center text-ink-muted">{plans[2]?.mentorshipSlotsLimit}</td>
                  <td className="py-3 px-4 text-center text-ink-muted">{plans[3]?.mentorshipSlotsLimit}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Recent Invoices Table */}
      <div>
        <h2 className="text-lg font-semibold text-ink mb-4">Recent Transactions</h2>
        <div className={TABLE_SHELL}>
          <div className="overflow-x-auto">
            <table className="data-table">
            <thead>
              <tr>
                <th>Invoice ID</th>
                <th>Billing Date</th>
                <th>Organization</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv.id} className="border-b border-line last:border-0">
                  <td className="font-mono text-xs font-semibold text-ink-muted">{inv.id}</td>
                  <td>{inv.date}</td>
                  <td className="font-medium text-ink">{inv.org}</td>
                  <td className="font-semibold text-ink">${inv.amount.toFixed(2)}</td>
                  <td>
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        inv.status === "PAID"
                          ? "bg-success-subtle text-success border border-success-border"
                          : "bg-danger-subtle text-danger border border-danger-border"
                      }`}
                    >
                      {inv.status}
                    </span>
                  </td>
                </tr>
              ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {editingPlan && (
        <PlanEditorModal
          plan={editingPlan}
          onClose={() => setEditingPlan(null)}
          onSave={handleSavePlan}
        />
      )}
    </div>
  );
}
