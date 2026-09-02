import { getRoleLabel, ROLE_DESCRIPTIONS } from "../../../utils/roles.js";
import { LIMITS } from "../validation.js";
import { Input } from "../../ui/primitives.jsx";

export default function Step5Owner({ form, setForm, errors, onFieldBlur, onFieldChange }) {
  const set = (key) => (e) => {
    const value = e.target.value;
    if (onFieldChange) onFieldChange(key, value);
    else setForm({ ...form, [key]: value });
  };
  const blur = (key) => () => onFieldBlur?.(key, form[key]);

  return (
    <div className="animate-fade-rise space-y-5">
      <div className="rounded-surface border border-brand-border bg-brand-subtle/60 p-4 text-sm text-brand-active">
        <p className="font-medium">Account setup via email</p>
        <p className="mt-1 text-brand-active">
          We&apos;ll email the owner a temporary password and sign-in link. On first sign-in they must
          choose a new password before accessing the admin dashboard. Requires SMTP settings on the
          API server (<code className="rounded bg-surface/70 px-1">SMTP_HOST</code>,{" "}
          <code className="rounded bg-surface/70 px-1">SMTP_USER</code>,{" "}
          <code className="rounded bg-surface/70 px-1">SMTP_PASS</code>).
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Input
          label="First name"
          required
          value={form.owner_first}
          onChange={set("owner_first")}
          onBlur={blur("owner_first")}
          maxLength={LIMITS.owner_first.max}
          placeholder="Jane"
          error={errors.owner_first}
          hint={`${LIMITS.owner_first.min}–${LIMITS.owner_first.max} characters`}
        />
        <Input
          label="Last name"
          required
          value={form.owner_last}
          onChange={set("owner_last")}
          onBlur={blur("owner_last")}
          maxLength={LIMITS.owner_last.max}
          placeholder="S"
          error={errors.owner_last}
          hint={`At least ${LIMITS.owner_last.min} character · max ${LIMITS.owner_last.max}`}
        />
        <Input
          className="sm:col-span-2"
          label="Email"
          required
          type="email"
          value={form.owner_email}
          onChange={set("owner_email")}
          onBlur={blur("owner_email")}
          maxLength={LIMITS.email.max}
          placeholder={form.email || "owner@abcacademy.com"}
          error={errors.owner_email}
          hint={
            form.email
              ? `Defaults to contact email (${form.email}). Change only if the owner uses a different address.`
              : "Welcome email with a temporary password will be sent here."
          }
        />
        {form.email &&
          form.owner_email &&
          form.owner_email.trim().toLowerCase() !== form.email.trim().toLowerCase() && (
            <div className="sm:col-span-2">
              <button
                type="button"
                onClick={() => {
                  if (onFieldChange) onFieldChange("owner_email", form.email);
                  else setForm({ ...form, owner_email: form.email });
                }}
                className="text-sm font-medium text-brand hover:text-brand-hover"
              >
                Use contact email ({form.email})
              </button>
            </div>
          )}
        <Input
          className="sm:col-span-2"
          label="Phone"
          type="tel"
          value={form.owner_phone}
          onChange={set("owner_phone")}
          onBlur={blur("owner_phone")}
          placeholder="Optional"
          error={errors.owner_phone}
          hint="Optional · 7–15 digits if provided"
        />

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-sm font-medium text-ink-muted">Assigned role</label>
          <div className="rounded-surface border border-brand-border bg-brand-subtle px-4 py-3">
            <p className="text-sm font-semibold text-brand-active">{getRoleLabel(form.owner_role)}</p>
            <p className="mt-0.5 text-xs text-brand-hover/80">{ROLE_DESCRIPTIONS.TENANT_ADMIN}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
