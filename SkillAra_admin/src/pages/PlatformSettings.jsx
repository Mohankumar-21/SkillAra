import { useState } from "react";
import { useToast } from "../components/ui/Toast.jsx";
import Icon from "../components/ui/Icon.jsx";
import {
  Button,
  Card,
  Checkbox,
  Input,
  PageHeader,
  SectionHeading,
  Textarea,
} from "../components/ui/primitives.jsx";

/**
 * NOTE: this form is not wired to an API yet — `handleSave` is a timed stub.
 * The banner says so rather than implying the values persist.
 */
export default function PlatformSettings() {
  const { toast } = useToast();

  const [platformName, setPlatformName] = useState("SkillAra Platform");
  const [systemEmail, setSystemEmail] = useState("noreply@skillara.com");
  const [maintenanceMode, setMaintenanceMode] = useState(false);

  const [smtpHost, setSmtpHost] = useState("smtp.sendgrid.net");
  const [smtpPort, setSmtpPort] = useState("587");
  const [smtpSecure, setSmtpSecure] = useState(true);
  const [smtpUser, setSmtpUser] = useState("apikey");
  const [smtpPass, setSmtpPass] = useState("");

  const [reservedSubdomains, setReservedSubdomains] = useState(
    "api, app, admin, superadmin, status, billing, auth, login, security, legal, help, support, docs"
  );

  const [saving, setSaving] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      toast("Platform settings saved.", "success");
    }, 450);
  };

  return (
    <div className="max-w-4xl">
      <PageHeader
        title="Settings"
        description="Mail configuration, platform metadata, maintenance windows and reserved subdomains."
      />

      <div
        role="status"
        className="mb-6 flex items-start gap-2.5 rounded-surface border border-warning-border bg-warning-subtle p-3 text-sm text-warning"
      >
        <Icon name="warning" size={16} className="mt-0.5 shrink-0" />
        <p>
          <span className="font-semibold">Not yet connected.</span> Saving here does not persist —
          there is no settings endpoint on the server yet.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6" noValidate>
        <Card className="p-5">
          <SectionHeading>General</SectionHeading>

          <div className="grid gap-5 sm:grid-cols-2">
            <Input
              label="Platform title"
              required
              value={platformName}
              onChange={(e) => setPlatformName(e.target.value)}
              hint="Shown in page titles and outgoing email."
            />
            <Input
              label="System sender email"
              required
              type="email"
              autoComplete="email"
              value={systemEmail}
              onChange={(e) => setSystemEmail(e.target.value)}
              hint="The From address on platform notifications."
            />
          </div>

          <div className="mt-5 flex items-center justify-between gap-4 border-t border-line pt-5">
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-ink">Maintenance mode</h3>
              <p className="mt-0.5 max-w-[60ch] text-xs text-ink-subtle">
                Blocks non-administrator sign-ins and shows a maintenance notice across every
                tenant portal.
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2.5">
              <span className="text-xs font-medium text-ink-muted">
                {maintenanceMode ? "On" : "Off"}
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={maintenanceMode}
                aria-label="Maintenance mode"
                onClick={() => setMaintenanceMode((v) => !v)}
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 ease-standard ${
                  maintenanceMode ? "bg-warning" : "bg-line-strong"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform duration-200 ease-standard ${
                    maintenanceMode ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <SectionHeading>SMTP mail server</SectionHeading>

          <div className="grid gap-5 sm:grid-cols-3">
            <Input
              className="sm:col-span-2"
              label="SMTP host"
              required
              value={smtpHost}
              onChange={(e) => setSmtpHost(e.target.value)}
            />
            <Input
              label="Port"
              required
              inputMode="numeric"
              value={smtpPort}
              onChange={(e) => setSmtpPort(e.target.value)}
            />
          </div>

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <Input
              label="Username"
              required
              autoComplete="username"
              value={smtpUser}
              onChange={(e) => setSmtpUser(e.target.value)}
            />
            {/* Empty rather than pre-filled with bullet characters: a masked
                placeholder looks like a saved value but submits as literal text. */}
            <Input
              label="Password"
              type="password"
              autoComplete="new-password"
              value={smtpPass}
              onChange={(e) => setSmtpPass(e.target.value)}
              hint="Leave blank to keep the stored password."
            />
          </div>

          <div className="mt-5 border-t border-line pt-5">
            <Checkbox
              label="Require a secure connection"
              hint="Use SSL/TLS or STARTTLS when talking to the mail server."
              checked={smtpSecure}
              onChange={(e) => setSmtpSecure(e.target.checked)}
            />
          </div>
        </Card>

        <Card className="p-5">
          <SectionHeading>Reserved subdomains</SectionHeading>
          <Textarea
            required
            rows={3}
            value={reservedSubdomains}
            onChange={(e) => setReservedSubdomains(e.target.value)}
            className="font-mono"
            hint="Comma-separated. These cannot be claimed as an organization workspace."
          />
        </Card>

        <div className="flex justify-end pt-1">
          <Button type="submit" size="lg" loading={saving}>
            {saving ? "Saving…" : "Save settings"}
          </Button>
        </div>
      </form>
    </div>
  );
}
