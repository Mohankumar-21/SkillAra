/** Skip auth gates — for UI-only development without a backend. */
export function isUiPreview() {
  return import.meta.env.VITE_UI_PREVIEW === "true";
}
