import { getTenantFromHostname } from "../utils/tenant.js";

function redirectToPlainLocalhost() {
  localStorage.removeItem("skillara_admin_tenant");
  const port = window.location.port || "5174";
  const path = window.location.pathname + window.location.search + window.location.hash;
  window.location.replace(`http://localhost:${port}${path.startsWith("/login") ? path : "/login"}`);
}

/** Super admin panel must use plain localhost — not tenant subdomains. */
export default function SuperAdminHostGuard({ children }) {
  const sub = getTenantFromHostname();
  if (sub) {
    redirectToPlainLocalhost();
    return null;
  }
  return children;
}
