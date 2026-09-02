import { getRootDomain } from "../../../utils/tenant.js";
import { COUNTRIES } from "../constants.js";
import { getPlanId, getPlanLabel } from "../utils.js";
import Icon from "../../ui/Icon.jsx";
import { Card } from "../../ui/primitives.jsx";
import { getRoleLabel } from "../../../utils/roles.js";

function ReviewRow({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-line py-3 last:border-0">
      <dt className="shrink-0 text-sm text-ink-muted">{label}</dt>
      <dd className="break-token min-w-0 text-right text-sm font-medium text-ink">
        {value || "—"}
      </dd>
    </div>
  );
}

export default function Step6Review({ form, setForm, orgTypes = [], plans = [] }) {
  const root = getRootDomain() || "skillara.com";

  const orgTypeName =
    orgTypes.find((t) => String(t.id || t._id) === String(form.orgTypeId))?.name || "";

  const selectedPlan = plans.find((p) => getPlanId(p) === String(form.planId));
  const planName = selectedPlan ? getPlanLabel(selectedPlan.name) : "";

  const country = COUNTRIES.find((c) => c.code === form.country)?.name || form.country;
  const active = form.status !== false;

  return (
    <div className="animate-fade-rise space-y-6">
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="p-5">
          <h3 className="mb-1 font-semibold text-ink">Organization</h3>
          <dl>
            <ReviewRow label="Name" value={form.tenant_name} />
            <ReviewRow label="Type" value={orgTypeName} />
            <ReviewRow label="Email" value={form.email} />
            <ReviewRow label="Phone" value={form.phone} />
            <ReviewRow label="Country" value={country} />
            <ReviewRow label="Timezone" value={form.timezone} />
            <ReviewRow label="Currency" value={form.currency} />
          </dl>
        </Card>

        <Card className="p-5">
          <h3 className="mb-1 font-semibold text-ink">Workspace and owner</h3>
          <dl>
            <ReviewRow label="Subdomain" value={`${form.sub_domain}.${root}`} />
            <ReviewRow label="Plan" value={planName} />
            <ReviewRow label="Status" value={active ? "Active" : "Inactive"} />
            <ReviewRow label="Owner" value={`${form.owner_first} ${form.owner_last}`.trim()} />
            <ReviewRow label="Owner email" value={form.owner_email} />
            <ReviewRow label="Owner role" value={getRoleLabel(form.owner_role)} />
            <ReviewRow label="Welcome message" value={form.welcomeMessage || "Default"} />
            <ReviewRow
              label="Branding colors"
              value={
                <span className="inline-flex items-center gap-2">
                  <span
                    className="h-4 w-4 rounded-full ring-1 ring-line-strong"
                    style={{ background: form.primaryColor }}
                  />
                  <span className="font-mono text-xs">{form.primaryColor}</span>
                  <span
                    className="h-4 w-4 rounded-full ring-1 ring-line-strong"
                    style={{ background: form.secondaryColor }}
                  />
                  <span className="font-mono text-xs">{form.secondaryColor}</span>
                </span>
              }
            />
          </dl>
        </Card>
      </div>

      <div className="rounded-surface border border-line bg-surface-sunken p-4">
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm font-medium text-ink">Launch as an active organization</p>
            <p className="mt-0.5 text-xs text-ink-subtle">
              Inactive organizations can be activated later from the Organizations list.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={active}
            aria-label="Launch as an active organization"
            onClick={() => setForm({ ...form, status: form.status === false })}
            className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors duration-200 ease-standard ${
              active ? "bg-success" : "bg-line-strong"
            }`}
          >
            <span
              className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 ease-standard ${
                active ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
        </div>
      </div>

      <div className="flex items-start gap-2.5 rounded-surface border border-brand-border bg-brand-subtle p-4 text-sm text-ink-muted">
        <Icon name="info" size={16} className="mt-0.5 shrink-0 text-brand" />
        <p>
          Creating this organization provisions an owner account and makes the workspace available
          at{" "}
          <strong className="break-token font-semibold text-ink">
            {form.sub_domain}.{root}
          </strong>
          . A welcome email with a temporary password goes to{" "}
          <strong className="break-token font-semibold text-ink">
            {form.owner_email || form.email}
          </strong>
          .
        </p>
      </div>
    </div>
  );
}
