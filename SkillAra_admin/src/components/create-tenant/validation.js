import { COUNTRIES, CURRENCIES, RESERVED_SUBDOMAINS, TIMEZONES } from "./constants.js";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const OBJECT_ID_RE = /^[0-9a-fA-F]{24}$/;
const SUBDOMAIN_RE = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/;
const HEX_COLOR_RE = /^#([0-9A-Fa-f]{6})$/;
const NAME_RE = /^[\p{L}](?:[\p{L}\p{M}' .\-]*[\p{L}\p{M}])?$/u;
const ORG_NAME_RE = /^[\p{L}\p{N}][\p{L}\p{N}&' .\-]{0,78}$/u;

const LIMITS = {
  tenant_name: { min: 2, max: 80 },
  industry: { max: 80 },
  website: { max: 200 },
  email: { max: 254 },
  phone: { minDigits: 7, maxDigits: 15 },
  subdomain: { min: 3, max: 15 },
  welcomeMessage: { max: 250 },
  owner_name: { min: 1, max: 50 },
  owner_last: { min: 1, max: 50 },
  owner_first: { min: 2, max: 50 },
  owner_phone: { minDigits: 7, maxDigits: 15 },
};

function digitsOnly(value) {
  return String(value || "").replace(/\D/g, "");
}

export function isValidEmail(value) {
  const email = String(value || "").trim();
  return Boolean(email) && email.length <= LIMITS.email.max && EMAIL_RE.test(email);
}

export function isValidPhone(value, { required = false } = {}) {
  const raw = String(value || "").trim();
  if (!raw) return !required;
  if (!/^[+]?[\d\s().-]{7,20}$/.test(raw)) return false;
  const digits = digitsOnly(raw);
  return digits.length >= LIMITS.phone.minDigits && digits.length <= LIMITS.phone.maxDigits;
}

export function isValidWebsite(value) {
  const raw = String(value || "").trim();
  if (!raw) return true;
  if (raw.length > LIMITS.website.max) return false;
  try {
    const withProtocol = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    const url = new URL(withProtocol);
    return ["http:", "https:"].includes(url.protocol) && Boolean(url.hostname.includes("."));
  } catch {
    return false;
  }
}

export function isValidHexColor(value) {
  return HEX_COLOR_RE.test(String(value || "").trim());
}

export function slugifyOrgName(name) {
  return String(name || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, LIMITS.subdomain.max);
}

export function validateSubdomain(sub) {
  const errors = [];
  const value = String(sub || "").trim().toLowerCase();

  if (!value) {
    errors.push("Subdomain is required");
    return errors;
  }
  if (value.length < LIMITS.subdomain.min) errors.push(`Must be at least ${LIMITS.subdomain.min} characters`);
  if (value.length > LIMITS.subdomain.max) errors.push(`Must be ${LIMITS.subdomain.max} characters or fewer`);
  if (!SUBDOMAIN_RE.test(value)) errors.push("Use lowercase letters, numbers, and hyphens only");
  if (value.startsWith("-") || value.endsWith("-")) errors.push("Cannot start or end with a hyphen");
  if (/--/.test(value)) errors.push("No consecutive hyphens allowed");
  if (RESERVED_SUBDOMAINS.has(value)) errors.push("This subdomain is reserved");
  return errors;
}

function validatePersonName(value, label, { min = LIMITS.owner_name.min, max = LIMITS.owner_name.max } = {}) {
  const name = String(value || "").trim();
  if (!name) return `${label} is required`;
  if (name.length < min) return `${label} must be at least ${min} character${min === 1 ? "" : "s"}`;
  if (name.length > max) return `${label} must be ${max} characters or fewer`;
  if (!NAME_RE.test(name)) return `${label} contains invalid characters`;
  return "";
}

/** Field-level validators used for blur / live feedback. */
export function validateField(field, value, form = {}) {
  const v = typeof value === "string" ? value.trim() : value;

  switch (field) {
    case "tenant_name": {
      if (!v) return "Organization name is required";
      if (String(v).length < LIMITS.tenant_name.min) {
        return `Name must be at least ${LIMITS.tenant_name.min} characters`;
      }
      if (String(v).length > LIMITS.tenant_name.max) {
        return `Name must be ${LIMITS.tenant_name.max} characters or fewer`;
      }
      if (!ORG_NAME_RE.test(String(v))) return "Enter a valid organization name";
      return "";
    }
    case "orgTypeId":
      if (!v) return "Organization type is required";
      if (!OBJECT_ID_RE.test(String(v))) return "Select a valid organization type";
      return "";
    case "industry":
    case "website":
      return "";
    case "email":
      if (!v) return "Contact email is required";
      if (!isValidEmail(v)) return "Enter a valid email address";
      return "";
    case "phone":
      if (!v) return "Contact phone is required";
      if (!isValidPhone(v, { required: true })) {
        return "Enter a valid phone number (7–15 digits)";
      }
      return "";
    case "country":
      if (!v) return "Country is required";
      if (!COUNTRIES.some((c) => c.code === v)) return "Select a valid country";
      return "";
    case "timezone":
      if (!v) return "Timezone is required";
      if (!TIMEZONES.includes(v)) return "Select a valid timezone";
      return "";
    case "currency":
      if (!v) return "Currency is required";
      if (!CURRENCIES.includes(v)) return "Select a valid currency";
      return "";
    case "sub_domain":
      return validateSubdomain(v)[0] || "";
    case "primaryColor":
      if (!isValidHexColor(v)) return "Primary color must be a hex value like #4F46E5";
      return "";
    case "secondaryColor":
      if (!isValidHexColor(v)) return "Secondary color must be a hex value like #7C3AED";
      return "";
    case "welcomeMessage":
      if (String(value || "").length > LIMITS.welcomeMessage.max) {
        return `Welcome message must be ${LIMITS.welcomeMessage.max} characters or fewer`;
      }
      return "";
    case "planId":
      if (!String(v || "").trim()) return "Select a subscription plan";
      if (!OBJECT_ID_RE.test(String(v))) return "Select a valid subscription plan";
      return "";
    case "owner_first":
      return validatePersonName(v, "First name", {
        min: LIMITS.owner_first.min,
        max: LIMITS.owner_first.max,
      });
    case "owner_last":
      return validatePersonName(v, "Last name", {
        min: LIMITS.owner_last.min,
        max: LIMITS.owner_last.max,
      });
    case "owner_email":
      if (!v) return "Owner email is required";
      if (!isValidEmail(v)) return "Enter a valid email address";
      return "";
    case "owner_phone":
      if (v && !isValidPhone(v)) return "Enter a valid phone number (7–15 digits)";
      return "";
    default:
      return "";
  }
}

export function validateStep(step, form) {
  const errors = {};

  if (step === 1) {
    for (const field of [
      "tenant_name",
      "orgTypeId",
      "email",
      "phone",
      "country",
      "timezone",
      "currency",
    ]) {
      const message = validateField(field, form[field], form);
      if (message) errors[field] = message;
    }
  }

  if (step === 2) {
    const message = validateField("sub_domain", form.sub_domain, form);
    if (message) errors.sub_domain = message;
  }

  if (step === 3) {
    for (const field of ["primaryColor", "secondaryColor", "welcomeMessage"]) {
      const message = validateField(field, form[field], form);
      if (message) errors[field] = message;
    }
  }

  if (step === 4) {
    const message = validateField("planId", form.planId, form);
    if (message) errors.planId = message;
  }

  if (step === 5) {
    for (const field of ["owner_first", "owner_last", "owner_email", "owner_phone"]) {
      const message = validateField(field, form[field], form);
      if (message) errors[field] = message;
    }
  }

  return errors;
}

/** Validate every business-required step before final create. */
export function validateAllSteps(form, { subdomainAvailable = null } = {}) {
  const errors = {};
  for (const step of [1, 2, 3, 4, 5]) {
    Object.assign(errors, validateStep(step, form));
  }
  if (subdomainAvailable !== true) {
    errors.sub_domain = errors.sub_domain || "Choose an available subdomain";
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
  const clean = String(base).replace(/-+$/g, "").slice(0, 20);
  return [`${clean}1`, `${clean}-pro`, `${clean}-learning`, `${clean}${year}`]
    .map((s) => s.slice(0, LIMITS.subdomain.max))
    .filter((s) => validateSubdomain(s).length === 0)
    .slice(0, 4);
}

export { LIMITS };
