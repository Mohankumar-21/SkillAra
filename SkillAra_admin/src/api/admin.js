import api, { clearAccessToken, getData, refreshAccessToken, setAccessToken } from "./client.js";
import { normalizePlans } from "../components/create-tenant/utils.js";
import { createInflightDedupe } from "../lib/dedupeFetch.js";

function storeAccessToken(data) {
  if (data?.accessToken) setAccessToken(data.accessToken);
}

export async function superAdminLogin(email, password, rememberMe = true) {
  const res = await api.post("/api/superadmin/auth/login", { email, password, rememberMe });
  const data = getData(res);
  if (data?.mfaRequired) return data;
  storeAccessToken(data);
  return data;
}

export async function verifySuperAdminMfa(mfaToken, code, rememberMe = true) {
  const res = await api.post("/api/superadmin/auth/verify-mfa", { mfaToken, code, rememberMe });
  const data = getData(res);
  storeAccessToken(data);
  return data;
}

export async function logout() {
  try {
    await api.post("/api/superadmin/auth/logout");
  } finally {
    clearAccessToken();
  }
}

export async function bootstrapSession() {
  try {
    const refreshed = await refreshAccessToken();
    if (!refreshed?.accessToken) return null;
    return getMe();
  } catch {
    return null;
  }
}

export async function getMe() {
  const res = await api.get("/api/superadmin/auth/me");
  return getData(res);
}

export async function createTenant(payload) {
  const res = await api.post("/api/superadmin/tenants", {
    tenant_name: payload.tenant_name,
    name: payload.tenant_name,
    sub_domain: payload.sub_domain,
    subdomain: payload.sub_domain,
    domain: payload.domain,
    email: payload.email,
    phone: payload.phone,
    orgTypeId: payload.orgTypeId,
    industry: payload.industry,
    website: payload.website,
    country: payload.country,
    timezone: payload.timezone,
    currency: payload.currency,
    logo: payload.logo,
    branding: payload.branding,
    planId: payload.planId,
    status: payload.status,
    owner_first: payload.owner_first,
    owner_last: payload.owner_last,
    owner_phone: payload.owner_phone,
    admin: payload.admin,
  });
  return getData(res);
}

export async function resetTenantAdminPassword(tenantId) {
  const res = await api.post(`/api/superadmin/tenants/${tenantId}/reset-admin-password`);
  return getData(res);
}

const fetchTenantsOnce = createInflightDedupe(async () => {
  const res = await api.get("/api/tenants");
  return getData(res);
});

export async function fetchTenants() {
  return fetchTenantsOnce("list");
}

export async function fetchTenant(id) {
  const res = await api.get(`/api/tenants/${id}`);
  return getData(res);
}

export async function updateTenant(id, payload) {
  const res = await api.patch(`/api/tenants/${id}`, payload);
  return getData(res);
}

export async function updateTenantStatus(id, status) {
  const res = await api.patch(`/api/tenants/${id}/status`, { status });
  return getData(res);
}

const fetchPlansOnce = createInflightDedupe(async () => {
  const res = await api.get("/api/plans");
  return normalizePlans(getData(res));
});

export async function fetchPlans() {
  return fetchPlansOnce("list");
}

const fetchOrganizationTypesOnce = createInflightDedupe(async (activeOnly) => {
  const res = await api.get("/api/organization-types", {
    params: activeOnly ? {} : { activeOnly: "false" },
  });
  const data = getData(res);
  return data?.organizationTypes ?? data ?? [];
});

export async function fetchOrganizationTypes({ activeOnly = true } = {}) {
  return fetchOrganizationTypesOnce(activeOnly ? "active" : "all", activeOnly);
}

export async function createOrganizationType(payload) {
  const res = await api.post("/api/superadmin/organization-types", payload);
  const data = getData(res);
  return data?.organizationType ?? data;
}

export async function updateOrganizationType(id, payload) {
  const res = await api.patch(`/api/superadmin/organization-types/${id}`, payload);
  const data = getData(res);
  return data?.organizationType ?? data;
}

export async function deleteOrganizationType(id) {
  const res = await api.delete(`/api/superadmin/organization-types/${id}`);
  return getData(res);
}

export async function fetchUsers(params = {}) {
  const res = await api.get("/api/users", { params });
  return getData(res);
}

export async function createUser(payload, params = {}) {
  const res = await api.post("/api/users", payload, { params });
  return getData(res);
}

export async function updateUser(id, payload, params = {}) {
  const res = await api.patch(`/api/users/${id}`, payload, { params });
  return getData(res);
}

export async function updateUserStatus(id, status, params = {}) {
  const res = await api.patch(`/api/users/${id}/status`, { status }, { params });
  return getData(res);
}

export async function deleteUser(id, params = {}) {
  const res = await api.delete(`/api/users/${id}`, { params });
  return getData(res);
}

export async function updateMyProfile(payload) {
  const res = await api.patch("/api/users/me/profile", payload);
  return getData(res);
}

export async function changePassword(currentPassword, newPassword) {
  const res = await api.post("/api/auth/legacy/change-password", { currentPassword, newPassword });
  return getData(res);
}

export async function fetchMyOwnershipTransferRequests() {
  const res = await api.get("/api/ownership-transfers/my");
  return getData(res);
}

export async function fetchEligibleOwnershipTargets() {
  const res = await api.get("/api/ownership-transfers/eligible-targets");
  return getData(res);
}

export async function createOwnershipTransferRequest(payload) {
  const res = await api.post("/api/ownership-transfers", payload);
  return getData(res);
}

export async function cancelOwnershipTransferRequest(id) {
  const res = await api.post(`/api/ownership-transfers/${id}/cancel`);
  return getData(res);
}

export async function fetchOwnershipTransferRequests(params = {}) {
  const res = await api.get("/api/ownership-transfers", { params });
  return getData(res);
}

export async function approveOwnershipTransferRequest(id, payload = {}) {
  const res = await api.post(`/api/ownership-transfers/${id}/approve`, payload);
  return getData(res);
}

export async function rejectOwnershipTransferRequest(id, reviewNote) {
  const res = await api.post(`/api/ownership-transfers/${id}/reject`, { reviewNote });
  return getData(res);
}

export async function resolveTenant(subdomain) {
  const res = await api.get("/api/tenants/resolve", {
    params: subdomain ? { tenant: subdomain } : {},
  });
  return getData(res);
}

export async function checkSubdomainAvailability(subdomain) {
  try {
    const res = await api.get(`/api/tenants/check/${encodeURIComponent(subdomain)}`);
    const data = getData(res) || {};
    const reserved = data.reserved === true;
    const exists = data.exists === true;
    const available =
      data.available === true || (!exists && !reserved && data.available !== false);
    return {
      available,
      exists,
      reserved,
      invalid: false,
      ...data,
    };
  } catch (err) {
    // Legacy servers returned 404 TENANT_WORKSPACE_NOT_FOUND when free.
    const payload = err?.response?.data;
    const key = payload?.message?.errorKey;
    const data = payload?.data || {};
    if (
      err?.response?.status === 404 &&
      (key === "TENANT_WORKSPACE_NOT_FOUND" || data.exists === false)
    ) {
      return {
        available: true,
        exists: false,
        reserved: false,
        invalid: false,
        sub_domain: subdomain,
      };
    }
    throw err;
  }
}

export async function fetchPlatformRoles() {
  const res = await api.get("/api/superadmin/roles");
  const data = getData(res);
  return data?.roles ?? data ?? [];
}

export async function fetchPlatformPermissionModules() {
  const res = await api.get("/api/superadmin/roles/permission-modules");
  const data = getData(res);
  return data?.modules ?? data ?? [];
}

export async function createPlatformRole(payload) {
  const res = await api.post("/api/superadmin/roles", payload);
  const data = getData(res);
  return data?.role ?? data;
}

export async function updatePlatformRole(id, payload) {
  const res = await api.patch(`/api/superadmin/roles/${id}`, payload);
  const data = getData(res);
  return data?.role ?? data;
}

export async function deletePlatformRole(id) {
  const res = await api.delete(`/api/superadmin/roles/${id}`);
  return getData(res);
}

export async function fetchRoles() {
  const res = await api.get("/api/roles");
  const data = getData(res);
  return data?.roles ?? data ?? [];
}

export async function fetchRolePermissionModules() {
  const res = await api.get("/api/roles/permission-modules");
  const data = getData(res);
  return data?.modules ?? data ?? [];
}

export async function createRole(payload) {
  const res = await api.post("/api/roles", payload);
  const data = getData(res);
  return data?.role ?? data;
}

export async function updateRole(id, payload) {
  const res = await api.patch(`/api/roles/${id}`, payload);
  const data = getData(res);
  return data?.role ?? data;
}

export async function deleteRole(id) {
  const res = await api.delete(`/api/roles/${id}`);
  return getData(res);
}

export async function fetchMasterCategories() {
  const res = await api.get("/api/master-data/categories");
  const data = getData(res);
  return data?.categories ?? data ?? [];
}

export async function fetchMasterData(category, params = {}) {
  const res = await api.get("/api/master-data", { params: { category, ...params } });
  const data = getData(res);
  return data?.items ?? data ?? [];
}

export async function createMasterDataItem(payload) {
  const res = await api.post("/api/master-data", payload);
  const data = getData(res);
  return data?.item ?? data;
}

export async function updateMasterDataItem(id, payload) {
  const res = await api.patch(`/api/master-data/${id}`, payload);
  const data = getData(res);
  return data?.item ?? data;
}

export async function deleteMasterDataItem(id) {
  const res = await api.delete(`/api/master-data/${id}`);
  return getData(res);
}

export async function fetchPlatformCourses(params = {}) {
  const res = await api.get("/api/superadmin/courses", { params });
  return { items: getData(res) };
}

export async function fetchPlatformCourseStats() {
  const res = await api.get("/api/superadmin/courses/stats");
  return getData(res);
}

export async function blockPlatformCourse(id, reason) {
  const res = await api.post(`/api/superadmin/courses/${id}/block`, { reason });
  return getData(res);
}

export async function unblockPlatformCourse(id) {
  const res = await api.post(`/api/superadmin/courses/${id}/unblock`);
  return getData(res);
}

export async function unpublishPlatformCourse(id) {
  const res = await api.post(`/api/superadmin/courses/${id}/unpublish`);
  return getData(res);
}