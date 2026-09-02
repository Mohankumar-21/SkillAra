export default function ColorPicker({ label, value, onChange }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-ink-muted">{label}</label>
      <div className="flex items-center gap-3">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-11 w-14 cursor-pointer rounded-surface border border-line bg-surface p-1 shadow-sm"
          aria-label={label}
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 rounded-surface border border-line px-3 py-2.5 font-mono text-sm uppercase text-ink-muted shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand-muted"
        />
        <div
          className="h-11 w-11 shrink-0 rounded-surface shadow-inner ring-1 ring-line-strong"
          style={{ background: value }}
          aria-hidden
        />
      </div>
    </div>
  );
}
