import { LIMITS } from "../validation.js";
import ColorPicker from "../../ui/ColorPicker.jsx";
import FileUpload from "../../ui/FileUpload.jsx";
import { Card, Input } from "../../ui/primitives.jsx";

export default function Step3Branding({ form, setForm, errors = {}, onFieldBlur, onFieldChange }) {
  const welcome =
    form.welcomeMessage ||
    `Welcome to ${form.tenant_name || "your organization"}! Sign in to continue.`;

  const setColor = (key) => (value) => {
    if (onFieldChange) onFieldChange(key, value);
    else setForm({ ...form, [key]: value });
  };

  return (
    <div className="animate-fade-rise space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-5">
          <FileUpload
            label="Upload logo"
            hint="Optional · PNG, JPG, or SVG · large images are compressed automatically"
            value={form.logo}
            onChange={(logo) => setForm({ ...form, logo })}
          />
          <FileUpload
            label="Upload favicon"
            hint="Optional · 32×32 or 64×64 PNG"
            value={form.favicon}
            onChange={(favicon) => setForm({ ...form, favicon })}
            previewClass="h-10 w-10"
          />
          <div>
            <ColorPicker
              label="Primary color"
              value={form.primaryColor}
              onChange={setColor("primaryColor")}
            />
            {errors.primaryColor && (
              <p className="mt-1 text-xs text-danger" role="alert">
                {errors.primaryColor}
              </p>
            )}
          </div>
          <div>
            <ColorPicker
              label="Secondary color"
              value={form.secondaryColor}
              onChange={setColor("secondaryColor")}
            />
            {errors.secondaryColor && (
              <p className="mt-1 text-xs text-danger" role="alert">
                {errors.secondaryColor}
              </p>
            )}
          </div>
          <Input
            label="Welcome message"
            hint={`Optional · max ${LIMITS.welcomeMessage.max} characters. Shown on the tenant login page.`}
            value={form.welcomeMessage}
            onChange={(e) => {
              const welcomeMessage = e.target.value.slice(0, LIMITS.welcomeMessage.max);
              if (onFieldChange) onFieldChange("welcomeMessage", welcomeMessage);
              else setForm({ ...form, welcomeMessage });
            }}
            onBlur={() => onFieldBlur?.("welcomeMessage", form.welcomeMessage)}
            maxLength={LIMITS.welcomeMessage.max}
            placeholder={`Welcome to ${form.tenant_name || "your organization"}!`}
            error={errors.welcomeMessage}
          />
        </div>

        <div className="space-y-4">
          <p className="text-sm font-medium text-ink-muted">Login page preview</p>

          <Card className="overflow-hidden p-0">
            <div
              className="px-5 py-3 text-white"
              style={{ background: `linear-gradient(135deg, ${form.primaryColor}, ${form.secondaryColor})` }}
            >
              <div className="flex items-center gap-3">
                {form.logo?.preview ? (
                  <img src={form.logo.preview} alt="" className="h-10 w-10 rounded-control bg-surface/20 object-cover" />
                ) : (
                  <div className="flex h-10 w-10 items-center justify-center rounded-control bg-surface/20 text-lg font-bold">
                    {form.tenant_name?.[0]?.toUpperCase() || "S"}
                  </div>
                )}
                <p className="font-semibold">{form.tenant_name || "Your Organization"}</p>
              </div>
            </div>
            <div className="flex flex-col items-center bg-surface-sunken p-6">
              {form.logo?.preview ? (
                <img src={form.logo.preview} alt="" className="mb-3 h-14 w-14 rounded-surface object-cover shadow" />
              ) : (
                <div
                  className="mb-3 flex h-14 w-14 items-center justify-center rounded-surface text-xl font-bold text-white shadow"
                  style={{ background: form.primaryColor }}
                >
                  {form.tenant_name?.[0]?.toUpperCase() || "S"}
                </div>
              )}
              <p className="text-center font-semibold text-ink">{form.tenant_name || "Organization"}</p>
              <p className="mt-2 max-w-[220px] text-center text-xs leading-relaxed text-ink-subtle">
                {welcome}
              </p>
              <div className="mt-4 w-full max-w-[200px] space-y-2">
                <div className="h-8 rounded-control bg-surface shadow-sm ring-1 ring-line-strong" />
                <div className="h-8 rounded-control bg-surface shadow-sm ring-1 ring-line-strong" />
                <div
                  className="h-8 rounded-control text-center text-xs font-medium leading-8 text-white"
                  style={{ background: form.primaryColor }}
                >
                  Sign in
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
