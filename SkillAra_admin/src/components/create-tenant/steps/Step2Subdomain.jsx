import { useEffect, useState } from "react";
import { checkSubdomainAvailability } from "../../../api/admin.js";
import { getErrorMessage } from "../../../api/client.js";
import { getRootDomain } from "../../../utils/tenant.js";
import { Badge, Skeleton } from "../../ui/primitives.jsx";
import { getSubdomainSuggestions, slugifyOrgName, validateSubdomain } from "../validation.js";

export default function Step2Subdomain({ form, setForm, errors, onAvailabilityChange }) {
  const root = getRootDomain() || "skillara.com";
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

  return (
    <div className="wizard-step-in space-y-6">
      {form.tenant_name && (
        <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-indigo-600">Auto-generated from name</p>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-slate-700">
            <span className="font-medium">{form.tenant_name}</span>
            <span className="text-slate-400">→</span>
            <button
              type="button"
              onClick={() => setForm({ ...form, sub_domain: slugPreview })}
              className="rounded-lg bg-white px-3 py-1 font-mono text-indigo-600 shadow-sm ring-1 ring-indigo-200 transition hover:bg-indigo-50"
            >
              {slugPreview || "—"}
            </button>
          </div>
        </div>
      )}

      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">
          Workspace subdomain <span className="text-indigo-600">*</span>
        </label>
        <div
          className={`flex overflow-hidden rounded-2xl border-2 bg-white shadow-sm transition focus-within:ring-2 focus-within:ring-indigo-500/20 ${
            errors.sub_domain || available === false
              ? "border-red-300"
              : available === true
                ? "border-emerald-300"
                : "border-slate-200 focus-within:border-indigo-500"
          }`}
        >
          <input
            value={form.sub_domain}
            onChange={(e) =>
              setForm({
                ...form,
                sub_domain: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""),
              })
            }
            placeholder="abc-academy"
            className="min-w-0 flex-1 border-0 bg-transparent px-5 py-4 text-lg font-mono text-slate-900 placeholder:text-slate-300 focus:outline-none"
            aria-invalid={Boolean(errors.sub_domain)}
          />
          <span className="flex items-center border-l border-slate-200 bg-slate-50 px-5 text-base font-medium text-slate-500">
            .{root}
          </span>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          {checking && (
            <>
              <Skeleton className="h-6 w-24" />
              <span className="text-xs text-slate-500">Checking availability…</span>
            </>
          )}
          {!checking && available === true && (
            <Badge variant="success">✔ Available</Badge>
          )}
          {!checking && available === false && (
            <Badge variant="error">✖ Already taken</Badge>
          )}
          {!checking && checkError && (
            <Badge variant="error">Could not verify availability</Badge>
          )}
        </div>

        {checkError && (
          <p className="mt-2 text-xs text-red-600" role="alert">
            {checkError}
          </p>
        )}

        {(errors.sub_domain || formatErrors[0]) && (
          <p className="mt-2 text-xs text-red-600" role="alert">
            {errors.sub_domain || formatErrors[0]}
          </p>
        )}

        <p className="mt-2 text-xs text-slate-500">
          3–30 characters · lowercase letters, numbers, hyphens · cannot start/end with hyphen
        </p>
      </div>

      {suggestions.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-sm font-medium text-slate-700">Try these alternatives</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {suggestions.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => applySuggestion(s)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-mono text-sm text-indigo-600 shadow-sm transition hover:border-indigo-300 hover:bg-indigo-50"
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
