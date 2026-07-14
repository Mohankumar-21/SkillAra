import { useEffect, useState } from "react";
import { fetchPlans, fetchTenant, updateTenant } from "../api/admin.js";
import { getErrorMessage } from "../api/client.js";
import FileUpload from "./ui/FileUpload.jsx";
import ColorPicker from "./ui/ColorPicker.jsx";
import { useToast } from "./ui/Toast.jsx";
import { Button, Input, Select } from "./ui/primitives.jsx";
import PanelCloseButton from "./ui/PanelCloseButton.jsx";
import { getRootDomain } from "../utils/tenant.js";
import { buildLogoPayload, clearLogoPayload, getTenantLogoUrl } from "../utils/tenantLogo.js";
import { getPlanId } from "./create-tenant/utils.js";

export default function EditTenantPanel({ tenantId, onClose, onSaved }) {
  const { toast } = useToast();
  const root = getRootDomain() || "skillara.com";
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [plans, setPlans] = useState([]);
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);
  const [removeLogo, setRemoveLogo] = useState(false);
  const [form, setForm] = useState({
    tenant_name: "",
    email: "",
    planId: "",
    status: true,
    subscriptionStatus: "ACTIVE",
    sub_domain: "",
    welcomeMessage: "",
    primaryColor: "#4F46E5",
    secondaryColor: "#7C3AED",
  });

  useEffect(() => {
    Promise.all([fetchTenant(tenantId), fetchPlans()])
      .then(([tenant, planList]) => {
        setForm({
          tenant_name: tenant.tenant_name || "",
          email: tenant.email || "",
          planId: tenant.planId || "",
          status: tenant.status !== false,
          subscriptionStatus: tenant.subscriptionStatus || "ACTIVE",
          sub_domain: tenant.sub_domain || "",
          welcomeMessage: tenant.branding?.welcome_message || "",
          primaryColor: tenant.branding?.primary_color || "#4F46E5",
          secondaryColor: tenant.branding?.secondary_color || "#7C3AED",
        });
        setLogoPreview(getTenantLogoUrl(tenant.logo));
        setPlans(Array.isArray(planList) ? planList : []);
      })
      .catch((err) => toast(getErrorMessage(err), "error"))
      .finally(() => setLoading(false));
  }, [tenantId, toast]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        tenant_name: form.tenant_name.trim(),
        email: form.email.trim(),
        planId: form.planId,
        status: form.status,
        subscriptionStatus: form.subscriptionStatus,
      };

      if (removeLogo) payload.logo = clearLogoPayload();
      else if (logoFile) payload.logo = buildLogoPayload(logoFile);

      payload.branding = {
        welcome_message: form.welcomeMessage.trim().slice(0, 250),
        primary_color: form.primaryColor,
        secondary_color: form.secondaryColor,
      };

      await updateTenant(tenantId, payload);
      toast("Organization updated", "success");
      onSaved?.();
    } catch (err) {
      toast(getErrorMessage(err), "error");
    } finally {
      setSaving(false);
    }
  };

  const set = (key) => (e) =>
    setForm({ ...form, [key]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  const handleLogoChange = (file) => {
    setLogoFile(file);
    setRemoveLogo(false);
    setLogoPreview(file?.preview || null);
  };

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col bg-white">
      <header className="shrink-0 border-b border-slate-200 px-6 py-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">Edit</p>
            <h2 className="mt-1 text-xl font-bold text-slate-900">Organization settings</h2>
            <p className="mt-1 font-mono text-sm text-slate-500">
              {form.sub_domain}.{root}
            </p>
          </div>
          <PanelCloseButton onClick={onClose} label="Close organization settings" />
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-6 py-6">
        {loading ? (
          <p className="text-slate-500">Loading...</p>
        ) : (
          <form id="edit-tenant-form" onSubmit={handleSubmit} className="mx-auto max-w-3xl space-y-5">
            <FileUpload
              label="Organization logo"
              hint="Shown on tenant admin login and student app"
              value={logoFile || (logoPreview ? { preview: logoPreview, name: "Current logo" } : null)}
              onChange={handleLogoChange}
            />
            {logoPreview && !removeLogo && (
              <button
                type="button"
                onClick={() => {
                  setRemoveLogo(true);
                  setLogoFile(null);
                  setLogoPreview(null);
                }}
                className="text-xs text-red-600 hover:underline"
              >
                Remove logo
              </button>
            )}

            <ColorPicker
              label="Primary color"
              value={form.primaryColor}
              onChange={(primaryColor) => setForm({ ...form, primaryColor })}
            />
            <ColorPicker
              label="Secondary color"
              value={form.secondaryColor}
              onChange={(secondaryColor) => setForm({ ...form, secondaryColor })}
            />
            <Input
              label="Welcome message"
              hint="Shown on tenant login page (max 250 characters)"
              value={form.welcomeMessage}
              onChange={(e) => setForm({ ...form, welcomeMessage: e.target.value.slice(0, 250) })}
            />

            <Input
              label="Organization name"
              required
              value={form.tenant_name}
              onChange={set("tenant_name")}
            />
            <Input
              label="Contact email"
              required
              type="email"
              value={form.email}
              onChange={set("email")}
            />
            <Select
              label="Plan"
              required
              value={form.planId}
              onChange={set("planId")}
              options={[
                { value: "", label: "Select plan" },
                ...plans.map((p) => ({
                  value: getPlanId(p),
                  label: `${p.name} — $${p.price}/${p.billingCycle}`,
                })),
              ]}
            />
            <Select
              label="Subscription status"
              value={form.subscriptionStatus}
              onChange={set("subscriptionStatus")}
              options={[
                { value: "ACTIVE", label: "Active" },
                { value: "TRIAL", label: "Trial" },
                { value: "EXPIRED", label: "Expired" },
              ]}
            />

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <label className="flex cursor-pointer items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-slate-900">Organization status</p>
                  <p className="text-xs text-slate-500">
                    Inactive organizations cannot log in or be resolved.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={form.status}
                  onClick={() => setForm({ ...form, status: !form.status })}
                  className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
                    form.status ? "bg-emerald-500" : "bg-slate-300"
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                      form.status ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </label>
              <p className="mt-2 text-xs font-medium text-slate-600">
                {form.status ? "Active — workspace is accessible" : "Inactive — workspace is disabled"}
              </p>
            </div>
          </form>
        )}
      </div>

      <footer className="shrink-0 border-t border-slate-200 bg-slate-50 px-6 py-4">
        <div className="flex justify-end gap-3">
          <Button variant="secondary" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="edit-tenant-form" loading={saving} disabled={loading}>
            Save changes
          </Button>
        </div>
      </footer>
    </div>
  );
}
