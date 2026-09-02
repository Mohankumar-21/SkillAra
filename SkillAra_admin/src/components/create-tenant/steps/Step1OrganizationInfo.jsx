import { COUNTRIES, CURRENCIES, TIMEZONES } from "../constants.js";
import { LIMITS } from "../validation.js";
import { Input, Select, Skeleton } from "../../ui/primitives.jsx";

export default function Step1OrganizationInfo({
  form,
  setForm,
  errors,
  onFieldBlur,
  onFieldChange,
  orgTypes = [],
  orgTypesLoading = false,
}) {
  const set = (key) => (e) => {
    const value = e.target.value;
    if (onFieldChange) onFieldChange(key, value);
    else setForm({ ...form, [key]: value });
  };

  const blur = (key) => () => onFieldBlur?.(key, form[key]);

  const handleCountry = (e) => {
    const code = e.target.value;
    const country = COUNTRIES.find((c) => c.code === code);
    const next = {
      country: code,
      currency: country?.currency || form.currency,
      timezone: country?.timezone || form.timezone,
    };
    if (onFieldChange) {
      setForm((f) => ({ ...f, ...next }));
      onFieldChange("country", code);
    } else {
      setForm({ ...form, ...next });
    }
  };

  const orgTypeOptions = [
    { value: "", label: orgTypesLoading ? "Loading..." : "Select type" },
    ...orgTypes
      .filter((t) => t.status === "active")
      .map((t) => ({ value: t.id || String(t._id), label: t.name })),
  ];

  return (
    <div className="animate-fade-rise space-y-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <Input
          className="sm:col-span-2"
          label="Organization name"
          required
          value={form.tenant_name}
          onChange={set("tenant_name")}
          onBlur={blur("tenant_name")}
          maxLength={LIMITS.tenant_name.max}
          placeholder="ABC Academy"
          error={errors.tenant_name}
          hint={`Required · ${LIMITS.tenant_name.min}–${LIMITS.tenant_name.max} characters. Appears on certificates and emails.`}
        />

        {orgTypesLoading ? (
          <div className="sm:col-span-2">
            <Skeleton className="h-11 w-full" />
          </div>
        ) : (
          <Select
            className="sm:col-span-2"
            label="Organization type"
            required
            value={form.orgTypeId}
            onChange={set("orgTypeId")}
            onBlur={blur("orgTypeId")}
            error={errors.orgTypeId}
            options={orgTypeOptions}
          />
        )}

        <Input
          label="Contact email"
          required
          type="email"
          value={form.email}
          onChange={set("email")}
          onBlur={blur("email")}
          maxLength={LIMITS.email.max}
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
          onBlur={blur("phone")}
          placeholder="+1 (555) 000-0000"
          error={errors.phone}
          hint="7–15 digits"
        />

        <Select
          label="Country"
          required
          value={form.country}
          onChange={handleCountry}
          onBlur={blur("country")}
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
          onBlur={blur("timezone")}
          error={errors.timezone}
          options={[{ value: "", label: "Select timezone" }, ...TIMEZONES.map((t) => ({ value: t, label: t }))]}
        />

        <Select
          className="sm:col-span-2"
          label="Currency"
          required
          value={form.currency}
          onChange={set("currency")}
          onBlur={blur("currency")}
          error={errors.currency}
          hint="Used for pricing, invoices, and payouts."
          options={[{ value: "", label: "Select currency" }, ...CURRENCIES.map((c) => ({ value: c, label: c }))]}
        />
      </div>
    </div>
  );
}
