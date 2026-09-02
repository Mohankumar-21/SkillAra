import { useId, useState } from "react";
import { useToast } from "../components/ui/Toast.jsx";
import Icon from "../components/ui/Icon.jsx";
import {
  Button,
  Card,
  Field,
  PageHeader,
  SectionHeading,
  Select,
  Textarea,
} from "../components/ui/primitives.jsx";
import { INPUT } from "../components/ui/styles.js";

const DEFAULT_PROMPT =
  "You are a supportive and expert AI programming tutor inside the SkillAra portal. " +
  "Guide learners step by step towards correct, clean code. Do not give a direct solution " +
  "until they have tried three times. Encourage good practice.";

/**
 * Provider model lists. Anthropic IDs are the current Claude 5 family — the
 * previous list still offered retired `claude-3-5-*` IDs.
 */
const PROVIDERS = [
  {
    id: "gemini",
    name: "Google Gemini",
    desc: "Multimodal, high throughput",
    models: ["gemini-1.5-pro", "gemini-1.5-flash"],
  },
  {
    id: "openai",
    name: "OpenAI GPT",
    desc: "GPT-4o with structured JSON",
    models: ["gpt-4o", "gpt-4o-mini", "gpt-4-turbo"],
  },
  {
    id: "anthropic",
    name: "Anthropic Claude",
    desc: "Strongest reasoning for tutoring",
    models: ["claude-opus-5", "claude-sonnet-5", "claude-haiku-4-5"],
  },
];

/** Range input with its value announced alongside the label. */
function Slider({ label, value, min, max, step, onChange, hint, format = (v) => v }) {
  const id = useId();
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-[0.8125rem] font-medium text-ink-muted">
          {label}
        </label>
        <output htmlFor={id} className="tabular font-mono text-sm font-semibold text-ink">
          {format(value)}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={onChange}
        aria-describedby={hint ? `${id}-hint` : undefined}
        className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-surface-sunken accent-[var(--color-brand)]"
      />
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-ink-subtle">
          {hint}
        </p>
      )}
    </div>
  );
}

export default function AISystem() {
  const { toast } = useToast();
  const apiKeyId = useId();

  const [provider, setProvider] = useState("anthropic");
  const [apiKey, setApiKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [model, setModel] = useState("claude-opus-5");
  const [systemPrompt, setSystemPrompt] = useState(DEFAULT_PROMPT);

  const [temperature, setTemperature] = useState(0.7);
  const [maxTokens, setMaxTokens] = useState(2048);
  const [topP, setTopP] = useState(0.9);
  const [saving, setSaving] = useState(false);

  const activeProvider = PROVIDERS.find((p) => p.id === provider) ?? PROVIDERS[0];

  const spend = 142.45;
  const cap = 500;
  const spendPct = Math.round((spend / cap) * 100);

  const handleSave = (e) => {
    e.preventDefault();
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      toast("AI configuration saved.", "success");
    }, 500);
  };

  return (
    <div className="max-w-4xl">
      <PageHeader
        title="AI and system"
        description="Model provider, tutor system prompt and monthly token budget."
      />

      <div
        role="status"
        className="mb-6 flex items-start gap-2.5 rounded-surface border border-warning-border bg-warning-subtle p-3 text-sm text-warning"
      >
        <Icon name="warning" size={16} className="mt-0.5 shrink-0" />
        <p>
          <span className="font-semibold">Not yet connected.</span> Saving here does not persist —
          there is no AI configuration endpoint on the server yet.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6" noValidate>
        <Card className="p-5">
          <SectionHeading>Provider</SectionHeading>

          {/* Selection is carried by the border, a check icon and aria-pressed —
              not by giving each provider its own decorative hue. */}
          <div className="grid gap-3 sm:grid-cols-3">
            {PROVIDERS.map((p) => {
              const selected = provider === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    setProvider(p.id);
                    setModel(p.models[0]);
                  }}
                  className={`flex flex-col rounded-surface border p-4 text-left transition-[border-color,box-shadow] duration-200 ease-standard ${
                    selected
                      ? "border-brand bg-brand-subtle ring-[3px] ring-brand-muted"
                      : "border-line bg-surface hover:border-line-strong"
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    {selected && <Icon name="check" size={15} className="text-brand" />}
                    <span className="font-semibold text-ink">{p.name}</span>
                  </span>
                  <span className="mt-1 text-xs text-ink-subtle">{p.desc}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <Field
              label="API key"
              htmlFor={apiKeyId}
              hint="Leave blank to keep the stored key."
            >
              <div className="relative">
                <input
                  id={apiKeyId}
                  type={showKey ? "text" : "password"}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  autoComplete="off"
                  spellCheck="false"
                  aria-describedby={`${apiKeyId}-hint`}
                  className={`${INPUT} pr-20 font-mono`}
                />
                <button
                  type="button"
                  onClick={() => setShowKey((v) => !v)}
                  aria-pressed={showKey}
                  className="absolute right-2 top-1/2 inline-flex min-h-8 -translate-y-1/2 items-center rounded-control px-2 text-xs font-semibold text-ink-muted transition-colors duration-150 ease-standard hover:bg-surface-sunken hover:text-ink"
                >
                  {showKey ? "Hide" : "Show"}
                  <span className="sr-only"> API key</span>
                </button>
              </div>
            </Field>

            <Select
              label="Model"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              options={activeProvider.models.map((m) => ({ value: m, label: m }))}
              hint={`Available on ${activeProvider.name}.`}
            />
          </div>
        </Card>

        <Card className="p-5">
          <SectionHeading
            actions={
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSystemPrompt(DEFAULT_PROMPT)}
              >
                <Icon name="refresh" size={14} />
                Reset to default
              </Button>
            }
          >
            Tutor system prompt
          </SectionHeading>

          <Textarea
            required
            rows={5}
            value={systemPrompt}
            onChange={(e) => setSystemPrompt(e.target.value)}
            className="font-mono"
            hint="Prepended to every AI tutoring conversation, in every organization."
          />
        </Card>

        <div className="grid gap-6 sm:grid-cols-2">
          <Card className="p-5">
            <SectionHeading>Model parameters</SectionHeading>
            <div className="space-y-5">
              <Slider
                label="Temperature"
                value={temperature}
                min="0"
                max="1"
                step="0.1"
                onChange={(e) => setTemperature(parseFloat(e.target.value))}
                format={(v) => v.toFixed(1)}
                hint="Lower is more predictable, higher is more varied."
              />
              <Slider
                label="Max tokens"
                value={maxTokens}
                min="512"
                max="4096"
                step="256"
                onChange={(e) => setMaxTokens(parseInt(e.target.value, 10))}
                format={(v) => v.toLocaleString()}
              />
              <Slider
                label="Top-P"
                value={topP}
                min="0.5"
                max="1"
                step="0.05"
                onChange={(e) => setTopP(parseFloat(e.target.value))}
                format={(v) => v.toFixed(2)}
              />
            </div>
          </Card>

          <Card className="flex flex-col p-5">
            <SectionHeading>Monthly spend cap</SectionHeading>

            <div className="flex-1 space-y-3">
              <div className="flex items-baseline justify-between text-sm">
                <span className="text-ink-muted">Used this month</span>
                <span className="tabular font-semibold text-ink">
                  ${spend.toFixed(2)} / ${cap.toFixed(2)}
                </span>
              </div>

              <div
                className="h-2 w-full overflow-hidden rounded-full bg-surface-sunken"
                role="progressbar"
                aria-valuenow={spendPct}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Spend cap used"
              >
                <div
                  className={`h-full rounded-full ${spendPct >= 90 ? "bg-danger" : spendPct >= 70 ? "bg-warning" : "bg-success"}`}
                  style={{ width: `${spendPct}%` }}
                />
              </div>

              <p className="text-xs text-ink-subtle">
                <span className="tabular">{spendPct}%</span> of the cap used.
              </p>
            </div>

            <Button
              variant="secondary"
              className="mt-4 w-full"
              onClick={() => toast("Budget cap raised to $1,000.", "success")}
            >
              Increase cap
            </Button>
          </Card>
        </div>

        <div className="flex justify-end pt-1">
          <Button type="submit" size="lg" loading={saving}>
            {saving ? "Saving…" : "Save configuration"}
          </Button>
        </div>
      </form>
    </div>
  );
}
