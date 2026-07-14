import { getRoleLabel, ROLE_DESCRIPTIONS } from "../../../utils/roles.js";
import { Input } from "../../ui/primitives.jsx";

export default function Step5Owner({ form, setForm, errors }) {
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  return (
    <div className="wizard-step-in space-y-5">
      <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-4 text-sm text-indigo-900">
        <p className="font-medium">Account setup via email</p>
        <p className="mt-1 text-indigo-800/90">
          We&apos;ll email the owner a temporary password. On first sign-in they must choose a new
          password before accessing the admin dashboard.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Input
          label="First name"
          required
          value={form.owner_first}
          onChange={set("owner_first")}
          placeholder="Jane"
          error={errors.owner_first}
        />
        <Input
          label="Last name"
          required
          value={form.owner_last}
          onChange={set("owner_last")}
          placeholder="Admin"
          error={errors.owner_last}
        />
        <Input
          className="sm:col-span-2"
          label="Email"
          required
          type="email"
          value={form.owner_email}
          onChange={set("owner_email")}
          placeholder={form.email || "owner@abcacademy.com"}
          error={errors.owner_email}
          hint="Welcome email with a temporary password will be sent here."
        />
        <Input
          className="sm:col-span-2"
          label="Phone"
          type="tel"
          value={form.owner_phone}
          onChange={set("owner_phone")}
          placeholder="Optional"
        />

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-sm font-medium text-slate-700">Assigned role</label>
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 px-4 py-3">
            <p className="text-sm font-semibold text-indigo-900">{getRoleLabel(form.owner_role)}</p>
            <p className="mt-0.5 text-xs text-indigo-700/80">{ROLE_DESCRIPTIONS.TENANT_ADMIN}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
