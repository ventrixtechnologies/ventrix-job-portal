import { API_ORIGIN } from "../../config.js";

import { takeRedirect } from "../../auth.js";

export default function setupPage({ navigate }) {
  // Back from Google or LinkedIn: the sign-in was not cancelled.
  sessionStorage.removeItem("ventrixOAuthPending");
  const statusEl = document.getElementById("callbackStatus");

  // The API also sends a one-time code in the URL fragment, for browsers
  // that block its cookie. Read it, then remove it from the address bar.
  const code = new URLSearchParams(window.location.hash.slice(1)).get("code") || "";
  if (window.location.hash) {
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
  }

  async function completeOAuth() {
    try {
      const response = await fetch(`${API_ORIGIN}/api/v1/auth/oauth/session`, {
        method: "POST",
        credentials: "include",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(code ? { code } : {}),
      });

      let result = {};
      try {
        result = await response.json();
      } catch {
        result = {};
      }

      if (!response.ok || result.success !== true || !result.token || !result.user) {
        throw new Error(
          result.message || "Unable to complete sign-in. Please try again."
        );
      }

      localStorage.removeItem("ventrixToken");
      sessionStorage.removeItem("ventrixToken");
      localStorage.removeItem("ventrixUser");
      sessionStorage.removeItem("ventrixUser");

      localStorage.setItem("ventrixToken", result.token);
      localStorage.setItem("ventrixUser", JSON.stringify(result.user));

      if (statusEl) {
        statusEl.textContent = "Sign-in complete! Redirecting...";
      }

      if (result.needsRoleSelection || result.user.needsRoleSelection) {
        navigate.replace("/select-role");
        return;
      }

      const role = String(result.user.role || "").toUpperCase();

      // First sign-in with Google or LinkedIn: complete the profile first.
      if (result.isNewUser && role === "JOB_SEEKER") {
        navigate.replace("/profile?welcome=1");
        return;
      }

      navigate.replace(
        takeRedirect(role, role === "COMPANY" ? "/company-dashboard" : "/dashboard")
      );
    } catch (error) {
      navigate.replace(
        `/login?error=${encodeURIComponent(
          error.message || "Unable to complete sign-in. Please try again."
        )}`
      );
    }
  }

  completeOAuth();
}
