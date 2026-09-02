/** Default branding a new tenant starts with — the SkillAra product palette. */
export const DEFAULT_BRAND_PRIMARY = "#0F766E";
export const DEFAULT_BRAND_SECONDARY = "#0D9488";

export const WIZARD_STEPS = [
  {
    id: 1,
    label: "Organization",
    short: "Info",
    description: "Basic details about the learning organization",
  },
  {
    id: 2,
    label: "Subdomain",
    short: "URL",
    description: "Choose a unique workspace URL",
  },
  {
    id: 3,
    label: "Branding",
    short: "Brand",
    description: "Logo, colors, and welcome message",
  },
  {
    id: 4,
    label: "Plan",
    short: "Plan",
    description: "Select a subscription plan",
  },
  {
    id: 5,
    label: "Owner",
    short: "Owner",
    description: "Organization owner — welcome email with temporary password",
  },
  {
    id: 6,
    label: "Review",
    short: "Review",
    description: "Confirm and create the workspace",
  },
];

export const RESERVED_SUBDOMAINS = new Set([
  "www",
  "admin",
  "api",
  "app",
  "mail",
  "support",
  "help",
  "blog",
  "status",
  "cdn",
  "static",
  "assets",
]);

export const COUNTRIES = [
  { code: "US", name: "United States", currency: "USD", timezone: "America/New_York" },
  { code: "GB", name: "United Kingdom", currency: "GBP", timezone: "Europe/London" },
  { code: "IN", name: "India", currency: "INR", timezone: "Asia/Kolkata" },
  { code: "CA", name: "Canada", currency: "CAD", timezone: "America/Toronto" },
  { code: "AU", name: "Australia", currency: "AUD", timezone: "Australia/Sydney" },
  { code: "DE", name: "Germany", currency: "EUR", timezone: "Europe/Berlin" },
  { code: "SG", name: "Singapore", currency: "SGD", timezone: "Asia/Singapore" },
  { code: "AE", name: "United Arab Emirates", currency: "AED", timezone: "Asia/Dubai" },
];

export const TIMEZONES = [
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "America/Toronto",
  "Europe/London",
  "Europe/Paris",
  "Europe/Berlin",
  "Asia/Dubai",
  "Asia/Kolkata",
  "Asia/Singapore",
  "Asia/Tokyo",
  "Australia/Sydney",
  "Pacific/Auckland",
];

export const CURRENCIES = ["USD", "EUR", "GBP", "INR", "CAD", "AUD", "SGD", "AED"];

export const PLAN_DISPLAY = {
  FREE: { label: "Free", description: "For individuals and small teams getting started", recommended: false },
  STARTER: { label: "Starter", description: "Growing academies & teams", recommended: true },
  PROFESSIONAL: { label: "Professional", description: "Scale with advanced AI & community", recommended: false },
  ENTERPRISE: {
    label: "Enterprise",
    description: "Custom limits & dedicated support",
    recommended: false,
    contactSales: true,
  },
};

export const PLAN_FEATURES = [
  { key: "students", label: "Students" },
  { key: "instructors", label: "Instructors" },
  { key: "courses", label: "Courses" },
  { key: "storage", label: "Storage" },
  { key: "aiCredits", label: "AI Credits" },
  { key: "liveClasses", label: "Live Classes" },
  { key: "certificates", label: "Certificates" },
  { key: "community", label: "Community" },
  { key: "analytics", label: "Analytics" },
  { key: "mentorship", label: "Mentorship" },
  { key: "mockInterviews", label: "Mock Interviews" },
];

export const INITIAL_FORM = {
  tenant_name: "",
  orgTypeId: "",
  email: "",
  phone: "",
  country: "",
  timezone: "",
  currency: "",
  sub_domain: "",
  logo: null,
  favicon: null,
  primaryColor: DEFAULT_BRAND_PRIMARY,
  secondaryColor: DEFAULT_BRAND_SECONDARY,
  welcomeMessage: "",
  planId: "",
  owner_first: "",
  owner_last: "",
  owner_email: "",
  owner_phone: "",
  owner_password: "",
  owner_confirm: "",
  owner_role: "TENANT_ADMIN",
  status: true,
};

/** Human labels for the wizard error summary. */
export const FIELD_LABELS = {
  tenant_name: "Organization name",
  orgTypeId: "Organization type",
  email: "Contact email",
  phone: "Phone",
  country: "Country",
  timezone: "Timezone",
  currency: "Currency",
  sub_domain: "Subdomain",
  planId: "Plan",
  owner_first: "Owner first name",
  owner_last: "Owner last name",
  owner_email: "Owner email",
  owner_phone: "Owner phone",
};
