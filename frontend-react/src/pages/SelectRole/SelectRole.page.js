import { API_ORIGIN } from "../../config.js";

import { takeRedirect } from "../../auth.js";

export default function setupPage({ navigate }) {
  const localToken = localStorage.getItem("ventrixToken");
  const sessionToken = sessionStorage.getItem("ventrixToken");
  const token = localToken || sessionToken;

  if (!token) {
    navigate.replace("/login");
    return;
  }

  try {
    const rawUser =
      localStorage.getItem("ventrixUser") ||
      sessionStorage.getItem("ventrixUser");
    if (rawUser) {
      const parsedUser = JSON.parse(rawUser);
      if (parsedUser && parsedUser.needsRoleSelection === false) {
        const existingRole = String(parsedUser.role || "").toUpperCase();
        navigate.replace(
          existingRole === "COMPANY" ? "/company-dashboard" : "/dashboard"
        );
        return;
      }
    }
  } catch {
    // Ignore malformed cached user.
  }

  const form = document.getElementById("selectRoleForm");
  const messageEl = document.getElementById("roleMessage");
  const submitButton = document.getElementById("continueRoleButton");
  let submitting = false;

  function showMessage(text, type = "error") {
    messageEl.textContent = text;
    messageEl.className = `role-message show ${type}`;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (submitting) return;

    const selected = form.querySelector('input[name="role"]:checked');
    const role = selected ? selected.value : "";

    if (role !== "JOB_SEEKER") {
      showMessage("Please select an account type to continue.");
      return;
    }

    submitting = true;
    submitButton.disabled = true;
    submitButton.textContent = "Saving...";
    messageEl.className = "role-message";
    messageEl.textContent = "";

    try {
      const response = await fetch(`${API_ORIGIN}/api/v1/auth/select-role`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ role }),
      });

      let result = {};
      try {
        result = await response.json();
      } catch {
        result = {};
      }

      if (response.status === 401) {
        localStorage.removeItem("ventrixToken");
        sessionStorage.removeItem("ventrixToken");
        localStorage.removeItem("ventrixUser");
        sessionStorage.removeItem("ventrixUser");
        navigate.replace("/login");
        return;
      }

      if (!response.ok || result.success !== true || !result.token || !result.user) {
        throw new Error(result.message || "Unable to save your role.");
      }

      const storage = localToken ? localStorage : sessionStorage;
      storage.setItem("ventrixToken", result.token);
      storage.setItem("ventrixUser", JSON.stringify(result.user));

      const savedRole = String(result.user.role || "").toUpperCase();
      navigate.replace(
        takeRedirect(
          savedRole,
          savedRole === "COMPANY" ? "/company-dashboard" : "/dashboard"
        )
      );
    } catch (error) {
      showMessage(error.message || "Unable to save your role.");
      submitting = false;
      submitButton.disabled = false;
      submitButton.textContent = "Continue to dashboard";
    }
  });
}
