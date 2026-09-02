import { useEffect, useId, useState } from "react";
import { checkSubdomainAvailability } from "../../../api/admin.js";
import { getErrorMessage } from "../../../api/client.js";
import { getRootDomain } from "../../../utils/tenant.js";
import Icon from "../../ui/Icon.jsx";
import { Badge, Skeleton } from "../../ui/primitives.jsx";
import { getSubdomainSuggestions, LIMITS, slugifyOrgName, validateSubdomain } from "../validation.js";

export default function Step2Subdomain({ form, setForm, errors, onAvailabilityChange }) {
  const root = getRootDomain() || "skillara.com";
  const inputId = useId();

  const [checking, setChecking] = useState(false);
  const [available, setAvailable] = useState(null);
  const [checkError, setCheckError] = useState("");
  const [suggestions, setSuggestions] = useState([]);

  const sub = form.sub_domain.trim().toLowerCase();
  const slugPreview = slugifyOrgName(form.tenant_name);
  const formatErrors = validateSubdomain(sub);

  useEffect(() => {
    if (!sub || formatErrors.length > 0) {
      setAvailable(null);
      setCheckError("");
      setSuggestions([]);
      onAvailabilityChange?.(false);
      return;
    }

    const timer = setTimeout(async () => {
      setChecking(true);
      setCheckError("");
      try {
        const result = await checkSubdomainAvailability(sub);
        const isAvailable = result.available;
        setAvailable(isAvailable);
        onAvailabilityChange?.(isAvailable);
        if (!isAvailable) setSuggestions(getSubdomainSuggestions(sub));
        else setSuggestions([]);
      } catch (err) {
        setAvailable(null);
        setCheckError(getErrorMessage(err));
        onAvailabilityChange?.(false);
      } finally {
        setChecking(false);
      }
    }, 450);

    return () => clearTimeout(timer);
  }, [sub, formatErrors.length, onAvailabilityChange]);

  const applySuggestion = (s) => setForm({ ...form, sub_domain: s });

  const message = errors.sub_domain || formatErrors[0] || checkError;
  const borderClass =
    message || available === false
      ? "border-danger"
      : available === true
        ? "border-success"
        : "border-line-strong focus-within:border-brand";

  return (
    <div className="animate-fade-rise space-y-6">
      {form.tenant_name && slugPreview && (
        <div className="rounded-surface border border-brand-border bg-brand-subtle p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-hover">
            Suggested from the organization name
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-ink-muted">
            <span className="font-medium text-ink">{form.tenant_name}</span>
            <Icon name="chevronRight" size={14} className="text-ink-subtle" />
            <button
              type="button"
              onClick={() => setForm({ ...form, sub_domain: slugPreview })}
              className="inline-flex min-h-8 items-center rounded-control border border-brand-border bg-surface px-3 font-mono text-sm text-brand-hover transition-colors duration-200 ease-standard hover:bg-brand-muted"
            >
              Use {slugPreview}
            </button>
          </div>
        </div>
      )}

      <div>
        <label htmlFor={inputId} className="mb-2 block text-[0.8125rem] font-medium text-ink-muted">
          Workspace subdomain
          <span className="text-danger" aria-hidden="true">
            {" "}
            *
          </span>
          <span className="sr-only"> (required)</span>
        </label>

        <div
          className={`flex overflow-hidden rounded-surface border bg-surface transition-[border-color,box-shadow] duration-200 ease-standard focus-within:ring-[3px] focus-within:ring-brand-muted ${borderClass}`}
        >
          <input
            id={inputId}
            value={form.sub_domain}
            onChange={(e) =>
              setForm({
                ...form,
                sub_domain: e.target.value
                  .toLowerCase()
                  .replace(/[^a-z0-9-]/g, "")
                  .slice(0, LIMITS.subdomain.max),
              })
            }
            maxLength={LIMITS.subdomain.max}
            placeholder="abc-academy"
            autoComplete="off"
            spellCheck="false"
            aria-invalid={Boolean(message) || undefined}
            aria-describedby={`${inputId}-status ${inputId}-hint`}
            className="min-w-0 flex-1 border-0 bg-transparent px-4 py-3.5 font-mono text-lg text-ink placeholder:text-ink-subtle focus:outline-none"
          />
          <span className="flex items-center border-l border-line bg-surface-sunken px-4 text-base font-medium text-ink-muted">
            .{root}
          </span>
        </div>

        {/* Availability is announced politely as it resolves, and always pairs
            an icon and a word with its colour (`color-not-only`). */}
        <div
          id={`${inputId}-status`}
          aria-live="polite"
          className="mt-3 flex flex-wrap items-center gap-2"
        >
          {checking && (
            <>
              <Skeleton className="h-6 w-24" />
              <span className="text-xs text-ink-subtle">Checking availability…</span>
            </>
          )}
          {!checking && available === true && <Badge variant="success">Available</Badge>}
          {!checking && available === false && <Badge variant="error">Already taken</Badge>}
          {!checking && checkError && <Badge variant="error">Could not verify availability</Badge>}
        </div>

        {message && (
          <p className="mt-2 flex items-start gap-1.5 text-xs text-danger" role="alert">
            <Icon name="danger" size={13} className="mt-px" />
            <span>{message}</span>
          </p>
        )}

        <p id={`${inputId}-hint`} className="mt-2 text-xs text-ink-subtle">
          {LIMITS.subdomain.min}–{LIMITS.subdomain.max} characters · lowercase letters, numbers and
          hyphens · cannot start or end with a hyphen · cannot be a reserved name
        </p>
      </div>

      {suggestions.length > 0 && (
        <div className="rounded-surface border border-line bg-surface-sunken p-4">
          <p className="text-sm font-medium text-ink">Try one of these instead</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {suggestions.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => applySuggestion(s)}
                className="inline-flex min-h-9 items-center rounded-control border border-line-strong bg-surface px-3 font-mono text-sm text-brand-hover transition-colors duration-200 ease-standard hover:border-brand-border hover:bg-brand-subtle"
              >
                {s}.{root}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
