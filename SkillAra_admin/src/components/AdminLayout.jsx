import { useEffect, useRef, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar, { useSidebarCollapsed } from "./Sidebar.jsx";
import UserMenu from "./UserMenu.jsx";
import Icon from "./ui/Icon.jsx";
import Breadcrumb from "./ui/Breadcrumb.jsx";
import { useDocumentTitle } from "../hooks/useDocumentTitle.js";

const PAGE_TITLES = {
  "/": "Dashboard",
  "/tenants": "Organizations",
  "/tenants/new": "New organization",
  "/billing": "Billing and plans",
  "/organization-types": "Organization types",
  "/roles": "Roles and permissions",
  "/ownership-transfers": "Ownership transfers",
  "/analytics": "Analytics",
  "/ai-system": "AI and system",
  "/settings": "Settings",
};

/**
 * Breadcrumbs appear only where the hierarchy is genuinely three levels deep
 * (`breadcrumb-web`). Top-level pages show their title alone.
 */
function crumbsFor(pathname) {
  if (pathname === "/tenants/new") {
    return [
      { label: "Organizations", to: "/tenants" },
      { label: "New organization" },
    ];
  }
  if (pathname.startsWith("/tenants/") && pathname.endsWith("/edit")) {
    return [
      { label: "Organizations", to: "/tenants" },
      { label: "Edit organization" },
    ];
  }
  return null;
}

function titleFor(pathname) {
  if (PAGE_TITLES[pathname]) return PAGE_TITLES[pathname];
  if (pathname.startsWith("/tenants/")) return "Organization";
  return "Admin";
}

export default function AdminLayout() {
  useDocumentTitle("SkillAra Admin Panel");
  const { pathname } = useLocation();
  const [collapsed, toggleCollapsed] = useSidebarCollapsed();
  const [mobileOpen, setMobileOpen] = useState(false);
  const mainRef = useRef(null);

  const pageTitle = titleFor(pathname);
  const crumbs = crumbsFor(pathname);

  /* Move focus to the main region after a route change so screen reader users
     land on the new content rather than back at the top of the document
     (`focus-on-route-change`). */
  useEffect(() => {
    mainRef.current?.focus();
  }, [pathname]);

  /* The shell owns scrolling: <main> is the only scroll container. Locking the
     body while the shell is mounted guarantees a single scrollbar no matter
     what a page renders, and is restored on unmount so the login route (which
     is a normal scrolling document) is unaffected. */
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  return (
    <div className="flex h-full overflow-hidden bg-canvas">
      <a
        href="#main-content"
        className="sr-only z-[100] focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:rounded-control focus:bg-brand focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-brand-fg"
      >
        Skip to main content
      </a>

      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={toggleCollapsed}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <header className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-line bg-surface px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-control border border-line bg-surface text-ink-muted transition-colors duration-200 ease-standard hover:bg-surface-sunken hover:text-ink lg:hidden"
            >
              <Icon name="menu" size={18} />
            </button>

            <div className="min-w-0">
              {crumbs ? (
                <Breadcrumb items={crumbs} />
              ) : (
                <p className="truncate text-sm font-semibold text-ink">{pageTitle}</p>
              )}
            </div>
          </div>

          <UserMenu />
        </header>

        <main
          id="main-content"
          ref={mainRef}
          tabIndex={-1}
          className="min-h-0 flex-1 overflow-y-auto p-4 focus:outline-none sm:p-6 lg:p-8"
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}
