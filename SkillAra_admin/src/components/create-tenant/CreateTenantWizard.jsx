import { useCallback, useState } from "react";
import { createTenant } from "../../api/admin.js";
import { getErrorMessage } from "../../api/client.js";
import { getRootDomain } from "../../utils/tenant.js";
import { useToast } from "../ui/Toast.jsx";
import ProgressStepper from "../ui/ProgressStepper.jsx";
import { Button } from "../ui/primitives.jsx";
import PanelCloseButton from "../ui/PanelCloseButton.jsx";
import { INITIAL_FORM, WIZARD_STEPS } from "./constants.js";
import Step1OrganizationInfo from "./steps/Step1OrganizationInfo.jsx";
import Step2Subdomain from "./steps/Step2Subdomain.jsx";
import Step3Branding from "./steps/Step3Branding.jsx";
import Step4Plans from "./steps/Step4Plans.jsx";
import Step5Owner from "./steps/Step5Owner.jsx";
import Step6Review from "./steps/Step6Review.jsx";
import { slugifyOrgName, validateStep } from "./validation.js";
import { buildLogoPayload } from "../../utils/tenantLogo.js";

export default function CreateTenantWizard({ onSuccess, onCancel }) {
  const { toast } = useToast();
  const root = getRootDomain() || "skillara.com";
  const [step, setStep] = useState(1);
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [subdomainAvailable, setSubdomainAvailable] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showConfirmClose, setShowConfirmClose] = useState(false);

  const currentStepMeta = WIZARD_STEPS[step - 1];

  const goNext = () => {
    const stepErrors = validateStep(step, form);
    if (step === 2 && !subdomainAvailable) {
      stepErrors.sub_domain = stepErrors.sub_domain || "Choose an available subdomain";
    }
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      toast("Please fix the errors before continuing.", "error");
      return;
    }
    setErrors({});

    if (step === 1) {
      setForm((f) => ({
        ...f,
        sub_domain: f.sub_domain || slugifyOrgName(f.tenant_name),
        owner_email: f.owner_email || f.email,
      }));
    }
    if (step === 4) {
      setForm((f) => ({
        ...f,
        owner_email: f.owner_email || f.email,
      }));
    }

    setStep((s) => Math.min(s + 1, WIZARD_STEPS.length));
  };

  const goBack = () => {
    setErrors({});
    setStep((s) => Math.max(s - 1, 1));
  };

  const goToStep = (targetStep) => {
    if (targetStep >= step) return;
    setErrors({});
    setStep(targetStep);
  };

  const handleAvailability = useCallback((available) => {
    setSubdomainAvailable(available);
  }, []);

  const handleCreate = async () => {
    const stepErrors = validateStep(5, form);
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      setStep(5);
      toast("Please complete owner details.", "error");
      return;
    }

    setSubmitting(true);
    try {
      const sub = form.sub_domain.trim().toLowerCase();
      const data = await createTenant({
        tenant_name: form.tenant_name.trim(),
        sub_domain: sub,
        domain: `${sub}.${root}`,
        email: form.email.trim(),
        phone: form.phone.trim(),
        orgTypeId: form.orgTypeId,
        industry: form.industry,
        website: form.website.trim(),
        country: form.country,
        timezone: form.timezone,
        currency: form.currency,
        owner_first: form.owner_first.trim(),
        owner_last: form.owner_last.trim(),
        owner_phone: form.owner_phone.trim(),
        planId: form.planId,
        status: form.status !== false,
        logo: buildLogoPayload(form.logo),
        branding: {
          welcome_message: form.welcomeMessage?.trim() || "",
          primary_color: form.primaryColor || "#4F46E5",
          secondary_color: form.secondaryColor || "#7C3AED",
        },
        admin: {
          name: `${form.owner_first} ${form.owner_last}`.trim(),
          email: form.owner_email.trim() || form.email.trim(),
          phone: form.owner_phone.trim(),
        },
      });
      const adminEmail = form.owner_email.trim() || form.email.trim();
      if (data.welcomeEmailSent) {
        toast(`Organization created! Welcome email sent to ${adminEmail}.`, "success");
      } else if (data.temporaryPassword) {
        toast(
          `Created. Sign in at ${data.loginUrl || `${sub}.${root}`} — email: ${adminEmail} — temp password: ${data.temporaryPassword}`,
          "success"
        );
      } else {
        toast(`Organization created! Share login details with ${adminEmail}.`, "success");
      }
      onSuccess?.({
        workspace: `${sub}.${root}`,
        loginUrl: data.loginUrl,
        temporaryPassword: data.temporaryPassword,
        admin: data.tenantAdminUser,
      });
    } catch (err) {
      toast(getErrorMessage(err), "error");
    } finally {
      setSubmitting(false);
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return <Step1OrganizationInfo form={form} setForm={setForm} errors={errors} />;
      case 2:
        return (
          <Step2Subdomain
            form={form}
            setForm={setForm}
            errors={errors}
            onAvailabilityChange={handleAvailability}
          />
        );
      case 3:
        return <Step3Branding form={form} setForm={setForm} />;
      case 4:
        return <Step4Plans form={form} setForm={setForm} errors={errors} />;
      case 5:
        return <Step5Owner form={form} setForm={setForm} errors={errors} />;
      case 6:
        return <Step6Review form={form} setForm={setForm} />;
      default:
        return null;
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col bg-white">
      <header className="shrink-0 border-b border-slate-200 px-6 py-5 lg:px-10">
        <div className="mx-auto flex max-w-6xl items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Skillara Onboarding
            </p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">Create organization</h1>
            <p className="mt-1 text-sm text-slate-500">
              {currentStepMeta?.description || "Set up a new tenant workspace in a few guided steps."}
            </p>
          </div>
          <PanelCloseButton onClick={() => setShowConfirmClose(true)} label="Close create organization wizard" />
        </div>
        <div className="mx-auto mt-6 max-w-6xl">
          <ProgressStepper currentStep={step} onStepClick={goToStep} />
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-6 py-6 lg:px-10 lg:py-8">
        <div className="mx-auto w-full max-w-6xl">{renderStep()}</div>
      </div>

      <footer className="shrink-0 border-t border-slate-200 bg-slate-50/80 px-6 py-4 lg:px-10">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <Button variant="ghost" onClick={step === 1 ? () => setShowConfirmClose(true) : goBack}>
            {step === 1 ? "Cancel" : "Previous"}
          </Button>
          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-slate-500 sm:inline">
              {step < WIZARD_STEPS.length
                ? `Next: ${WIZARD_STEPS[step]?.label}`
                : "Final step"}
            </span>
            {step < WIZARD_STEPS.length ? (
              <Button onClick={goNext}>Continue</Button>
            ) : (
              <Button onClick={handleCreate} loading={submitting}>
                Create organization
              </Button>
            )}
          </div>
        </div>
      </footer>

      {showConfirmClose && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
          <div className="wizard-step-in w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl" role="dialog">
            <h3 className="text-lg font-semibold text-slate-900">Discard progress?</h3>
            <p className="mt-2 text-sm text-slate-500">
              Your entered information will be lost if you leave now.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setShowConfirmClose(false)}>
                Keep editing
              </Button>
              <Button
                variant="primary"
                className="!from-red-600 !to-red-600 hover:!from-red-500 hover:!to-red-500"
                onClick={() => onCancel?.()}
              >
                Discard
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
