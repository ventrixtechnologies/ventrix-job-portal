// Page behaviour ported from frontend/login.html.
// It runs once after the page mounts. listen() and timers are cleaned up on unmount.
import { API_ORIGIN } from "../../config.js";

import { takeRedirect, hasActiveSession, dashboardPath, getUserRole } from "../../auth.js";

export default function setupPage({ navigate, listen, unlisten, timers }) {

    // Already logged in (for example after reopening the site): skip the login form.
    if (hasActiveSession()) {
      navigate.replace(takeRedirect(getUserRole(), dashboardPath()));
      return;
    }


    const API_BASE_URL = API_ORIGIN + "/api/v1";

    const loginSection = document.getElementById("loginSection");
    const otpSection = document.getElementById("otpSection");

    const loginForm = document.getElementById("loginForm");
    const otpForm = document.getElementById("otpForm");

    const emailInput = document.getElementById("emailInput");
    const passwordInput = document.getElementById("passwordInput");
    const otpInput = document.getElementById("otpInput");
    const rememberMe = document.getElementById("rememberMe");

    const loginButton = document.getElementById("loginButton");
    const loginButtonText = document.getElementById("loginButtonText");

    const verifyButton = document.getElementById("verifyButton");
    const verifyButtonText = document.getElementById("verifyButtonText");

    const resendButton = document.getElementById("resendButton");
    const backButton = document.getElementById("backButton");

    const loginMessage = document.getElementById("loginMessage");
    const otpMessage = document.getElementById("otpMessage");

    let loginEmail = "";
    let loginPassword = "";
    let resendTimer = null;
    let resendSecondsRemaining = 0;
    let requestInProgress = false;

    document.getElementById("currentYear").textContent =
      new Date().getFullYear();

    function showMessage(element, message, type = "info") {
      element.textContent = message;
      element.className = `message show ${type}`;
    }

    function clearMessage(element) {
      element.textContent = "";
      element.className = "message";
    }

    const initialParams = new URLSearchParams(window.location.search);
    const oauthError = initialParams.get("error");
    if (!oauthError && initialParams.get("auth") === "required") {
      showMessage(loginMessage, "Please log in or create a free account to use this feature.", "info");
    }
    if (oauthError) {
      showMessage(loginMessage, oauthError, "error");
      initialParams.delete("error");
      const nextSearch = initialParams.toString();
      window.history.replaceState(
        null,
        "",
        window.location.pathname + (nextSearch ? `?${nextSearch}` : "")
      );
    }

    function setBusy(button, textElement, busy, busyText, normalText) {
      button.disabled = busy;
      textElement.textContent = busy ? busyText : normalText;
    }

    async function apiRequest(path, body) {
      let response;

      try {
        response = await fetch(`${API_BASE_URL}${path}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(body)
        });
      } catch {
        throw new Error(
          "Cannot connect to the backend. Make sure your server is running on port 5000."
        );
      }

      let result;

      try {
        result = await response.json();
      } catch {
        throw new Error("The server returned an invalid response.");
      }

      if (!response.ok || result.success !== true) {
        throw new Error(result.message || "The request failed. Please try again.");
      }

      return result;
    }

    function startResendCooldown(seconds = 60) {
      if (resendTimer) {
        timers.clearInterval(resendTimer);
      }

      resendSecondsRemaining = Math.max(0, seconds);
      updateResendButton();

      resendTimer = timers.setInterval(() => {
        resendSecondsRemaining -= 1;

        if (resendSecondsRemaining <= 0) {
          timers.clearInterval(resendTimer);
          resendTimer = null;
          resendSecondsRemaining = 0;
        }

        updateResendButton();
      }, 1000);
    }

    function updateResendButton() {
      if (resendSecondsRemaining > 0) {
        resendButton.disabled = true;
        resendButton.textContent =
          `Resend in ${resendSecondsRemaining}s`;
      } else {
        resendButton.disabled = false;
        resendButton.textContent = "Resend code";
      }
    }

    function showOtpStep(email) {
      loginSection.hidden = true;
      otpSection.hidden = false;

      document.getElementById("otpEmail").textContent = email;
      otpInput.value = "";

      clearMessage(loginMessage);
      clearMessage(otpMessage);

      startResendCooldown(60);

      timers.setTimeout(() => otpInput.focus(), 100);
    }

    function showLoginStep() {
      if (resendTimer) {
        timers.clearInterval(resendTimer);
        resendTimer = null;
      }

      resendSecondsRemaining = 0;
      updateResendButton();

      otpSection.hidden = true;
      loginSection.hidden = false;

      loginPassword = "";
      passwordInput.value = "";
      otpInput.value = "";

      clearMessage(otpMessage);
      clearMessage(loginMessage);
    }

    document.getElementById("togglePassword").addEventListener("click", () => {
      const isPassword = passwordInput.type === "password";

      passwordInput.type = isPassword ? "text" : "password";
      document.getElementById("togglePassword").textContent =
        isPassword ? "Hide" : "Show";
    });

    loginForm.addEventListener("submit", async (event) => {
      event.preventDefault();

      if (requestInProgress) return;

      loginEmail = emailInput.value.trim().toLowerCase();
      loginPassword = passwordInput.value;

      if (!loginEmail || !loginPassword) {
        showMessage(loginMessage, "Enter your email and password.", "error");
        return;
      }

      requestInProgress = true;
      clearMessage(loginMessage);

      setBusy(
        loginButton,
        loginButtonText,
        true,
        "Checking account...",
        "Login to your account"
      );

      try {
        const result = await apiRequest("/auth/login", {
          email: loginEmail,
          password: loginPassword
        });

        if (result.otpRequired === true) {
          showOtpStep(result.email || loginEmail);

          showMessage(
            otpMessage,
            result.message || "A verification code was sent to your email.",
            "success"
          );
        } else {
          throw new Error("The server did not request OTP verification.");
        }
      } catch (error) {
        showMessage(loginMessage, error.message, "error");
      } finally {
        requestInProgress = false;

        setBusy(
          loginButton,
          loginButtonText,
          false,
          "Checking account...",
          "Login to your account"
        );
      }
    });

    otpForm.addEventListener("submit", async (event) => {
      event.preventDefault();

      if (requestInProgress) return;

      const otp = otpInput.value.trim();

      if (!/^\d{6}$/.test(otp)) {
        showMessage(otpMessage, "Enter the six-digit code from your email.", "error");
        return;
      }

      requestInProgress = true;
      clearMessage(otpMessage);

      setBusy(
        verifyButton,
        verifyButtonText,
        true,
        "Verifying...",
        "Verify and continue"
      );

      try {
        const result = await apiRequest("/auth/verify-login-otp", {
          email: loginEmail,
          otp,
          remember: rememberMe.checked
        });

        if (!result.token || !result.user) {
          throw new Error("Login succeeded without a session token. Contact support.");
        }

        // Remove old tokens to prevent conflicting sessions.
        localStorage.removeItem("ventrixToken");
        sessionStorage.removeItem("ventrixToken");
        localStorage.removeItem("ventrixUser");
        sessionStorage.removeItem("ventrixUser");

        const storage = rememberMe.checked ? localStorage : sessionStorage;

        storage.setItem("ventrixToken", result.token);
        storage.setItem("ventrixUser", JSON.stringify(result.user));

        showMessage(otpMessage, "Login successful. Opening your dashboard...", "success");

        const role = String(result.user.role || "").toUpperCase();

        let destination;

        if (role === "COMPANY") {
          destination = "/company-dashboard";
        } else if (role === "JOB_SEEKER") {
          destination = "/dashboard";
        } else {
          throw new Error("Your account has an unsupported role. Contact support.");
        }

        navigate.replace(takeRedirect(role, destination));
      } catch (error) {
        showMessage(otpMessage, error.message, "error");
      } finally {
        requestInProgress = false;

        setBusy(
          verifyButton,
          verifyButtonText,
          false,
          "Verifying...",
          "Verify and continue"
        );
      }
    });

    resendButton.addEventListener("click", async () => {
      if (requestInProgress || resendSecondsRemaining > 0) return;

      if (!loginEmail || !loginPassword) {
        showMessage(
          otpMessage,
          "Your login details are missing. Go back and enter your password again.",
          "error"
        );
        return;
      }

      requestInProgress = true;
      resendButton.disabled = true;
      clearMessage(otpMessage);

      try {
        const result = await apiRequest("/auth/resend-login-otp", {
          email: loginEmail,
          password: loginPassword
        });

        showMessage(
          otpMessage,
          result.message || "A new verification code was sent.",
          "success"
        );

        otpInput.value = "";
        startResendCooldown(60);
        otpInput.focus();
      } catch (error) {
        showMessage(otpMessage, error.message, "error");

        // A server-side cooldown may still be active.
        startResendCooldown(60);
      } finally {
        requestInProgress = false;
        updateResendButton();
      }
    });

    backButton.addEventListener("click", () => {
      showLoginStep();
      emailInput.value = loginEmail;
      emailInput.focus();
    });

    // Automatically remove whitespace from pasted OTPs.
      otpInput.addEventListener("input", () => {
      otpInput.value = otpInput.value.replace(/\D/g, "").slice(0, 6);
    });
  
}
