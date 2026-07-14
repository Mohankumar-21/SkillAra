import { WIZARD_STEPS } from "../create-tenant/constants.js";

export default function ProgressStepper({ currentStep, onStepClick }) {
  const progress = ((currentStep - 1) / (WIZARD_STEPS.length - 1)) * 100;

  return (
    <div className="w-full">
      <div className="mb-4 flex items-center justify-between gap-2">
        {WIZARD_STEPS.map((step) => {
          const done = step.id < currentStep;
          const active = step.id === currentStep;
          const clickable = done && onStepClick;

          return (
            <div key={step.id} className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
              <button
                type="button"
                disabled={!clickable}
                onClick={() => clickable && onStepClick(step.id)}
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-all duration-300 ${
                  done
                    ? "bg-indigo-600 text-white shadow-sm"
                    : active
                      ? "bg-indigo-600 text-white ring-4 ring-indigo-100"
                      : "bg-slate-100 text-slate-400"
                } ${clickable ? "cursor-pointer hover:ring-2 hover:ring-indigo-200" : "cursor-default"}`}
                aria-current={active ? "step" : undefined}
              >
                {done ? "✓" : step.id}
              </button>
              <span
                className={`hidden text-center text-[11px] font-medium sm:block ${
                  active ? "text-indigo-600" : done ? "text-slate-600" : "text-slate-400"
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
      <div className="flex items-center gap-3">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="hidden shrink-0 text-xs font-medium text-slate-500 sm:inline">
          {Math.round(progress)}%
        </span>
      </div>
      <p className="mt-2 text-center text-xs text-slate-500 sm:hidden">
        Step {currentStep} of {WIZARD_STEPS.length}: {WIZARD_STEPS[currentStep - 1]?.label}
      </p>
    </div>
  );
}
