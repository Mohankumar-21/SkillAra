import { useRef, useState } from "react";
import { prepareLogoFile } from "../../utils/prepareLogoFile.js";

export default function FileUpload({ label, hint, accept = "image/*", value, onChange, previewClass = "h-16 w-16" }) {
  const inputRef = useRef(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError("");
    setBusy(true);
    try {
      const prepared = await prepareLogoFile(file);
      onChange(prepared);
    } catch (err) {
      setError(err?.message || "Could not process that image.");
      onChange(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <p className="mb-1.5 text-sm font-medium text-ink-muted">{label}</p>
      <div
        role="button"
        tabIndex={0}
        onClick={() => !busy && inputRef.current?.click()}
        onKeyDown={(e) => e.key === "Enter" && !busy && inputRef.current?.click()}
        className="flex cursor-pointer items-center gap-4 rounded-surface border-2 border-dashed border-line bg-surface-sunken/50 p-4 transition hover:border-brand hover:bg-brand-subtle/30"
      >
        {value?.preview ? (
          <img src={value.preview} alt="" className={`${previewClass} rounded-control object-cover shadow-sm`} />
        ) : (
          <div className={`flex ${previewClass} items-center justify-center rounded-control bg-surface-sunken text-ink-subtle`}>
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-ink-muted">
            {busy ? "Processing image…" : value?.name ? value.name : "Click to upload or drag and drop"}
          </p>
          {hint && <p className="mt-0.5 text-xs text-ink-subtle">{hint}</p>}
        </div>
        {value && !busy && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setError("");
              onChange(null);
            }}
            className="rounded-control px-2 py-1 text-xs text-ink-subtle hover:bg-surface hover:text-danger"
          >
            Remove
          </button>
        )}
      </div>
      {error && (
        <p className="mt-1.5 text-xs text-danger" role="alert">
          {error}
        </p>
      )}
      <input ref={inputRef} type="file" accept={accept} className="hidden" onChange={handleFile} />
    </div>
  );
}
