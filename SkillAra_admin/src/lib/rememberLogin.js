const REMEMBER_ME_KEY = "skillara_admin_remember_me";
const REMEMBER_EMAIL_KEY = "skillara_admin_remember_email";

export function loadRememberedLogin() {
  const rememberMe = localStorage.getItem(REMEMBER_ME_KEY) === "true";
  if (!rememberMe) {
    return { email: "", rememberMe: false };
  }
  return {
    email: localStorage.getItem(REMEMBER_EMAIL_KEY) || "",
    rememberMe: true,
  };
}

export function saveRememberedLogin(email, rememberMe) {
  if (rememberMe) {
    localStorage.setItem(REMEMBER_ME_KEY, "true");
    localStorage.setItem(REMEMBER_EMAIL_KEY, email.trim().toLowerCase());
    return;
  }
  localStorage.removeItem(REMEMBER_ME_KEY);
  localStorage.removeItem(REMEMBER_EMAIL_KEY);
}
