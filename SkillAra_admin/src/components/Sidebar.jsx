import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useTenantBranding } from "../hooks/useTenantBranding.js";
import { getRoleLabel } from "../utils/roles.js";
import { PoweredBySkillAra, SkillAraSidebarBrand } from "./SkillAraBrand.jsx";

const SUPER_NAV = [
  {
    section: "Overview",
    items: [{ to: "/", label: "Dashboard", icon: "▦", end: true }],
  },
  {
    section: "Tenants",
    items: [
      { to: "/tenants", label: "Organizations", icon: "🏢" },
      { to: "/billing", label: "Billing and plans", icon: "💳" },
    ],
  },
  {
    section: "Platform",
    items: [
      { to: "/organization-types", label: "Organization types", icon: "🏷️" },
      { to: "/platform/users", label: "Users", icon: "👥" },
      { to: "/roles", label: "Roles and permissions", icon: "🛡️" },
      { to: "/ownership-transfers", label: "Ownership transfers", icon: "🔄" },
      { to: "/moderation", label: "Moderation", icon: "💬" },
    ],
  },
  {
    section: "System",
    items: [
      { to: "/analytics", label: "Analytics", icon: "📊" },
      { to: "/ai-system", label: "AI and system", icon: "🤖" },
      { to: "/settings", label: "Settings", icon: "⚙️" },
    ],
  },
];

const TENANT_NAV = [
  {
    section: "Overview",
    items: [{ to: "/", label: "Dashboard", icon: "▦", end: true }],
  },
  {
    section: "People",
    items: [
      { to: "/users", label: "Users", icon: "👥" },
      { to: "/roles", label: "Roles & permissions", icon: "🛡️" },
    ],
  },
  {
    section: "Account",
    items: [{ to: "/profile", label: "My profile", icon: "👤" }],
  },
];

function navClass({ isActive }) {
  return isActive ? "admin-nav-link admin-nav-link-active" : "admin-nav-link admin-nav-link-idle";
}

function BrandMark({ superAdmin, tenantName, logoUrl, primaryColor, roleLabel }) {
  if (superAdmin) {
    return <SkillAraSidebarBrand subtitle="Super Admin" />;
  }

  if (logoUrl) {
    return (
      <>
        <img src={logoUrl} alt="" className="h-9 w-9 shrink-0 rounded-lg object-cover ring-1 ring-slate-200" />
        <div className="min-w-0">
          <p className="truncate font-semibold text-slate-900">{tenantName}</p>
          <p className="truncate text-xs text-slate-500">{roleLabel}</p>
        </div>
      </>
    );
  }

  return (
    <>
      <span
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm font-bold text-white"
        style={{ backgroundColor: primaryColor }}
      >
        {tenantName?.[0]?.toUpperCase() || "O"}
      </span>
      <div className="min-w-0">
        <p className="truncate font-semibold text-slate-900">{tenantName}</p>
        <p className="truncate text-xs text-slate-500">{roleLabel}</p>
      </div>
    </>
  );
}

export default function Sidebar() {
  const { superAdmin, user } = useAuth();
  const { tenantName, logoUrl, primaryColor } = useTenantBranding();
  const sections = superAdmin ? SUPER_NAV : TENANT_NAV;
  const roleLabel = superAdmin ? "Super Admin" : getRoleLabel(user?.role);

  return (
    <aside className="admin-sidebar flex w-60 shrink-0 flex-col">
      <div className="admin-sidebar-brand">
        <div className="flex w-full items-center gap-3">
          <BrandMark
            superAdmin={superAdmin}
            tenantName={tenantName}
            logoUrl={logoUrl}
            primaryColor={primaryColor}
            roleLabel={roleLabel}
          />
        </div>
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
        {sections.map((group) => (
          <div key={group.section}>
            <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              {group.section}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => (
                <NavLink key={item.to} to={item.to} end={item.end} className={navClass}>
                  <span className="text-base opacity-80">{item.icon}</span>
                  {item.label}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      {!superAdmin && (
        <div className="shrink-0 border-t border-slate-200 px-5 py-4">
          <PoweredBySkillAra />
        </div>
      )}
    </aside>
  );
}
