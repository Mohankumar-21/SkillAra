import { PLAN_DISPLAY } from "./constants.js";

export function mapPlanFeatures(plan) {
  const f = plan?.features || {};
  const tier = plan?.name?.toUpperCase() || "FREE";
  return {
    students: f.maxStudents != null ? f.maxStudents : (tier === "FREE" ? 25 : (f.maxUsers ?? "Unlimited")),
    instructors: f.maxInstructors != null ? f.maxInstructors : (tier === "FREE" ? 2 : (f.maxUsers ? Math.max(1, Math.floor(f.maxUsers / 10)) : "Unlimited")),
    courses: f.maxCourses != null ? f.maxCourses : (tier === "FREE" ? 5 : "Unlimited"),
    storage: f.storageLimit ? `${f.storageLimit >= 1024 ? `${(f.storageLimit / 1024).toFixed(0)} GB` : `${f.storageLimit} MB`}` : (tier === "FREE" ? "1 GB" : "Unlimited"),
    aiCredits: f.aiCredits != null ? f.aiCredits : (f.maxAIRequests ?? (tier === "FREE" ? 50 : "Unlimited")),
    liveClasses: f.liveClassesEnabled !== undefined ? Boolean(f.liveClassesEnabled) : tier !== "FREE",
    certificates: f.certificatesEnabled !== undefined ? Boolean(f.certificatesEnabled) : tier !== "FREE",
    community: f.communityEnabled !== undefined ? Boolean(f.communityEnabled) : (tier === "PROFESSIONAL" || tier === "ENTERPRISE"),
    analytics: Boolean(f.analyticsEnabled || f.analyticsAccess),
    mentorship: Boolean(f.mentorshipEnabled),
    mockInterviews: Boolean(f.mockInterviewsEnabled),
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