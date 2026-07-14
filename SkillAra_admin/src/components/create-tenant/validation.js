import { RESERVED_SUBDOMAINS } from "./constants.js";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+]?[\d\s()-]{7,20}$/;
const URL_RE = /^(https?:\/\/)?([\w-]+\.)+[\w-]+(\/[\w-./?%&=]*)?$/i;
const SUBDOMAIN_RE = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/;

export function slugifyOrgName(name) {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 30);
}

export function validateSubdomain(sub) {
  const errors = [];
  if (!sub) errors.push("Subdomain is required");
  if (sub.length < 3) errors.push("Must be at least 3 characters");
  if (sub.length > 30) errors.push("Must be 30 characters or fewer");
  if (sub && !SUBDOMAIN_RE.test(sub)) errors.push("Use lowercase letters, numbers, and hyphens only");
  if (sub && (sub.startsWith("-") || sub.endsWith("-"))) errors.push("Cannot start or end with a hyphen");
  if (sub && /--/.test(sub)) errors.push("No consecutive hyphens allowed");
  if (sub && RESERVED_SUBDOMAINS.has(sub)) errors.push("This subdomain is reserved");
  return errors;
}

export function getPasswordStrength(password) {
  if (!password) return { score: 0, label: "", color: "bg-slate-200" };
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^a-zA-Z0-9]/.test(password)) score++;

  if (score <= 1) return { score: 1, label: "Weak", color: "bg-red-500" };
  if (score <= 3) return { score: 2, label: "Fair", color: "bg-amber-500" };
  if (score <= 4) return { score: 3, label: "Good", color: "bg-blue-500" };
  return { score: 4, label: "Strong", color: "bg-emerald-500" };
}

export function validateStep(step, form) {
  const errors = {};

  if (step === 1) {
    if (!form.tenant_name.trim()) errors.tenant_name = "Organization name is required";
    if (!form.orgTypeId) errors.orgTypeId = "Organization type is required";
    if (!form.email.trim()) errors.email = "Contact email is required";
    else if (!EMAIL_RE.test(form.email)) errors.email = "Enter a valid email address";
    if (!form.phone.trim()) errors.phone = "Contact phone is required";
    else if (!PHONE_RE.test(form.phone)) errors.phone = "Enter a valid phone number";
    if (!form.country) errors.country = "Country is required";
    if (!form.timezone) errors.timezone = "Timezone is required";
    if (!form.currency) errors.currency = "Currency is required";
    if (form.website && !URL_RE.test(form.website)) errors.website = "Enter a valid website URL";
  }

  if (step === 2) {
    const subErrors = validateSubdomain(form.sub_domain.trim().toLowerCase());
    if (subErrors.length) errors.sub_domain = subErrors[0];
  }

  if (step === 4) {
    if (!String(form.planId || "").trim()) errors.planId = "Select a subscription plan";
  }

  if (step === 5) {
    if (!form.owner_first.trim()) errors.owner_first = "First name is required";
    if (!form.owner_last.trim()) errors.owner_last = "Last name is required";
    if (!form.owner_email.trim()) errors.owner_email = "Email is required";
    else if (!EMAIL_RE.test(form.owner_email)) errors.owner_email = "Enter a valid email address";
  }

  return errors;
}

export function isStepValid(step, form, subdomainAvailable = null) {
  const errors = validateStep(step, form);
  if (step === 2 && subdomainAvailable !== true) return false;
  return Object.keys(errors).length === 0;
}

export function getSubdomainSuggestions(base) {
  if (!base) return [];
  const year = new Date().getFullYear();
  return [`${base}1`, `${base}-pro`, `${base}-learning`, `${base}${year}`].slice(0, 4);
}
