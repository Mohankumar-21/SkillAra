import { useEffect, useState } from "react";
import { fetchOrganizationTypes, fetchPlans } from "../../../api/admin.js";
import { getRootDomain } from "../../../utils/tenant.js";
import { COUNTRIES } from "../constants.js";
import { getPlanId, getPlanLabel, normalizePlans } from "../utils.js";
import { Card } from "../../ui/primitives.jsx";
import { getRoleLabel } from "../../../utils/roles.js";

function ReviewRow({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-slate-100 py-3 last:border-0">
      <span className="text-sm text-slate-500">{label}</span>
      <span className="text-right text-sm font-medium text-slate-900">{value || "—"}</span>
    </div>
  );
}

export default function Step6Review({ form, setForm }) {
  const root = getRootDomain() || "skillara.com";
  const [planName, setPlanName] = useState("");
  const [orgTypeName, setOrgTypeName] = useState("");

  useEffect(() => {
    if (!form.planId) return;
    fetchPlans().then((data) => {
      const plan = normalizePlans(data).find((p) => getPlanId(p) === String(form.planId));
      if (plan) setPlanName(getPlanLabel(plan.name));
    });
  }, [form.planId]);

  useEffect(() => {
    if (!form.orgTypeId) return;
    fetchOrganizationTypes().then((list) => {
      const match = list.find((t) => String(t.id || t._id) === String(form.orgTypeId));
      if (match) setOrgTypeName(match.name);
    });
  }, [form.orgTypeId]);

  const country = COUNTRIES.find((c) => c.code === form.country)?.name || form.country;

  return (
    <div className="wizard-step-in space-y-6">
      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <h3 className="mb-1 font-semibold text-slate-900">Organization</h3>
          <ReviewRow label="Name" value={form.tenant_name} />
          <ReviewRow label="Type" value={orgTypeName} />
          <ReviewRow label="Industry" value={form.industry} />
          <ReviewRow label="Email" value={form.email} />
          <ReviewRow label="Phone" value={form.phone} />
          <ReviewRow label="Country" value={country} />
          <ReviewRow label="Timezone" value={form.timezone} />
          <ReviewRow label="Currency" value={form.currency} />
        </Card>

        <Card>
          <h3 className="mb-1 font-semibold text-slate-900">Workspace & owner</h3>
          <ReviewRow label="Subdomain" value={`${form.sub_domain}.${root}`} />
          <ReviewRow label="Plan" value={planName} />
          <ReviewRow label="Status" value={form.status !== false ? "Active" : "Inactive"} />
          <ReviewRow
            label="Owner"
            value={`${form.owner_first} ${form.owner_last}`.trim()}
          />
          <ReviewRow label="Owner email" value={form.owner_email} />
          <ReviewRow label="Owner role" value={getRoleLabel(form.owner_role)} />
          <ReviewRow label="Welcome message" value={form.welcomeMessage || "Default"} />
          <ReviewRow
            label="Branding colors"
            value={
              <span className="inline-flex items-center gap-2">
                <span className="h-4 w-4 rounded-full ring-1 ring-slate-200" style={{ background: form.primaryColor }} />
                <span className="h-4 w-4 rounded-full ring-1 ring-slate-200" style={{ background: form.secondaryColor }} />
              </span>
            }
          />
        </Card>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
        <label className="flex cursor-pointer items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-slate-900">Launch as active organization</p>
            <p className="text-xs text-slate-500">Inactive orgs can be activated later from the dashboard.</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={form.status !== false}
            onClick={() => setForm({ ...form, status: form.status === false })}
            className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
              form.status !== false ? "bg-emerald-500" : "bg-slate-300"
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                form.status !== false ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
        </label>
      </div>

      <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-4 text-sm text-indigo-900">
        By creating this organization, a tenant admin account will be provisioned and the workspace
        will be available at <strong>{form.sub_domain}.{root}</strong>. A welcome email with a
        temporary password will be sent to <strong>{form.owner_email || form.email}</strong>.
      </div>
    </div>
  );
}
