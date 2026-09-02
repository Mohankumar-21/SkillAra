import { PLAN_DISPLAY, PLAN_FEATURES } from "../constants.js";
import { getPlanId, mapPlanFeatures } from "../utils.js";
import Icon from "../../ui/Icon.jsx";
import { Badge, Card, Skeleton } from "../../ui/primitives.jsx";

/**
 * A feature row. Inclusion is carried by an icon and screen-reader text, not by
 * colour alone (`color-not-only`).
 */
function FeatureRow({ label, value }) {
  const included = typeof value === "boolean" ? value : Boolean(value);
  const detail = typeof value === "boolean" ? null : value;

  return (
    <li className="flex items-center justify-between gap-3 text-sm">
      <span className="text-ink-muted">{label}</span>
      <span
        className={`inline-flex items-center gap-1.5 ${
          included ? "text-success" : "text-ink-subtle"
        }`}
      >
        <Icon name={included ? "check" : "minus"} size={14} />
        <span className="sr-only">{included ? "included" : "not included"}</span>
        {detail && <span className="tabular not-sr-only text-ink">{detail}</span>}
      </span>
    </li>
  );
}

function PlanCard({ plan, selected, onSelect, display }) {
  const features = mapPlanFeatures(plan);
  const recommended = display?.recommended;

  return (
    <button
      type="button"
      onClick={() => onSelect(getPlanId(plan))}
      aria-pressed={selected}
      className={`relative w-full rounded-surface border p-5 text-left transition-colors duration-200 ease-standard ${
        selected
          ? "border-brand bg-brand-subtle ring-[3px] ring-brand-muted"
          : "border-line bg-surface hover:border-line-strong"
      }`}
    >
      {recommended && (
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-brand px-3 py-0.5 text-xs font-semibold text-brand-fg">
          Recommended
        </span>
      )}

      <div className="flex items-baseline justify-between gap-2">
        <h3 className="text-lg font-semibold text-ink">{display?.label || plan.name}</h3>
        {selected && <Badge variant="brand" icon={false}>Selected</Badge>}
      </div>

      <p className="mt-1 text-sm text-ink-muted">{display?.description}</p>

      <p className="mt-4">
        <span className="tabular text-3xl font-bold text-ink">${plan.price}</span>
        <span className="text-sm text-ink-subtle">/{plan.billingCycle}</span>
      </p>

      <ul className="mt-5 space-y-2 border-t border-line pt-4">
        {PLAN_FEATURES.map(({ key, label }) => (
          <FeatureRow key={key} label={label} value={features[key]} />
        ))}
      </ul>
    </button>
  );
}

function EnterpriseCard() {
  const display = PLAN_DISPLAY.ENTERPRISE;
  return (
    <Card className="border-dashed p-5">
      <h3 className="text-lg font-semibold text-ink">{display.label}</h3>
      <p className="mt-1 text-sm text-ink-muted">{display.description}</p>
      <p className="mt-4 text-2xl font-bold text-ink">Custom</p>

      <ul className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
        {PLAN_FEATURES.map(({ label }) => (
          <li key={label} className="flex items-center gap-2 text-ink-muted">
            <Icon name="check" size={14} className="text-success" />
            Unlimited {label}
          </li>
        ))}
      </ul>

      <button
        type="button"
        disabled
        className="mt-5 min-h-9 w-full rounded-control border border-line-strong text-sm text-ink-subtle"
      >
        Contact sales
      </button>
    </Card>
  );
}

export default function Step4Plans({
  form,
  setForm,
  errors,
  onFieldChange,
  plans = [],
  plansLoading = false,
}) {
  const selectPlan = (id) => {
    if (onFieldChange) onFieldChange("planId", id);
    else setForm((f) => ({ ...f, planId: id }));
  };

  return (
    <div className="animate-fade-rise space-y-6">
      {errors.planId && (
        <p className="flex items-center gap-1.5 text-sm text-danger" role="alert">
          <Icon name="danger" size={15} />
          {errors.planId}
        </p>
      )}

      {plansLoading ? (
        <div className="grid gap-4 pt-3 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-80" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 pt-3 sm:grid-cols-2 xl:grid-cols-4">
          {plans.map((plan) => {
            const planId = getPlanId(plan);
            return (
              <PlanCard
                key={planId}
                plan={plan}
                selected={String(form.planId) === planId}
                onSelect={selectPlan}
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
