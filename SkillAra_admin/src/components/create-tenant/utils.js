import { PLAN_DISPLAY } from "./constants.js";

export function mapPlanFeatures(plan) {
  const f = plan?.features || {};
  const tier = plan?.name || "FREE";
  return {
    students: f.maxUsers ?? 0,
    instructors: Math.max(1, Math.floor((f.maxUsers ?? 0) / 10)),
    courses: f.maxCourses ?? 0,
    storage: f.storageLimit ? `${f.storageLimit >= 1024 ? `${(f.storageLimit / 1024).toFixed(0)} GB` : `${f.storageLimit} MB`}` : "—",
    aiCredits: f.maxAIRequests ?? 0,
    liveClasses: tier !== "FREE",
    certificates: tier !== "FREE",
    community: tier === "PREMIUM" || tier === "ENTERPRISE",
    analytics: Boolean(f.analyticsAccess),
  };
}

export function getPlanLabel(name) {
  return PLAN_DISPLAY[name?.toUpperCase()]?.label || name;
}

export function getPlanId(plan) {
  if (!plan) return "";
  const id = plan._id ?? plan.id;
  return id != null ? String(id) : "";
}

export function normalizePlans(data) {
  const list = Array.isArray(data) ? data : data?.plans || [];
  return list.map((plan) => ({ ...plan, _id: getPlanId(plan) }));
}

export function buildLogoPayload(file) {
  if (!file?.dataUrl) return undefined;
  return {
    status: true,
    mime_type: file.mimeType || "image/png",
    image_name: file.name || "logo",
    image_blob: file.dataUrl.split(",")[1] || file.dataUrl,
  };
}