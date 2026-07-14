import { useEffect, useState } from "react";
import { fetchPlans } from "../../../api/admin.js";
import { PLAN_DISPLAY, PLAN_FEATURES } from "../constants.js";
import { getPlanId, mapPlanFeatures, normalizePlans } from "../utils.js";
import { Badge, Card, Skeleton } from "../../ui/primitives.jsx";

function PlanCard({ plan, selected, onSelect, display }) {
  const features = mapPlanFeatures(plan);
  const recommended = display?.recommended;

  return (
    <button
      type="button"
      onClick={() => onSelect(getPlanId(plan))}
      className={`group relative w-full rounded-2xl border-2 p-5 text-left transition-all duration-200 ${
        selected
          ? "border-indigo-500 bg-indigo-50/50 shadow-md ring-2 ring-indigo-500/20"
          : "border-slate-200 bg-white hover:border-indigo-300 hover:shadow-md"
      }`}
    >
      {recommended && (
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-3 py-0.5 text-xs font-semibold text-white shadow">
          Recommended
        </span>
      )}
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="text-lg font-semibold text-slate-900">{display?.label || plan.name}</h3>
        {selected && <Badge variant="brand">Selected</Badge>}
      </div>
      <p className="mt-1 text-sm text-slate-500">{display?.description}</p>
      <p className="mt-4">
        <span className="text-3xl font-bold text-slate-900">${plan.price}</span>
        <span className="text-sm text-slate-500">/{plan.billingCycle}</span>
      </p>
      <ul className="mt-5 space-y-2 border-t border-slate-100 pt-4">
        {PLAN_FEATURES.map(({ key, label }) => {
          const val = features[key];
          const enabled = typeof val === "boolean" ? val : Boolean(val);
          return (
            <li key={key} className="flex items-center justify-between text-sm">
              <span className="text-slate-600">{label}</span>
              <span className={enabled ? "text-emerald-600" : "text-slate-300"}>
                {typeof val === "boolean" ? (enabled ? "✔" : "—") : enabled ? `✔ ${val}` : "—"}
              </span>
            </li>
          );
        })}
      </ul>
    </button>
  );
}

function EnterpriseCard() {
  const display = PLAN_DISPLAY.ENTERPRISE;
  return (
    <Card className="relative border-2 border-dashed border-slate-200 opacity-90">
      <h3 className="text-lg font-semibold text-slate-900">{display.label}</h3>
      <p className="mt-1 text-sm text-slate-500">{display.description}</p>
      <p className="mt-4 text-2xl font-bold text-slate-900">Custom</p>
      <ul className="mt-5 space-y-2 text-sm text-slate-600">
        {PLAN_FEATURES.map(({ label }) => (
          <li key={label}>✔ Unlimited {label}</li>
        ))}
      </ul>
      <button
        type="button"
        disabled
        className="mt-5 w-full rounded-xl border border-slate-200 py-2 text-sm text-slate-400"
      >
        Contact sales
      </button>
    </Card>
  );
}

export default function Step4Plans({ form, setForm, errors }) {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPlans()
      .then((data) => {
        const list = normalizePlans(data);
        setPlans(list);
        setForm((f) => {
          if (String(f.planId || "").trim()) return f;
          const starter = list.find((p) => p.name === "BASIC") || list.find((p) => p.name === "FREE");
          return starter ? { ...f, planId: getPlanId(starter) } : f;
        });
      })
      .finally(() => setLoading(false));
  }, [setForm]);

  return (
    <div className="wizard-step-in space-y-6">
      {errors.planId && (
        <p className="text-sm text-red-600" role="alert">
          {errors.planId}
        </p>
      )}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-80" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {plans.map((plan) => {
            const planId = getPlanId(plan);
            return (
            <PlanCard
              key={planId}
              plan={plan}
              selected={String(form.planId) === planId}
              onSelect={(id) => setForm((f) => ({ ...f, planId: id }))}
              display={PLAN_DISPLAY[plan.name]}
            />
            );
          })}
          <EnterpriseCard />
        </div>
      )}
    </div>
  );
}
