const RESERVED = new Set(["www", "admin", "api"]);

export function getRootDomain() {
  return (import.meta.env.VITE_ROOT_DOMAIN || "").trim().toLowerCase();
}

export function getTenantFromHostname() {
  const host = window.location.hostname.toLowerCase();
  if (host.endsWith(".localhost")) {
    const sub = host.slice(0, -".localhost".length);
    if (sub && !sub.includes(".") && !RESERVED.has(sub)) return sub;
    return null;
  }
  if (host === "localhost" || host === "127.0.0.1") return null;
  const root = getRootDomain();
  if (root && host.endsWith(`.${root}`)) {
    const sub = host.slice(0, -(root.length + 1)).split(".")[0];
    if (sub && !RESERVED.has(sub)) return sub;
  }
  return null;
}

export function isSuperAdminApp() {
  const host = window.location.hostname.toLowerCase();
  if (host === "admin" || host.startsWith("admin.")) return true;
  if (getTenantFromHostname()) return false;
  if (import.meta.env.DEV && localStorage.getItem("skillara_admin_tenant")) return false;
  return true;
}

/** Subdomain used for tenant API calls — always from URL first. */
export function getActiveTenantSubdomain(devOverride = "") {
  const fromHost = getTenantFromHostname();
  if (fromHost) return fromHost;
  const dev = (devOverride || localStorage.getItem("skillara_admin_tenant") || "").trim().toLowerCase();
  return dev;
}

export function getTenantSubdomain() {
  return getActiveTenantSubdomain();
}

export function setDevTenantSubdomain(sub) {
  if (sub) localStorage.setItem("skillara_admin_tenant", sub.trim().toLowerCase());
  else localStorage.removeItem("skillara_admin_tenant");
}

export function getTenantDisplayHost(sub) {
  const root = getRootDomain();
  if (root) return `${sub}.${root}`;
  return `${sub}.localhost`;
}
