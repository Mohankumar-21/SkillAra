import Icon from "../ui/Icon.jsx";
import { SkillAraMark } from "../SkillAraBrand.jsx";

const CAPABILITIES = [
  {
    icon: "organizations",
    title: "Organizations",
    desc: "Provision academies, subdomains and owner accounts",
  },
  {
    icon: "billing",
    title: "Plans and billing",
    desc: "Assign tiers and track every subscription",
  },
  {
    icon: "roles",
    title: "Roles and permissions",
    desc: "Define what each role can reach, per tenant",
  },
  {
    icon: "analytics",
    title: "Platform analytics",
    desc: "Usage and growth across every institute",
  },
];

/**
 * Brand panel beside the sign-in form. Decorative and hidden below `lg` — it
 * carries nothing the form needs.
 *
 * Contrast: the panel sits on brand-active (#134E4A, 9.34:1 vs white) with a
 * soft brand-hover wash, so white text and white/75 secondary text both clear
 * 4.5:1 anywhere on it.
 */
/**
 * Education motif: a sparse knowledge graph (connected learners/topics) over
 * concentric progress arcs (a course advancing). Purely decorative, static, and
 * low-contrast so it never competes with the copy — no animation, per
 * `excessive-motion`, and nothing here needs to be perceivable.
 */
function AcademicBackdrop() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className="pointer-events-none absolute inset-0 h-full w-full"
      viewBox="0 0 600 800"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
    >
      {/* Progress arcs, centred beyond the bottom-left corner. */}
      <g stroke="#ffffff" strokeOpacity="0.09" strokeWidth="1.25">
        <circle cx="40" cy="760" r="190" />
        <circle cx="40" cy="760" r="290" />
        <circle cx="40" cy="760" r="390" />
        <circle cx="40" cy="760" r="490" />
      </g>

      {/* Knowledge graph. */}
      <g stroke="#ffffff" strokeOpacity="0.16" strokeWidth="1">
        <path d="M470 90 L540 170" />
        <path d="M470 90 L392 156" />
        <path d="M392 156 L540 170" />
        <path d="M392 156 L438 252" />
        <path d="M540 170 L438 252" />
        <path d="M438 252 L520 320" />
      </g>
      <g fill="#ffffff" fillOpacity="0.28">
        <circle cx="470" cy="90" r="4.5" />
        <circle cx="540" cy="170" r="3" />
        <circle cx="392" cy="156" r="3" />
        <circle cx="438" cy="252" r="4.5" />
        <circle cx="520" cy="320" r="3" />
      </g>
    </svg>
  );
}

export default function AdminLoginShowcase() {
  return (
    <div
      className="relative hidden flex-col justify-between overflow-hidden px-12 py-10 lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-[52%] xl:w-[55%]"
      style={{
        backgroundColor: "var(--color-brand-active)",
        backgroundImage:
          "radial-gradient(115% 85% at 108% -10%, var(--color-brand-hover) 0%, transparent 62%), " +
          "radial-gradient(75% 55% at -10% 110%, rgba(13,148,136,0.30) 0%, transparent 58%)",
      }}
    >
      <AcademicBackdrop />

      <div className="relative flex shrink-0 items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-control bg-white text-brand-active">
          <SkillAraMark className="h-5 w-5" />
        </span>
        <span className="text-lg font-bold tracking-tight text-white">SkillAra</span>
        <span className="rounded-chip border border-white/25 px-2 py-0.5 text-xs font-medium text-white/90">
          Super Admin
        </span>
      </div>

      {/* Headline and capabilities centre together in the space between the
          brand row and the footnote, so neither end ever collapses. */}
      <div className="relative flex flex-1 flex-col justify-center py-10">
        <div className="max-w-lg">
          <h2 className="text-[2.25rem] font-bold leading-[1.12] tracking-tight text-white xl:text-[2.6rem]">
            Every academy,
            <br />
            one control tower.
          </h2>

          <p className="mt-4 max-w-md text-base leading-relaxed text-white/75 xl:text-lg">
            The operator console behind SkillAra — where every institute on the platform is
            created, configured and kept running.
          </p>
        </div>

        <ul className="mt-10 grid gap-3 sm:grid-cols-2">
          {CAPABILITIES.map((c) => (
            <li
              key={c.title}
              className="rounded-surface border border-white/15 bg-white/[0.06] p-4"
            >
              <div className="flex items-center gap-2.5">
                <Icon name={c.icon} size={18} className="text-white/70" />
                <p className="text-[0.9375rem] font-semibold text-white">{c.title}</p>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-white/70">{c.desc}</p>
            </li>
          ))}
        </ul>
      </div>

      <p className="relative shrink-0 text-xs font-medium tracking-wide text-white/70">
        Multi-tenant learning platform · Data isolated per organization
      </p>
    </div>
  );
}
