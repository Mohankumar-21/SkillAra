import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import Icon from "./ui/Icon.jsx";
import { SkillAraSidebarBrand, SkillAraLogo } from "./SkillAraBrand.jsx";

const STORAGE_KEY = "skillara-platform-admin-sidebar-collapsed";

/**
 * Platform navigation. This console is super-admin only (AuthContext pins
 * `superAdmin` to true), so there is a single nav tree.
 *
 * Destructive actions do not live here — logout sits in the header user menu,
 * spatially separated from navigation (`destructive-nav-separation`).
 */
const NAV = [
  {
    section: "Overview",
    items: [{ to: "/", label: "Dashboard", icon: "dashboard", end: true }],
  },
  {
    section: "Tenants",
    items: [
      { to: "/tenants", label: "Organizations", icon: "organizations" },
      { to: "/billing", label: "Billing and plans", icon: "billing" },
    ],
  },
  {
    section: "Platform",
    items: [
      { to: "/organization-types", label: "Organization types", icon: "tag" },
      { to: "/roles", label: "Roles and permissions", icon: "roles" },
      { to: "/ownership-transfers", label: "Ownership transfers", icon: "transfers" },
    ],
  },
  {
    section: "System",
    items: [
      { to: "/analytics", label: "Analytics", icon: "analytics" },
      { to: "/ai-system", label: "AI and system", icon: "system" },
      { to: "/settings", label: "Settings", icon: "settings" },
    ],
  },
];

function NavItem({ item, compact, onNavigate }) {
  return (
    <NavLink
      to={item.to}
      end={item.end}
      onClick={onNavigate}
      title={compact ? item.label : undefined}
      className={({ isActive }) =>
        [
          "group relative flex min-h-10 items-center rounded-control border text-sm",
          "transition-colors duration-200 ease-standard",
          compact ? "justify-center px-2" : "gap-3 px-3",
          isActive
            ? "border-brand-border bg-brand-subtle font-semibold text-brand-hover"
            : "border-transparent text-ink-muted hover:bg-surface-sunken hover:text-ink",
        ].join(" ")
      }
    >
      {({ isActive }) => (
        <>
          {/* Active marker is a shape as well as a colour, so state does not
              depend on hue alone (`color-not-only`). */}
          {isActive && (
            <span
              aria-hidden="true"
              className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full bg-brand"
            />
          )}
          <Icon name={item.icon} size={18} />
          {/* The label stays in the accessibility tree when collapsed, so the
              link never becomes an unnamed icon (`nav-label-icon`). */}
          <span className={compact ? "sr-only" : "truncate"}>{item.label}</span>
          {isActive && <span className="sr-only">(current page)</span>}
        </>
      )}
    </NavLink>
  );
}

export default function Sidebar({
  collapsed = false,
  onToggleCollapse,
  mobileOpen = false,
  onCloseMobile,
}) {
  const compact = collapsed && !mobileOpen;

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onCloseMobile?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen, onCloseMobile]);

  const asideClass = [
    "z-50 flex h-full min-h-0 shrink-0 flex-col border-r border-line bg-surface",
    "fixed inset-y-0 left-0 lg:static",
    compact ? "w-20" : "w-64 sm:w-[17rem]",
    mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
    "transition-transform duration-200 ease-standard lg:transition-[width]",
  ].join(" ");

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-ink/40 lg:hidden"
          aria-label="Close menu"
          onClick={onCloseMobile}
        />
      )}

      <aside className={asideClass} aria-label="Platform navigation">
        <div
          className={`flex h-16 shrink-0 items-center gap-2 border-b border-line ${
            compact ? "justify-center px-2" : "justify-between px-3"
          }`}
        >
          {compact ? (
            <SkillAraLogo className="h-9 w-9" alt="SkillAra" />
          ) : (
            <div className="flex min-w-0 items-center gap-3">
              <SkillAraSidebarBrand subtitle="Super Admin" />
            </div>
          )}
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!collapsed}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={`h-9 w-9 shrink-0 items-center justify-center rounded-control border border-line bg-surface text-ink-muted transition-colors duration-200 ease-standard hover:bg-surface-sunken hover:text-ink ${
              compact ? "hidden" : "hidden lg:inline-flex"
            }`}
          >
            <Icon name="chevronsLeft" size={16} />
          </button>
        </div>

        <nav
          className={`min-h-0 flex-1 space-y-5 overflow-y-auto py-3 ${compact ? "px-2" : "px-3"}`}
          aria-label="Sections"
        >
          {NAV.map((group) => (
            <div key={group.section}>
              {compact ? (
                <hr className="mx-2 mb-2 border-line" aria-hidden="true" />
              ) : (
                <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
                  {group.section}
                </p>
              )}
              <div className="space-y-0.5">
                {group.items.map((item) => (
                  <NavItem
                    key={item.to}
                    item={item}
                    compact={compact}
                    onNavigate={onCloseMobile}
                  />
                ))}
              </div>
            </div>
          ))}
        </nav>

        {compact && (
          <div className="shrink-0 border-t border-line p-2">
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Expand sidebar"
              aria-expanded={false}
              title="Expand sidebar"
              className="hidden h-9 w-full items-center justify-center rounded-control border border-line bg-surface text-ink-muted transition-colors duration-200 ease-standard hover:bg-surface-sunken hover:text-ink lg:inline-flex"
            >
              <Icon name="chevronsRight" size={16} />
            </button>
          </div>
        )}
      </aside>
    </>
  );
}

export function useSidebarCollapsed(storageKey = STORAGE_KEY) {
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(storageKey) === "1";
    } catch {
      return false;
    }
  });

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(storageKey, next ? "1" : "0");
      } catch {
        /* ignore */
      }
      return next;
    });
  };

  return [collapsed, toggleCollapsed];
}
