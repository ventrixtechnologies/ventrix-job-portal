import { trackEvent } from "../../metaPixel.js";
// Page behaviour ported from frontend/signup.html.
// It runs once after the page mounts. listen() and timers are cleaned up on unmount.
import { API_ORIGIN } from "../../config.js";

import { takeRedirect, hasActiveSession, dashboardPath } from "../../auth.js";

export default function setupPage({ navigate, listen, unlisten, timers }) {

  // Already logged in: go to the dashboard instead of creating another account.
  if (hasActiveSession()) {
    navigate.replace(dashboardPath());
    return;
  }


    // Backend base URL. The Express server should be running on port 5000.
    const API_BASE_URL = API_ORIGIN + "/api/v1";

    const signupStep = document.getElementById("signupStep");
    const otpStep = document.getElementById("otpStep");
    const signupForm = document.getElementById("signupForm");
    const otpForm = document.getElementById("otpForm");

    const firstNameInput = document.getElementById("firstName");
    const lastNameInput = document.getElementById("lastName");
    const emailInput = document.getElementById("email");
    const roleInput = document.getElementById("role");
    const passwordInput = document.getElementById("password");
    const termsInput = document.getElementById("terms");

    const submitButton = document.getElementById("submitButton");
    const verifyButton = document.getElementById("verifyButton");
    const resendButton = document.getElementById("resendButton");
    const otpSubtitle = document.getElementById("otpSubtitle");

    const formMessage = document.getElementById("formMessage");
    const otpMessage = document.getElementById("otpMessage");
    const otpInputs = Array.from(document.querySelectorAll(".otp-input"));

    let pendingSignup = null;
    let resendDeadline = 0;
    let countdownInterval = null;
    let requestInProgress = false;

    document.getElementById("currentYear").textContent =
      new Date().getFullYear();

    // Send JSON requests to the Express API.
    async function apiPost(path, payload) {
      let response;

      try {
        response = await fetch(`${API_BASE_URL}${path}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Accept": "application/json"
          },
          body: JSON.stringify(payload)
        });
      } catch (error) {
        throw new Error(
          "Cannot connect to the backend. Check that your backend is running at https://ventrixcarros-backend.onrender.com."
        );
      }

      let result;

      try {
        result = await response.json();
      } catch {
        throw new Error(
          "The backend returned an unexpected response. Check the backend terminal."
        );
      }

      if (!response.ok || result.success === false) {
        throw new Error(
          result.message || `Request failed with status ${response.status}.`
        );
      }

      return result;
    }

    function showMessage(element, message, type = "error") {
      element.textContent = message;
      element.className = `message show ${type}`;
    }

    function clearMessage(element) {
      element.textContent = "";
      element.className = "message";
    }

    function setButtonLoading(button, loading, loadingText, normalText) {
      button.disabled = loading;
      button.textContent = loading ? loadingText : normalText;
    }

    function normalizeEmail(email) {
      return email.trim().toLowerCase();
    }

    function getBackendRole(selectedRole) {
      if (selectedRole === "employer") {
        return "COMPANY";
      }

      return "JOB_SEEKER";
    }

    function getFullName() {
      return `${firstNameInput.value.trim()} ${lastNameInput.value.trim()}`
        .replace(/\s+/g, " ")
        .trim();
    }

    function showOtpStep() {
      signupStep.hidden = true;
      otpStep.hidden = false;

      otpSubtitle.innerHTML =
        'Enter the six-digit code sent to <span class="otp-email"></span>.';

      otpSubtitle.querySelector(".otp-email").textContent =
        pendingSignup.email;

      otpInputs.forEach(input => input.value = "");
      clearMessage(otpMessage);
      otpInputs[0].focus();
    }

    function showSignupStep() {
      otpStep.hidden = true;
      signupStep.hidden = false;
      clearMessage(otpMessage);
      clearMessage(formMessage);
      stopCountdown();
    }

    // Keep the timer span intact when updating the resend countdown.
    function startResendCountdown(seconds = 60) {
      stopCountdown();

      resendDeadline = Date.now() + seconds * 1000;
      resendButton.disabled = true;

      function updateCountdown() {
        const remaining = Math.max(
          0,
          Math.ceil((resendDeadline - Date.now()) / 1000)
        );

        const timer = document.getElementById("resendTimer");
        if (timer) timer.textContent = String(remaining);

        if (remaining <= 0) {
          stopCountdown();
          resendButton.disabled = false;
          resendButton.textContent = "Resend code";
        }
      }

      // Rebuild the button's timer markup safely on every cooldown.
      resendButton.innerHTML =
        'Resend code in <span id="resendTimer"></span>s';

      updateCountdown();
      countdownInterval = timers.setInterval(updateCountdown, 250);
    }

    function stopCountdown() {
      if (countdownInterval !== null) {
        timers.clearInterval(countdownInterval);
        countdownInterval = null;
      }
    }

    // Toggle password visibility.
    document.getElementById("togglePassword").addEventListener("click", () => {
      const button = document.getElementById("togglePassword");
      const isPassword = passwordInput.type === "password";

      passwordInput.type = isPassword ? "text" : "password";
      button.textContent = isPassword ? "Hide" : "Show";
    });

    // STEP 1: Request an email OTP.
    signupForm.addEventListener("submit", async event => {
      event.preventDefault();

      if (requestInProgress) return;

      clearMessage(formMessage);

      const firstName = firstNameInput.value.trim();
      const lastName = lastNameInput.value.trim();
      const email = normalizeEmail(emailInput.value);
      const password = passwordInput.value;

      if (!firstName || !lastName) {
        showMessage(formMessage, "Please enter your first and last name.");
        return;
      }

      if (!emailInput.checkValidity()) {
        showMessage(formMessage, "Please enter a valid email address.");
        emailInput.focus();
        return;
      }

      if (password.length < 8 || password.length > 72) {
        showMessage(
          formMessage,
          "Your password must be between 8 and 72 characters."
        );
        passwordInput.focus();
        return;
      }

      if (!termsInput.checked) {
        showMessage(
          formMessage,
          "Please agree to the Terms of Service and Privacy Policy."
        );
        return;
      }

      pendingSignup = {
        name: `${firstName} ${lastName}`.replace(/\s+/g, " ").trim(),
        email,
        password,
        role: getBackendRole(roleInput.value)
      };

      requestInProgress = true;
      setButtonLoading(
        submitButton,
        true,
        "Sending verification code...",
        "Send verification code"
      );

      try {
        await apiPost("/auth/send-otp", {
          email: pendingSignup.email
        });

        showOtpStep();
        startResendCountdown(60);

        showMessage(
          otpMessage,
          "Verification code sent. Check your inbox and spam folder.",
          "success"
        );
      } catch (error) {
        showMessage(formMessage, error.message);
      } finally {
        requestInProgress = false;
        setButtonLoading(
          submitButton,
          false,
          "Sending verification code...",
          "Send verification code"
        );
      }
    });

    // Allow users to enter one OTP digit in each box.
    otpInputs.forEach((input, index) => {
      input.addEventListener("input", () => {
        input.value = input.value.replace(/\D/g, "").slice(-1);

        if (input.value && index < otpInputs.length - 1) {
          otpInputs[index + 1].focus();
        }
      });

      input.addEventListener("keydown", event => {
        if (
          event.key === "Backspace" &&
          !input.value &&
          index > 0
        ) {
          otpInputs[index - 1].focus();
        }

        if (event.key === "ArrowLeft" && index > 0) {
          otpInputs[index - 1].focus();
        }

        if (
          event.key === "ArrowRight" &&
          index < otpInputs.length - 1
        ) {
          otpInputs[index + 1].focus();
        }
      });

      input.addEventListener("paste", event => {
        event.preventDefault();

        const pasted = event.clipboardData
          .getData("text")
          .replace(/\D/g, "")
          .slice(0, 6);

        pasted.split("").forEach((digit, digitIndex) => {
          if (otpInputs[digitIndex]) {
            otpInputs[digitIndex].value = digit;
          }
        });

        const nextEmpty = otpInputs.find(field => !field.value);

        if (nextEmpty) {
          nextEmpty.focus();
        } else {
          otpInputs[otpInputs.length - 1].focus();
        }
      });
    });

    // STEP 2: Verify the OTP, then create the account.
    otpForm.addEventListener("submit", async event => {
      event.preventDefault();

      if (requestInProgress) return;

      clearMessage(otpMessage);

      const otp = otpInputs.map(input => input.value).join("");

      if (!pendingSignup) {
        showMessage(
          otpMessage,
          "Your signup session has expired. Please start again."
        );
        showSignupStep();
        return;
      }

      if (!/^\d{6}$/.test(otp)) {
        showMessage(
          otpMessage,
          "Enter all six digits of the verification code."
        );
        return;
      }

      requestInProgress = true;
      setButtonLoading(
        verifyButton,
        true,
        "Verifying and creating account...",
        "Verify email and create account"
      );

      try {
        // First, verify the code.
        const verification = await apiPost("/auth/verify-otp", {
          email: pendingSignup.email,
          otp
        });

        const verificationToken = verification.verificationToken;

        if (!verificationToken) {
          throw new Error(
            "The backend did not return a verification token. Check the verify-otp endpoint."
          );
        }

        // Then, create the account using the verification token.
        const signupResult = await apiPost("/auth/signup", {
          name: pendingSignup.name,
          email: pendingSignup.email,
          password: pendingSignup.password,
          role: pendingSignup.role,
          verificationToken
        });

        if (!signupResult.token || !signupResult.user) {
          throw new Error(
            "Account was created without a session token. Please log in."
          );
        }

        stopCountdown();

        localStorage.removeItem("ventrixToken");
        sessionStorage.removeItem("ventrixToken");
        localStorage.removeItem("ventrixUser");
        sessionStorage.removeItem("ventrixUser");

        localStorage.setItem("ventrixToken", signupResult.token);
        localStorage.setItem("ventrixUser", JSON.stringify(signupResult.user));

        trackEvent("CompleteRegistration", {
          content_name: String(signupResult.user.role || "").toUpperCase() === "COMPANY" ? "Company" : "Job seeker",
        });

        pendingSignup = null;
        signupForm.reset();
        otpForm.reset();

        showMessage(
          otpMessage,
          "Account created! Let's set up your profile...",
          "success"
        );

        verifyButton.textContent = "Account created";

        const role = String(signupResult.user.role || "").toUpperCase();
        // New job seekers complete their profile first.
        if (role === "JOB_SEEKER") {
          sessionStorage.removeItem("ventrixRedirect");
          navigate.replace("/profile?welcome=1");
          return;
        }

        navigate.replace(takeRedirect(role, "/company-dashboard"));

      } catch (error) {
        showMessage(otpMessage, error.message);
      } finally {
        requestInProgress = false;

        if (pendingSignup) {
          setButtonLoading(
            verifyButton,
            false,
            "Verifying and creating account...",
            "Verify email and create account"
          );
        }
      }
    });

    // STEP 3: Resend the OTP.
    resendButton.addEventListener("click", async () => {
      if (requestInProgress || !pendingSignup) return;

      clearMessage(otpMessage);
      requestInProgress = true;
      resendButton.disabled = true;
      resendButton.textContent = "Sending code...";

      try {
        await apiPost("/auth/send-otp", {
          email: pendingSignup.email
        });

        showMessage(
          otpMessage,
          "A new verification code has been sent to your email.",
          "success"
        );

        startResendCountdown(60);
        otpInputs.forEach(input => input.value = "");
        otpInputs[0].focus();

      } catch (error) {
        showMessage(otpMessage, error.message);

        // If the backend enforces a resend cooldown, wait before retrying.
        startResendCountdown(60);
      } finally {
        requestInProgress = false;
      }
    });

    document.getElementById("backToSignup").addEventListener("click", () => {
      if (requestInProgress) return;
      pendingSignup = null;
      showSignupStep();
    });

    // If the user edits the email while on the signup step, the next submission
    // will send a new OTP to the updated email address.
  
}
