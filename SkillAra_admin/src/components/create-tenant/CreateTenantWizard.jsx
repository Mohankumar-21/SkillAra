import { useCallback, useEffect, useState } from "react";
import { createTenant, fetchOrganizationTypes, fetchPlans } from "../../api/admin.js";
import { getErrorMessage } from "../../api/client.js";
import { getRootDomain } from "../../utils/tenant.js";
import { useToast } from "../ui/Toast.jsx";
import ProgressStepper from "../ui/ProgressStepper.jsx";
import { Button, ErrorSummary } from "../ui/primitives.jsx";
import ConfirmDialog from "../ui/ConfirmDialog.jsx";
import PanelCloseButton from "../ui/PanelCloseButton.jsx";
import {
  DEFAULT_BRAND_PRIMARY,
  DEFAULT_BRAND_SECONDARY,
  FIELD_LABELS,
  INITIAL_FORM,
  WIZARD_STEPS,
} from "./constants.js";
import Step1OrganizationInfo from "./steps/Step1OrganizationInfo.jsx";
import Step2Subdomain from "./steps/Step2Subdomain.jsx";
import Step3Branding from "./steps/Step3Branding.jsx";
import Step4Plans from "./steps/Step4Plans.jsx";
import Step5Owner from "./steps/Step5Owner.jsx";
import Step6Review from "./steps/Step6Review.jsx";
import { slugifyOrgName, validateAllSteps, validateField, validateStep } from "./validation.js";
import { buildLogoPayload } from "../../utils/tenantLogo.js";
import { getPlanId } from "./utils.js";

export default function CreateTenantWizard({ onSuccess, onCancel }) {
  const { toast } = useToast();
  const root = getRootDomain() || "skillara.com";
  const [step, setStep] = useState(1);
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [subdomainAvailable, setSubdomainAvailable] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showConfirmClose, setShowConfirmClose] = useState(false);
  const [orgTypes, setOrgTypes] = useState([]);
  const [orgTypesLoading, setOrgTypesLoading] = useState(true);
  const [plans, setPlans] = useState([]);
  const [plansLoading, setPlansLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setOrgTypesLoading(true);
    setPlansLoading(true);

    Promise.all([fetchOrganizationTypes(), fetchPlans()])
      .then(([types, planList]) => {
        if (cancelled) return;
        const typeList = Array.isArray(types) ? types : [];
        const normalizedPlans = Array.isArray(planList) ? planList : [];
        setOrgTypes(typeList);
        setPlans(normalizedPlans);
        setForm((f) => {
          let next = f;
          if (!String(f.orgTypeId || "").trim()) {
            const first = typeList.find((t) => t.status === "active") || typeList[0];
            if (first) next = { ...next, orgTypeId: first.id || first._id };
          }
          if (!String(next.planId || "").trim()) {
            const starter =
              normalizedPlans.find((p) => p.name === "BASIC") ||
              normalizedPlans.find((p) => p.name === "FREE");
            if (starter) next = { ...next, planId: getPlanId(starter) };
          }
          return next;
        });
      })
      .catch(() => {
        if (cancelled) return;
        setOrgTypes([]);
        setPlans([]);
      })
      .finally(() => {
        if (cancelled) return;
        setOrgTypesLoading(false);
        setPlansLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const currentStepMeta = WIZARD_STEPS[step - 1];

  const setFormValue = useCallback((patch) => {
    setForm((prev) => ({ ...prev, ...patch }));
  }, []);

  const clearFieldError = useCallback((field) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }, []);

  const validateFieldBlur = useCallback((field, value) => {
    const message = validateField(field, value, form);
    setErrors((prev) => {
      if (!message) {
        if (!prev[field]) return prev;
        const next = { ...prev };
        delete next[field];
        return next;
      }
      return { ...prev, [field]: message };
    });
  }, [form]);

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
        // Keep owner email aligned with contact unless the user already set a different one.
        owner_email: !f.owner_email || f.owner_email === f._lastSyncedContactEmail
          ? f.email
          : f.owner_email,
        _lastSyncedContactEmail: f.email,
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
    const allErrors = validateAllSteps(form, { subdomainAvailable });
    if (Object.keys(allErrors).length > 0) {
      setErrors(allErrors);
      const firstInvalidStep = [1, 2, 3, 4, 5].find((s) =>
        Object.keys(validateStep(s, form)).length > 0 || (s === 2 && subdomainAvailable !== true)
      );
      if (firstInvalidStep) setStep(firstInvalidStep);
      toast("Please fix validation errors before creating the organization.", "error");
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
          primary_color: form.primaryColor || DEFAULT_BRAND_PRIMARY,
          secondary_color: form.secondaryColor || DEFAULT_BRAND_SECONDARY,
        },
        admin: {
          name: `${form.owner_first} ${form.owner_last}`.trim(),
          email: form.owner_email.trim() || form.email.trim(),
          phone: form.owner_phone.trim(),
        },
        sendWelcomeEmail: true,
      });
      const adminEmail = form.owner_email.trim() || form.email.trim();
      if (data.welcomeEmailSent) {
        toast(`Organization created! Welcome email sent to ${adminEmail}.`, "success");
      } else if (data.temporaryPassword) {
        const smtpHint =
          data.welcomeEmailMode === "misconfigured" || data.welcomeEmailMode === "log"
            ? " Set SMTP_PASS (and SMTP_HOST/SMTP_USER) in the server .env to send emails automatically."
            : data.welcomeEmailError
              ? ` Email error: ${data.welcomeEmailError}.`
              : "";
        toast(
          `Organization created. Share login with ${adminEmail} — temp password: ${data.temporaryPassword}.${smtpHint}`,
          "info"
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

  const stepProps = {
    form,
    setForm,
    errors,
    onFieldBlur: validateFieldBlur,
    onFieldChange: (field, value) => {
      setFormValue({ [field]: value });
      clearFieldError(field);
    },
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <Step1OrganizationInfo
            {...stepProps}
            orgTypes={orgTypes}
            orgTypesLoading={orgTypesLoading}
          />
        );
      case 2:
        return (
          <Step2Subdomain
            {...stepProps}
            onAvailabilityChange={handleAvailability}
          />
        );
      case 3:
        return <Step3Branding {...stepProps} />;
      case 4:
        return (
          <Step4Plans
            {...stepProps}
            plans={plans}
            plansLoading={plansLoading}
          />
        );
      case 5:
        return <Step5Owner {...stepProps} />;
      case 6:
        return (
          <Step6Review
            form={form}
            setForm={setForm}
            orgTypes={orgTypes}
            plans={plans}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col bg-surface">
      <header className="shrink-0 border-b border-line px-6 py-5 lg:px-10">
        <div className="mx-auto flex max-w-6xl items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-brand">
              SkillAra onboarding
            </p>
            <h1 className="mt-1 text-2xl font-bold text-ink">Create organization</h1>
            <p className="mt-1 text-sm text-ink-muted">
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
        <div className="mx-auto w-full max-w-6xl">
          <ErrorSummary
            id="wizard-errors"
            errors={errors}
            labels={FIELD_LABELS}
            title="Fix these before continuing"
          />
          {renderStep()}
        </div>
      </div>

      <footer className="shrink-0 border-t border-line bg-surface-sunken px-6 py-4 lg:px-10">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <Button variant="ghost" onClick={step === 1 ? () => setShowConfirmClose(true) : goBack}>
            {step === 1 ? "Cancel" : "Previous"}
          </Button>
          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-ink-subtle sm:inline">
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

      <ConfirmDialog
        open={showConfirmClose}
        danger
        title="Discard progress?"
        message="Everything you have entered in this wizard will be lost."
        confirmLabel="Discard"
        cancelLabel="Keep editing"
        onConfirm={() => onCancel?.()}
        onCancel={() => setShowConfirmClose(false)}
      />
    </div>
  );
}
