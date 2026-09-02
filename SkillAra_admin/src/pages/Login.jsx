import { useId, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { getErrorMessage } from "../api/client.js";
import { useDocumentTitle } from "../hooks/useDocumentTitle.js";
import { loadRememberedLogin, saveRememberedLogin } from "../lib/rememberLogin.js";
import AdminLoginShowcase from "../components/login/AdminLoginShowcase.jsx";
import { SkillAraMark } from "../components/SkillAraBrand.jsx";
import Icon from "../components/ui/Icon.jsx";
import { Button, Field } from "../components/ui/primitives.jsx";

const CONTROL =
  "w-full rounded-control border border-line-strong bg-surface px-3.5 py-2.5 text-base text-ink " +
  "transition-[border-color,box-shadow] duration-200 ease-standard " +
  "focus:border-brand focus:outline-none focus:ring-[3px] focus:ring-brand-muted";

/**
 * Password input with a show/hide toggle (`password-toggle`).
 *
 * Paste is never blocked and `autoComplete` is always set, so password managers
 * work normally (`accessible-authentication`, `autofill-support`).
 */
function PasswordInput({ id, value, onChange, autoComplete, describedBy }) {
  const [show, setShow] = useState(false);

  return (
    <div className="relative">
      <input
        id={id}
        type={show ? "text" : "password"}
        required
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        aria-describedby={describedBy}
        className={`${CONTROL} pr-20`}
      />
      <button
        type="button"
        onClick={() => setShow((v) => !v)}
        aria-pressed={show}
        className="absolute right-2 top-1/2 inline-flex min-h-8 -translate-y-1/2 items-center rounded-control px-2 text-xs font-semibold text-ink-muted transition-colors duration-150 ease-standard hover:bg-surface-sunken hover:text-ink"
      >
        {show ? "Hide" : "Show"}
        <span className="sr-only"> password</span>
      </button>
    </div>
  );
}

function Alert({ variant = "error", children }) {
  const style =
    variant === "success"
      ? "border-success-border bg-success-subtle text-success"
      : "border-danger-border bg-danger-subtle text-danger";
  return (
    <div role="alert" className={`flex items-start gap-2.5 rounded-surface border px-4 py-3 text-sm ${style}`}>
      <Icon name={variant === "success" ? "success" : "danger"} size={16} className="mt-0.5" />
      <p className="min-w-0 flex-1">{children}</p>
    </div>
  );
}

export default function Login() {
  useDocumentTitle("Sign in · Platform Admin");

  const { login, verifyMfa } = useAuth();
  const navigate = useNavigate();
  const remembered = useRef(loadRememberedLogin()).current;

  const emailId = useId();
  const passwordId = useId();
  const mfaId = useId();
  const forgotId = useId();

  const [email, setEmail] = useState(remembered.email);
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(remembered.rememberMe);
  const [mfaToken, setMfaToken] = useState("");
  const [mfaCode, setMfaCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotMessage, setForgotMessage] = useState("");
  const [forgotError, setForgotError] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (mfaToken) {
        await verifyMfa(mfaToken, mfaCode.trim(), rememberMe);
        saveRememberedLogin(email, rememberMe);
        navigate("/");
        return;
      }

      const result = await login(email, password, rememberMe);
      if (result?.mfaRequired && result?.mfaToken) {
        setMfaToken(result.mfaToken);
        setMfaCode("");
        return;
      }

      saveRememberedLogin(email, rememberMe);
      navigate("/");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setForgotMessage("");
    setForgotError("");

    const trimmed = forgotEmail.trim().toLowerCase();
    if (!trimmed) {
      setForgotError("Enter the email address linked to your account.");
      return;
    }

    setForgotLoading(true);
    try {
      // Placeholder reset-email logic
      await new Promise((resolve) => setTimeout(resolve, 600));
      setForgotMessage(
        "If an account exists for that email, reset instructions are on their way. Check your inbox."
      );
    } finally {
      setForgotLoading(false);
    }
  };

  const backToSignIn = (
    <button
      type="button"
      onClick={() => {
        setForgotOpen(false);
        setMfaToken("");
        setMfaCode("");
        setForgotMessage("");
        setForgotError("");
        setError("");
      }}
      className="inline-flex min-h-9 w-full items-center justify-center gap-1.5 rounded-control text-sm font-medium text-ink-muted transition-colors duration-150 ease-standard hover:text-ink"
    >
      <Icon name="chevronLeft" size={14} />
      Back to sign in
    </button>
  );

  return (
    <div className="flex min-h-dvh items-stretch bg-surface">
      <AdminLoginShowcase />

      <div className="flex w-full flex-col justify-center px-6 py-10 sm:px-8 lg:flex-1">
        <div className="mx-auto w-full max-w-sm">
          <div className="mb-8 flex items-center justify-center gap-2.5 lg:hidden">
            <span className="flex h-9 w-9 items-center justify-center rounded-control bg-brand text-brand-fg">
              <SkillAraMark className="h-4.5 w-4.5" />
            </span>
            <span className="text-xl font-bold text-ink">SkillAra</span>
            <span className="rounded-chip bg-brand-subtle px-2 py-0.5 text-xs font-semibold text-brand-hover">
              Super Admin
            </span>
          </div>

          <div>
            <span className="flex h-12 w-12 items-center justify-center rounded-surface bg-brand-subtle text-brand">
              <Icon name="lock" size={24} />
            </span>
            <h1 className="mt-5 text-3xl font-bold tracking-tight text-ink">
              {forgotOpen ? "Reset password" : mfaToken ? "Two-factor check" : "Sign in"}
            </h1>
            <p className="mt-1.5 text-base text-ink-muted">
              {forgotOpen
                ? "We'll email you a reset link."
                : mfaToken
                  ? "One more step to finish signing in."
                  : "Platform super administrator"}
            </p>
          </div>

          {forgotOpen ? (
            <form onSubmit={handleForgotPassword} className="mt-8 space-y-5" noValidate>
              {forgotMessage && <Alert variant="success">{forgotMessage}</Alert>}
              {forgotError && <Alert>{forgotError}</Alert>}

              <Field label="Email" htmlFor={forgotId} required>
                <input
                  id={forgotId}
                  type="email"
                  required
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  autoComplete="email"
                  className={CONTROL}
                />
              </Field>

              <Button type="submit" size="lg" loading={forgotLoading} className="w-full">
                {forgotLoading ? "Sending…" : "Send reset link"}
              </Button>

              {backToSignIn}
            </form>
          ) : (
            <form onSubmit={handleSubmit} className="mt-8 space-y-5" noValidate>
              {error && <Alert>{error}</Alert>}

              {mfaToken ? (
                <>
                  <Field
                    label="Authentication code"
                    htmlFor={mfaId}
                    hint="The 6-digit code from your authenticator app."
                    required
                  >
                    <input
                      id={mfaId}
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={6}
                      required
                      value={mfaCode}
                      onChange={(e) => setMfaCode(e.target.value)}
                      autoComplete="one-time-code"
                      aria-describedby={`${mfaId}-hint`}
                      className={`${CONTROL} tabular tracking-[0.4em]`}
                    />
                  </Field>

                  <Button
                    type="submit"
                    size="lg"
                    loading={loading}
                    disabled={mfaCode.trim().length < 6}
                    className="w-full"
                  >
                    {loading ? "Verifying…" : "Verify and continue"}
                  </Button>

                  {backToSignIn}
                </>
              ) : (
                <>
                  <Field label="Email" htmlFor={emailId} required>
                    <input
                      id={emailId}
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      autoComplete="email"
                      className={CONTROL}
                    />
                  </Field>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-3">
                      <label
                        htmlFor={passwordId}
                        className="text-[0.8125rem] font-medium text-ink-muted"
                      >
                        Password
                        <span className="text-danger" aria-hidden="true">
                          {" "}
                          *
                        </span>
                        <span className="sr-only"> (required)</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setForgotOpen(true);
                          setForgotEmail(email);
                          setForgotMessage("");
                          setForgotError("");
                        }}
                        className="rounded-control text-xs font-semibold text-brand transition-colors duration-150 ease-standard hover:text-brand-hover hover:underline underline-offset-2"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <PasswordInput
                      id={passwordId}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete="current-password"
                    />
                  </div>

                  <label className="flex w-fit cursor-pointer items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="h-4.5 w-4.5 rounded-chip border-line-strong accent-[var(--color-brand)]"
                    />
                    <span className="text-sm text-ink-muted">Remember me</span>
                  </label>

                  <Button type="submit" size="lg" loading={loading} className="w-full">
                    {loading ? "Signing in…" : "Sign in"}
                  </Button>
                </>
              )}
            </form>
          )}

          <p className="mt-8 flex items-center justify-center gap-1.5 text-xs text-ink-subtle">
            <Icon name="lock" size={14} />
            Restricted to authorized platform operators
          </p>
        </div>
      </div>
    </div>
  );
}
