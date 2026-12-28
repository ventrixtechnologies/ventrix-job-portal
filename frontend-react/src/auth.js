// Small helpers for the login state and the "come back here after login" redirect.

const REDIRECT_KEY = "ventrixRedirect";

// Only job seeker pages are remembered; a company account always goes to its dashboard.
const JOB_SEEKER_PAGES = [
  "/dashboard",
  "/profile",
  "/settings",
  "/saved-jobs",
  "/applications",
  "/notifications",
  "/support",
  "/resume",
  "/interview",
  "/cover-letter",
  "/roadmap",
  "/salary",
  "/job-details",
];

// Seconds since 1970 when the login token stops working, or 0 if unknown.
function tokenExpiry(token) {
  try {
    const part = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return Number(JSON.parse(atob(part)).exp) || 0;
  } catch {
    return 0;
  }
}

export function clearSession() {
  for (const storage of [localStorage, sessionStorage]) {
    storage.removeItem("ventrixToken");
    storage.removeItem("ventrixUser");
  }
}

// The saved login token. An expired token is removed, so the person is
// simply logged out instead of seeing pages that fail to load.
export function getToken() {
  const token =
    localStorage.getItem("ventrixToken") ||
    sessionStorage.getItem("ventrixToken");
  if (!token) return token;
  const expiry = tokenExpiry(token);
  if (expiry && expiry * 1000 <= Date.now()) {
    clearSession();
    return null;
  }
  return token;
}

// True when someone is logged in with a role, so they can go straight to their dashboard.
export function hasActiveSession() {
  if (!getToken()) return false;
  try {
    const user = JSON.parse(
      localStorage.getItem("ventrixUser") || sessionStorage.getItem("ventrixUser") || "{}"
    );
    return ["JOB_SEEKER", "COMPANY"].includes(String(user?.role || "").toUpperCase()) &&
      !user?.needsRoleSelection;
  } catch {
    return false;
  }
}

// Role of the logged-in account ("JOB_SEEKER", "COMPANY", ...), or "" if unknown.
export function getUserRole() {
  try {
    const raw =
      localStorage.getItem("ventrixUser") ||
      sessionStorage.getItem("ventrixUser");
    return String(JSON.parse(raw || "{}")?.role || "").toUpperCase();
  } catch {
    return "";
  }
}

// The dashboard that belongs to the logged-in account.
export function dashboardPath() {
  return getUserRole() === "COMPANY" ? "/company-dashboard" : "/dashboard";
}

function isSafePath(path) {
  return typeof path === "string" && path.startsWith("/") && !path.startsWith("//");
}

export function rememberRedirect(path) {
  if (isSafePath(path)) sessionStorage.setItem(REDIRECT_KEY, path);
}

// Returns where to go after login, and forgets the saved page.
export function takeRedirect(role, fallback) {
  const saved = sessionStorage.getItem(REDIRECT_KEY);
  sessionStorage.removeItem(REDIRECT_KEY);
  if (String(role || "").toUpperCase() !== "JOB_SEEKER" || !isSafePath(saved)) {
    return fallback;
  }
  const pathname = saved.split(/[?#]/)[0];
  return JOB_SEEKER_PAGES.includes(pathname) ? saved : fallback;
}
