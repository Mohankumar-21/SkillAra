export default function SlidePanel({
  open,
  onClose,
  children,
  width = "w-full max-w-6xl",
  ariaLabel = "Panel",
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        type="button"
        className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-label="Close panel"
      />
      <aside
        className={`relative flex h-full ${width} animate-slide-in-right flex-col bg-white shadow-2xl`}
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel}
      >
        {children}
      </aside>
    </div>
  );
}
