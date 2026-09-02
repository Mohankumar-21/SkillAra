const LOGO_SRC = "/logo.png";

function BrandImage({ className, alt = "" }) {
  return (
    <img
      src={LOGO_SRC}
      alt={alt}
      aria-hidden={alt ? undefined : "true"}
      className={`shrink-0 object-contain ${className}`.trim()}
    />
  );
}

export function SkillAraMark({ className = "h-6 w-6", alt = "" }) {
  return <BrandImage className={className} alt={alt} />;
}

export function SkillAraLogo({ className = "h-9 w-9", alt = "" }) {
  return <BrandImage className={className} alt={alt} />;
}

export function SkillAraWordmark({ className = "text-sm font-semibold text-ink" }) {
  return <span className={className}>SkillAra</span>;
}

export function SkillAraSidebarBrand({ subtitle = "Super Admin" }) {
  return (
    <>
      <SkillAraMark className="h-9 w-9" />
      <div className="min-w-0">
        <SkillAraWordmark className="block truncate text-sm font-semibold text-ink" />
        <p className="truncate text-xs text-ink-subtle">{subtitle}</p>
      </div>
    </>
  );
}

export function PoweredBySkillAra() {
  return (
    <div className="flex flex-col items-center justify-center rounded-control bg-surface-sunken px-3 py-2.5 text-center">
      <span className="text-[11px] text-ink-subtle">Powered by</span>
      <div className="mt-1 flex items-center justify-center gap-2">
        <SkillAraMark className="h-4.5 w-4.5" />
        <SkillAraWordmark className="text-xs font-semibold text-ink-muted" />
      </div>
    </div>
  );
}
