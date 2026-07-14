export const PERMISSION_MODULES = [
  { id: "dashboard", label: "Dashboard", actions: ["view", "export"] },
  {
    id: "tenant-management",
    label: "Tenant Management",
    actions: ["view", "create", "update", "delete", "suspend", "activate", "approve", "reset", "manage", "configure"],
  },
  { id: "platform-users", label: "Platform Users", actions: ["view", "create", "update", "delete", "suspend", "activate", "assign"] },
  { id: "subscription-plans", label: "Subscription Plans", actions: ["view", "create", "update", "delete", "enable", "disable"] },
  { id: "subscriptions", label: "Subscriptions", actions: ["view", "create", "update", "suspend", "activate", "approve"] },
  { id: "payments", label: "Payments", actions: ["view", "export", "approve", "manage"] },
  { id: "invoices", label: "Invoices", actions: ["view", "create", "export", "approve"] },
  { id: "reports", label: "Reports", actions: ["view", "export", "configure"] },
  { id: "analytics", label: "Analytics", actions: ["view", "export", "configure"] },
  { id: "support-tickets", label: "Support Tickets", actions: ["view", "create", "update", "assign", "manage"] },
  { id: "notifications", label: "Notifications", actions: ["view", "create", "update", "configure"] },
  { id: "audit-logs", label: "Audit Logs", actions: ["view", "export"] },
  { id: "ai-management", label: "AI Management", actions: ["view", "configure", "manage", "enable", "disable"] },
  { id: "feature-flags", label: "Feature Flags", actions: ["view", "create", "update", "enable", "disable"] },
  { id: "security", label: "Security", actions: ["view", "configure", "manage"] },
  { id: "platform-settings", label: "Platform Settings", actions: ["view", "update", "configure"] },
  { id: "smtp", label: "SMTP", actions: ["view", "configure", "manage"] },
  { id: "storage", label: "Storage", actions: ["view", "configure", "manage"] },
  { id: "oauth", label: "OAuth", actions: ["view", "configure", "manage"] },
  { id: "custom-domains", label: "Custom Domains", actions: ["view", "create", "update", "delete", "approve"] },
  { id: "email-templates", label: "Email Templates", actions: ["view", "create", "update", "delete"] },
  { id: "role-management", label: "Role Management", actions: ["view", "create", "update", "delete", "clone", "assign"] },
  { id: "permission-management", label: "Permission Management", actions: ["view", "configure", "manage"] },
  { id: "system-configuration", label: "System Configuration", actions: ["view", "update", "configure"] },
  { id: "api-keys", label: "API Keys", actions: ["view", "create", "delete", "reset"] },
  { id: "maintenance-mode", label: "Maintenance Mode", actions: ["view", "enable", "disable", "configure"] },
];

export function countPermissions(permissions = {}) {
  return Object.values(permissions).reduce((sum, actions) => sum + (actions?.length || 0), 0);
}

function fullPermissions() {
  const perms = {};
  PERMISSION_MODULES.forEach((m) => {
    perms[m.id] = [...m.actions];
  });
  return perms;
}

function readOnlyPermissions() {
  const perms = {};
  PERMISSION_MODULES.forEach((m) => {
    if (m.actions.includes("view")) perms[m.id] = ["view"];
  });
  return perms;
}

export const SYSTEM_ROLES_SEED = [
  { id: "sys-super-admin", name: "Super Admin", description: "Full platform access", roleType: "system", status: "active", createdBy: "System", createdAt: "2025-01-01T00:00:00.000Z", updatedAt: "2026-07-01T00:00:00.000Z", usersAssigned: 1, permissions: fullPermissions(), protected: true },
  { id: "sys-platform-admin", name: "Platform Admin", description: "Manage tenants and platform users", roleType: "system", status: "active", createdBy: "System", createdAt: "2025-01-01T00:00:00.000Z", updatedAt: "2026-07-01T00:00:00.000Z", usersAssigned: 2, permissions: { ...readOnlyPermissions(), "tenant-management": ["view", "create", "update", "suspend", "activate", "manage"], "platform-users": ["view", "create", "update", "assign"] }, protected: true },
  { id: "sys-finance-admin", name: "Finance Admin", description: "Billing and payments", roleType: "system", status: "active", createdBy: "System", createdAt: "2025-01-01T00:00:00.000Z", updatedAt: "2026-07-01T00:00:00.000Z", usersAssigned: 1, permissions: { dashboard: ["view"], payments: ["view", "export", "approve"], invoices: ["view", "export"], subscriptions: ["view", "update"] }, protected: true },
  { id: "sys-support-admin", name: "Support Admin", description: "Support tickets and notifications", roleType: "system", status: "active", createdBy: "System", createdAt: "2025-01-01T00:00:00.000Z", updatedAt: "2026-07-01T00:00:00.000Z", usersAssigned: 3, permissions: { dashboard: ["view"], "support-tickets": ["view", "create", "update", "assign", "manage"], notifications: ["view", "create"] }, protected: true },
  { id: "sys-security-admin", name: "Security Admin", description: "Security and audit", roleType: "system", status: "active", createdBy: "System", createdAt: "2025-01-01T00:00:00.000Z", updatedAt: "2026-07-01T00:00:00.000Z", usersAssigned: 1, permissions: { security: ["view", "configure", "manage"], "audit-logs": ["view", "export"], "api-keys": ["view", "create", "delete"] }, protected: true },
  { id: "sys-ai-admin", name: "AI Admin", description: "AI management", roleType: "system", status: "active", createdBy: "System", createdAt: "2025-01-01T00:00:00.000Z", updatedAt: "2026-07-01T00:00:00.000Z", usersAssigned: 1, permissions: { "ai-management": ["view", "configure", "manage", "enable", "disable"], analytics: ["view", "export"] }, protected: true },
  { id: "sys-moderator", name: "Moderator", description: "User moderation", roleType: "system", status: "active", createdBy: "System", createdAt: "2025-01-01T00:00:00.000Z", updatedAt: "2026-07-01T00:00:00.000Z", usersAssigned: 2, permissions: { dashboard: ["view"], "platform-users": ["view", "suspend", "activate"], "support-tickets": ["view", "update"] }, protected: true },
  { id: "sys-auditor", name: "Auditor", description: "Compliance read access", roleType: "system", status: "active", createdBy: "System", createdAt: "2025-01-01T00:00:00.000Z", updatedAt: "2026-07-01T00:00:00.000Z", usersAssigned: 1, permissions: { ...readOnlyPermissions(), "audit-logs": ["view", "export"], reports: ["view", "export"] }, protected: true },
  { id: "sys-read-only", name: "Read Only", description: "View-only platform access", roleType: "system", status: "active", createdBy: "System", createdAt: "2025-01-01T00:00:00.000Z", updatedAt: "2026-07-01T00:00:00.000Z", usersAssigned: 0, permissions: readOnlyPermissions(), protected: true },
];

export const MOCK_PLATFORM_USERS = [
  { id: "u1", name: "Super Admin", email: "superadmin@skillara.com", status: "active", lastLogin: "2026-07-09T10:00:00.000Z", roleId: "sys-super-admin" },
  { id: "u2", name: "Platform Ops", email: "platform@skillara.com", status: "active", lastLogin: "2026-07-08T14:30:00.000Z", roleId: "sys-platform-admin" },
  { id: "u3", name: "Finance Lead", email: "finance@skillara.com", status: "active", lastLogin: "2026-07-07T09:15:00.000Z", roleId: "sys-finance-admin" },
];

export const STORAGE_KEY = "skillara_platform_roles_v1";
