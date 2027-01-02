// Page behaviour ported from frontend/settings.html.
// It runs once after the page mounts. listen() and timers are cleaned up on unmount.
import { API_ORIGIN } from "../../config.js";

export default function setupPage({ navigate, listen, unlisten, timers }) {

    // Settings menu: scroll to each section below the fixed top bar and
    // highlight the section you are looking at.
    const navLinks = [...document.querySelectorAll(".settings-nav-link")];
    const navSections = navLinks
      .map((link) => document.getElementById(link.getAttribute("href").slice(1)))
      .filter(Boolean);

    function headerOffset() {
      // Use whichever top bar is showing (the page header on phones).
      let bottom = 0;
      document.querySelectorAll(".seeker-topbar, .site-header").forEach((bar) => {
        const rect = bar.getBoundingClientRect();
        const pos = getComputedStyle(bar).position;
        if (rect.height > 0 && (pos === "fixed" || pos === "sticky")) {
          bottom = Math.max(bottom, rect.bottom);
        }
      });
      return bottom + 20;
    }

    function setActiveSection(id) {
      navLinks.forEach((link) => {
        const on = link.getAttribute("href") === "#" + id;
        link.classList.toggle("active", on);
        if (on) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
    }

    function scrollToSection(id, smooth = true) {
      const section = document.getElementById(id);
      if (!section) return;
      const top = section.getBoundingClientRect().top + window.scrollY - headerOffset();
      window.scrollTo({ top: Math.max(0, top), behavior: smooth ? "smooth" : "auto" });
      setActiveSection(id);
      // The page can shift a little while it scrolls, so check once it stops.
      timers.setTimeout(() => {
        const gap = section.getBoundingClientRect().top - headerOffset();
        if (Math.abs(gap) > 4) window.scrollBy({ top: gap, behavior: "smooth" });
      }, smooth ? 750 : 300);
    }

    let lockUntil = 0;
    navLinks.forEach((link) => {
      listen(link, "click", (event) => {
        event.preventDefault();
        const id = link.getAttribute("href").slice(1);
        history.replaceState(null, "", "#" + id);
        // Keep the clicked item highlighted while the page scrolls there.
        lockUntil = Date.now() + 900;
        scrollToSection(id);
      });
    });

    function updateActiveOnScroll() {
      if (Date.now() < lockUntil || !navSections.length) return;
      const line = headerOffset() + 60;
      let current = navSections[0].id;
      navSections.forEach((section) => {
        if (section.getBoundingClientRect().top <= line) current = section.id;
      });
      // At the very bottom, the last section is the one in view.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        current = navSections[navSections.length - 1].id;
      }
      setActiveSection(current);
    }

    listen(window, "scroll", updateActiveOnScroll, { passive: true });

    // Opening /settings#notifications goes straight to that section.
    const startId = decodeURIComponent(location.hash.slice(1));
    if (startId && navSections.some((section) => section.id === startId)) {
      setActiveSection(startId);
      timers.setTimeout(() => scrollToSection(startId, false), 400);
    }

    const settingsName =
      document.getElementById("settingsName");

    const settingsEmail =
      document.getElementById("settingsEmail");

    const settingsPhone =
      document.getElementById("settingsPhone");

    const settingsLanguage =
      document.getElementById("settingsLanguage");

    const accountForm =
      document.getElementById("accountForm");

    const accountMessage =
      document.getElementById("accountMessage");

    const passwordForm =
      document.getElementById("passwordForm");

    const passwordMessage =
      document.getElementById("passwordMessage");

    const confirmModal =
      document.getElementById("confirmModal");

    const deleteAccountButton =
      document.getElementById("deleteAccountButton");

    const cancelDelete =
      document.getElementById("cancelDelete");

    const confirmDelete =
      document.getElementById("confirmDelete");

    const modalOverlay =
      document.getElementById("modalOverlay");

    function loadSettings() {
      settingsName.value =
        localStorage.getItem("userName") || "";

      settingsEmail.value =
        localStorage.getItem("userEmail") || "";

      settingsPhone.value =
        localStorage.getItem("userPhone") || "";

      settingsLanguage.value =
        localStorage.getItem("language") || "English";
    }

    function showMessage(element) {
      element.classList.add("show");

      timers.setTimeout(() => {
        element.classList.remove("show");
      }, 2500);
    }

    accountForm.addEventListener("submit", (event) => {
      event.preventDefault();

      localStorage.setItem(
        "userName",
        settingsName.value.trim()
      );

      localStorage.setItem(
        "userEmail",
        settingsEmail.value.trim()
      );

      localStorage.setItem(
        "userPhone",
        settingsPhone.value.trim()
      );

      localStorage.setItem(
        "language",
        settingsLanguage.value
      );

      showMessage(accountMessage);
    });

    // "Let companies find my profile" is saved on the server, because Ventrix Hire
    // reads it. The other toggles are only kept in this browser.
    const visibilityToggle = document.getElementById("companyVisibilityToggle");
    const privacyMessage = document.getElementById("privacyMessage");
    const authToken =
      localStorage.getItem("ventrixToken") || sessionStorage.getItem("ventrixToken");

    function setVisibilityUi(on) {
      if (!visibilityToggle) return;
      visibilityToggle.classList.toggle("active", on);
      visibilityToggle.setAttribute("aria-pressed", String(on));
    }

    function showPrivacyMessage(text) {
      if (!privacyMessage) return;
      privacyMessage.textContent = text;
      showMessage(privacyMessage);
    }

    if (visibilityToggle && authToken) {
      fetch(API_ORIGIN + "/api/v1/profile/visibility", {
        headers: { Authorization: `Bearer ${authToken}` }
      })
        .then((r) => r.json())
        .then((d) => { if (d?.success) setVisibilityUi(d.visibleToCompanies !== false); })
        .catch(() => {});

      listen(visibilityToggle, "click", async () => {
        const next = !visibilityToggle.classList.contains("active");
        visibilityToggle.disabled = true;
        setVisibilityUi(next);
        try {
          const r = await fetch(API_ORIGIN + "/api/v1/profile/visibility", {
            method: "PUT",
            headers: { Authorization: `Bearer ${authToken}`, "Content-Type": "application/json" },
            body: JSON.stringify({ visibleToCompanies: next })
          });
          const d = await r.json().catch(() => ({}));
          if (!r.ok || !d.success) throw new Error(d.message || "Could not save.");
          setVisibilityUi(Boolean(d.visibleToCompanies));
          showPrivacyMessage(d.message);
        } catch (error) {
          setVisibilityUi(!next);
          showPrivacyMessage(error.message || "Could not save. Please try again.");
        } finally {
          visibilityToggle.disabled = false;
        }
      });
    }

    document
      .querySelectorAll(".toggle[data-setting]")
      .forEach((toggle) => {
        const settingName =
          toggle.dataset.setting;

        const savedState =
          localStorage.getItem(
            "setting_" + settingName
          );

        if (savedState === "false") {
          toggle.classList.remove("active");
        } else if (savedState === "true") {
          toggle.classList.add("active");
        }

        toggle.setAttribute(
          "aria-pressed",
          String(toggle.classList.contains("active"))
        );

        toggle.addEventListener("click", () => {
          const isActive =
            toggle.classList.toggle("active");

          toggle.setAttribute(
            "aria-pressed",
            String(isActive)
          );

          localStorage.setItem(
            "setting_" + settingName,
            String(isActive)
          );
        });
      });

    document
      .querySelectorAll(".show-password")
      .forEach((button) => {
        button.addEventListener("click", () => {
          const target =
            document.getElementById(
              button.dataset.target
            );

          const isPassword =
            target.type === "password";

          target.type =
            isPassword ? "text" : "password";

          button.textContent =
            isPassword ? "Hide" : "Show";
        });
      });

    
passwordForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const currentPassword =
    document.getElementById("currentPassword").value;

  const newPassword =
    document.getElementById("newPassword").value;

  const confirmPassword =
    document.getElementById("confirmPassword").value;

  passwordMessage.classList.remove("show");
  passwordMessage.style.color = "var(--red)";

  if (!currentPassword || !newPassword || !confirmPassword) {
    passwordMessage.textContent = "Please complete all password fields.";
    passwordMessage.classList.add("show");
    return;
  }

  if (newPassword.length < 8 || newPassword.length > 72) {
    passwordMessage.textContent =
      "Your new password must contain 8–72 characters.";
    passwordMessage.classList.add("show");
    return;
  }

  if (newPassword !== confirmPassword) {
    passwordMessage.textContent =
      "The new password and confirmation do not match.";
    passwordMessage.classList.add("show");
    return;
  }

  if (currentPassword === newPassword) {
    passwordMessage.textContent =
      "Choose a new password different from your current password.";
    passwordMessage.classList.add("show");
    return;
  }

  // Your login may store the token in either storage location.
  const token =
    localStorage.getItem("ventrixToken") ||
    sessionStorage.getItem("ventrixToken");

  if (!token) {
    passwordMessage.textContent =
      "Your login session was not found. Please log in again.";
    passwordMessage.classList.add("show");
    return;
  }

  const submitButton = passwordForm.querySelector(
    'button[type="submit"]'
  );

  const originalButtonText = submitButton.textContent;
  submitButton.disabled = true;
  submitButton.textContent = "Updating...";

  try {
    const response = await fetch(
      API_ORIGIN + "/api/v1/auth/change-password",
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          currentPassword,
          newPassword
        })
      }
    );

    const result = await response.json();

    if (!response.ok || result.success !== true) {
      throw new Error(result.message || "Unable to change your password.");
    }

    passwordForm.reset();

    passwordMessage.textContent =
      "Password changed successfully! Use your new password next time you log in.";
    passwordMessage.style.color = "var(--green)";
    passwordMessage.classList.add("show");
  } catch (error) {
    passwordMessage.textContent =
      error.message === "Failed to fetch"
        ? "Cannot connect to the server. Make sure your backend is running."
        : error.message;

    passwordMessage.style.color = "var(--red)";
    passwordMessage.classList.add("show");
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = originalButtonText;
  }
});

    loadSettings();
  
}
