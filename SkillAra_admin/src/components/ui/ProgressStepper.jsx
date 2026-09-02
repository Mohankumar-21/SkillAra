import { WIZARD_STEPS } from "../create-tenant/constants.js";
import Icon from "./Icon.jsx";

/**
 * Multi-step progress with back navigation to completed steps
 * (`multi-step-progress`). Completed state is shown with a check glyph as well
 * as colour, and the current step is exposed via `aria-current="step"`.
 */
export default function ProgressStepper({ currentStep, onStepClick }) {
  const total = WIZARD_STEPS.length;
  const progress = ((currentStep - 1) / (total - 1)) * 100;

  return (
    <div className="w-full">
      <ol className="mb-4 flex items-center justify-between gap-2">
        {WIZARD_STEPS.map((step) => {
          const done = step.id < currentStep;
          const active = step.id === currentStep;
          const clickable = done && Boolean(onStepClick);

          return (
            <li key={step.id} className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
              <button
                type="button"
                disabled={!clickable}
                onClick={() => clickable && onStepClick(step.id)}
                aria-current={active ? "step" : undefined}
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors duration-200 ease-standard ${
                  done
                    ? "bg-brand text-brand-fg"
                    : active
                      ? "bg-brand text-brand-fg ring-4 ring-brand-muted"
                      : "border border-line-strong bg-surface text-ink-subtle"
                } ${clickable ? "hover:bg-brand-hover" : "disabled:cursor-default disabled:opacity-100"}`}
              >
                {done ? <Icon name="check" size={16} /> : step.id}
                <span className="sr-only">
                  {step.label}
                  {done ? " (completed)" : active ? " (current step)" : ""}
                </span>
              </button>
              <span
                aria-hidden="true"
                className={`hidden text-center text-[11px] font-medium sm:block ${
                  active ? "text-brand-hover" : done ? "text-ink-muted" : "text-ink-subtle"
                }`}
              >
                {step.label}
              </span>
            </li>
          );
        })}
      </ol>

      <div className="flex items-center gap-3">
        <div
          className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-sunken"
          role="progressbar"
          aria-valuenow={currentStep}
          aria-valuemin={1}
          aria-valuemax={total}
          aria-label={`Step ${currentStep} of ${total}`}
        >
          <div
            className="h-full rounded-full bg-brand transition-[width] duration-300 ease-standard"
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="tabular hidden shrink-0 text-xs font-medium text-ink-subtle sm:inline">
          {Math.round(progress)}%
        </span>
      </div>

      <p className="mt-2 text-center text-xs text-ink-subtle sm:hidden">
        Step {currentStep} of {total}: {WIZARD_STEPS[currentStep - 1]?.label}
      </p>
    </div>
  );
}
