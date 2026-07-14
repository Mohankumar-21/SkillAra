import ColorPicker from "../../ui/ColorPicker.jsx";
import FileUpload from "../../ui/FileUpload.jsx";
import { Card, Input } from "../../ui/primitives.jsx";

export default function Step3Branding({ form, setForm }) {
  const welcome =
    form.welcomeMessage ||
    `Welcome to ${form.tenant_name || "your organization"}! Sign in to continue.`;

  return (
    <div className="wizard-step-in space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-5">
          <FileUpload
            label="Upload logo"
            hint="PNG or SVG, max 2MB recommended"
            value={form.logo}
            onChange={(logo) => setForm({ ...form, logo })}
          />
          <FileUpload
            label="Upload favicon"
            hint="32×32 or 64×64 PNG"
            value={form.favicon}
            onChange={(favicon) => setForm({ ...form, favicon })}
            previewClass="h-10 w-10"
          />
          <ColorPicker
            label="Primary color"
            value={form.primaryColor}
            onChange={(primaryColor) => setForm({ ...form, primaryColor })}
          />
          <ColorPicker
            label="Secondary color"
            value={form.secondaryColor}
            onChange={(secondaryColor) => setForm({ ...form, secondaryColor })}
          />
          <Input
            label="Welcome message"
            hint="Shown on the tenant login page (max 250 characters)"
            value={form.welcomeMessage}
            onChange={(e) => setForm({ ...form, welcomeMessage: e.target.value.slice(0, 250) })}
            placeholder={`Welcome to ${form.tenant_name || "your organization"}!`}
          />
        </div>

        <div className="space-y-4">
          <p className="text-sm font-medium text-slate-700">Login page preview</p>

          <Card className="overflow-hidden p-0">
            <div
              className="px-5 py-3 text-white"
              style={{ background: `linear-gradient(135deg, ${form.primaryColor}, ${form.secondaryColor})` }}
            >
              <div className="flex items-center gap-3">
                {form.logo?.preview ? (
                  <img src={form.logo.preview} alt="" className="h-10 w-10 rounded-lg bg-white/20 object-cover" />
                ) : (
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/20 text-lg font-bold">
                    {form.tenant_name?.[0]?.toUpperCase() || "S"}
                  </div>
                )}
                <p className="font-semibold">{form.tenant_name || "Your Organization"}</p>
              </div>
            </div>
            <div className="flex flex-col items-center bg-slate-50 p-6">
              {form.logo?.preview ? (
                <img src={form.logo.preview} alt="" className="mb-3 h-14 w-14 rounded-xl object-cover shadow" />
              ) : (
                <div
                  className="mb-3 flex h-14 w-14 items-center justify-center rounded-xl text-xl font-bold text-white shadow"
                  style={{ background: form.primaryColor }}
                >
                  {form.tenant_name?.[0]?.toUpperCase() || "S"}
                </div>
              )}
              <p className="text-center font-semibold text-slate-800">{form.tenant_name || "Organization"}</p>
              <p className="mt-2 max-w-[220px] text-center text-xs leading-relaxed text-slate-500">
                {welcome}
              </p>
              <div className="mt-4 w-full max-w-[200px] space-y-2">
                <div className="h-8 rounded-lg bg-white shadow-sm ring-1 ring-slate-200" />
                <div className="h-8 rounded-lg bg-white shadow-sm ring-1 ring-slate-200" />
                <div
                  className="h-8 rounded-lg text-center text-xs font-medium leading-8 text-white"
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
