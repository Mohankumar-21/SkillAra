import { useEffect, useId, useRef, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import Icon from "./ui/Icon.jsx";

/**
 * Header account menu.
 *
 * Logout lives here rather than in the sidebar so a destructive action is
 * spatially separated from navigation (`destructive-nav-separation`), and it is
 * visually separated from the rest of the menu by a divider and the danger colour.
 *
 * Escape closes and returns focus to the trigger; a click outside closes.
 */
export default function UserMenu() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return undefined;

    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    const onPointer = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false);
    };

    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onPointer);
    };
  }, [open]);

  if (!user) return null;

  const name = user.name || user.email;
  const initial = (user.name?.[0] || user.email?.[0] || "?").toUpperCase();

  return (
    <div className="relative" ref={rootRef}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        className="flex min-h-9 items-center gap-2 rounded-control border border-transparent px-2 py-1 text-left transition-colors duration-200 ease-standard hover:border-line hover:bg-surface-sunken"
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-brand-border bg-brand-subtle text-xs font-semibold text-brand-hover">
          {user.profilePhoto ? (
            <img src={user.profilePhoto} alt="" className="h-full w-full object-cover" />
          ) : (
            initial
          )}
        </span>
        <span className="hidden min-w-0 sm:block">
          <span className="block max-w-[12rem] truncate text-sm font-semibold text-ink">
            {name}
          </span>
          <span className="block text-xs text-ink-subtle">Super Admin</span>
        </span>
        <Icon name="chevronDown" size={14} className="text-ink-subtle" />
      </button>

      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label="Account"
          className="absolute right-0 top-[calc(100%+0.5rem)] z-30 w-64 overflow-hidden rounded-surface border border-line bg-surface p-1.5 shadow-pop"
        >
          <div className="border-b border-line px-3 pb-3 pt-2">
            <p className="truncate text-sm font-semibold text-ink">{name}</p>
            <p className="break-token mt-0.5 text-xs text-ink-subtle">{user.email}</p>
          </div>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              logout();
            }}
            className="mt-1.5 flex min-h-10 w-full items-center gap-2.5 rounded-control px-3 text-sm font-medium text-danger transition-colors duration-200 ease-standard hover:bg-danger-subtle"
          >
            <Icon name="logout" size={16} />
            Log out
          </button>
        </div>
      )}
    </div>
  );
}
