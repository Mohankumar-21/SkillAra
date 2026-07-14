import { useEffect, useState } from "react";
import { fetchOrganizationTypes } from "../../../api/admin.js";
import { COUNTRIES, CURRENCIES, TIMEZONES } from "../constants.js";
import { Input, Select, Skeleton } from "../../ui/primitives.jsx";

export default function Step1OrganizationInfo({ form, setForm, errors }) {
  const [orgTypes, setOrgTypes] = useState([]);
  const [loadingTypes, setLoadingTypes] = useState(true);

  useEffect(() => {
    fetchOrganizationTypes()
      .then((list) => {
        setOrgTypes(list);
        setForm((f) => {
          if (String(f.orgTypeId || "").trim()) return f;
          const first = list.find((t) => t.status === "active") || list[0];
          return first ? { ...f, orgTypeId: first.id || first._id } : f;
        });
      })
      .finally(() => setLoadingTypes(false));
  }, [setForm]);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleCountry = (e) => {
    const code = e.target.value;
    const country = COUNTRIES.find((c) => c.code === code);
    setForm({
      ...form,
      country: code,
      currency: country?.currency || form.currency,
      timezone: country?.timezone || form.timezone,
    });
  };

  const orgTypeOptions = [
    { value: "", label: loadingTypes ? "Loading..." : "Select type" },
    ...orgTypes
      .filter((t) => t.status === "active")
      .map((t) => ({ value: t.id || String(t._id), label: t.name })),
  ];

  return (
    <div className="wizard-step-in space-y-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <Input
          className="sm:col-span-2"
          label="Organization name"
          required
          value={form.tenant_name}
          onChange={set("tenant_name")}
          placeholder="ABC Academy"
          error={errors.tenant_name}
          hint="This appears on certificates, emails, and your public workspace."
        />

        {loadingTypes ? (
          <div className="sm:col-span-2">
            <Skeleton className="h-11 w-full" />
          </div>
        ) : (
          <Select
            label="Organization type"
            required
            value={form.orgTypeId}
            onChange={set("orgTypeId")}
            error={errors.orgTypeId}
            options={orgTypeOptions}
          />
        )}

        <Input
          label="Industry"
          value={form.industry}
          onChange={set("industry")}
          placeholder="e.g. Technology, Healthcare"
          hint="Optional — helps personalize your experience."
        />

        <Input
          className="sm:col-span-2"
          label="Website"
          value={form.website}
          onChange={set("website")}
          placeholder="https://abcacademy.com"
          error={errors.website}
        />

        <Input
          label="Contact email"
          required
          type="email"
          value={form.email}
          onChange={set("email")}
          placeholder="contact@abcacademy.com"
          error={errors.email}
          hint="Primary email for billing and platform notifications."
        />

        <Input
          label="Contact phone"
          required
          type="tel"
          value={form.phone}
          onChange={set("phone")}
          placeholder="+1 (555) 000-0000"
          error={errors.phone}
        />

        <Select
          label="Country"
          required
          value={form.country}
          onChange={handleCountry}
          error={errors.country}
          options={[
            { value: "", label: "Select country" },
            ...COUNTRIES.map((c) => ({ value: c.code, label: c.name })),
          ]}
        />

        <Select
          label="Timezone"
          required
          value={form.timezone}
          onChange={set("timezone")}
          error={errors.timezone}
          options={[{ value: "", label: "Select timezone" }, ...TIMEZONES.map((t) => ({ value: t, label: t }))]}
        />

        <Select
          className="sm:col-span-2"
          label="Currency"
          required
          value={form.currency}
          onChange={set("currency")}
          error={errors.currency}
          hint="Used for pricing, invoices, and payouts."
          options={[{ value: "", label: "Select currency" }, ...CURRENCIES.map((c) => ({ value: c, label: c }))]}
        />
      </div>
    </div>
  );
}
