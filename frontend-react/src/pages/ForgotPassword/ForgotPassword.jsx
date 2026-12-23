import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { usePage } from "../../hooks/usePage.js";
import { API_ORIGIN } from "../../config.js";
import css from "../Login/Login.css?inline";

const API_BASE_URL = API_ORIGIN + "/api/v1";

async function postJson(path, body) {
  let response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
  } catch {
    throw new Error("Cannot connect to the server. Please try again in a moment.");
  }

  const result = await response.json().catch(() => ({}));

  if (!response.ok || result.success === false) {
    throw new Error(result.message || "Something went wrong. Please try again.");
  }

  return result;
}

export default function ForgotPassword() {
  usePage({
    title: "Reset password | VentrixCarros",
    description: "Reset the password for your VentrixCarros account.",
    css,
    bodyClass: ""
  });

  const navigate = useNavigate();
  const [step, setStep] = useState("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);

  async function requestCode(event) {
    event?.preventDefault();
    if (busy) return;

    const cleanEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setMessage({ type: "error", text: "Please enter a valid email address." });
      return;
    }

    setBusy(true);
    setMessage(null);

    try {
      const result = await postJson("/auth/forgot-password", { email: cleanEmail });
      setEmail(cleanEmail);
      setStep("reset");
      setMessage({ type: "success", text: result.message });
    } catch (error) {
      setMessage({ type: "error", text: error.message });
    } finally {
      setBusy(false);
    }
  }

  async function resetPassword(event) {
    event.preventDefault();
    if (busy) return;

    if (!/^\d{6}$/.test(otp.trim())) {
      setMessage({ type: "error", text: "Enter the six-digit code from your email." });
      return;
    }

    if (password.length < 8 || password.length > 72) {
      setMessage({ type: "error", text: "Password must contain between 8 and 72 characters." });
      return;
    }

    if (password !== confirmPassword) {
      setMessage({ type: "error", text: "The two passwords do not match." });
      return;
    }

    setBusy(true);
    setMessage(null);

    try {
      const result = await postJson("/auth/reset-password", {
        email,
        otp: otp.trim(),
        newPassword: password
      });

      setStep("done");
      setMessage({ type: "success", text: result.message });
    } catch (error) {
      setMessage({ type: "error", text: error.message });
    } finally {
      setBusy(false);
    }
  }

  const messageBox = (
    <div
      className={message ? `message show ${message.type}` : "message"}
      role="alert"
      aria-live="polite"
    >
      {message?.text}
    </div>
  );

  return (
    <>
      <header className="header">
        <a className="brand" href="/" aria-label="VentrixCarros home">
          <img src="/logo.png" alt="VentrixCarros logo" />
        </a>
        <div className="header-right">
          Remembered it? <a href="/login">Log in</a>
        </div>
      </header>

      <main className="page">
        <section className="intro">
          <div className="eyebrow">ACCOUNT RECOVERY</div>
          <h1>
            Get back into your <span>account</span>.
          </h1>
          <p>
            Enter the email you use for VentrixCarros. We will send you a six-digit code so you can
            choose a new password.
          </p>
        </section>

        <section className="card">
          {step === "email" && (
            <div>
              <div className="card-heading">
                <h2>Forgot your password?</h2>
                <p>{"We'll email you a code to reset it."}</p>
              </div>
              {messageBox}
              <form onSubmit={requestCode}>
                <div className="form-group">
                  <label htmlFor="resetEmail">Email address</label>
                  <input
                    type="email"
                    id="resetEmail"
                    placeholder="you@example.com"
                    autoComplete="username"
                    maxLength="180"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="primary-btn" disabled={busy}>
                  <span>{busy ? "Sending code..." : "Send reset code"}</span>
                </button>
              </form>
              <p className="signup-link">
                <a href="/login">← Back to login</a>
              </p>
            </div>
          )}

          {step === "reset" && (
            <div>
              <div className="otp-icon">✉️</div>
              <div className="card-heading">
                <h2>Choose a new password</h2>
                <p>
                  Enter the code sent to <span className="otp-email">{email}</span> and your new
                  password.
                </p>
              </div>
              {messageBox}
              <form onSubmit={resetPassword}>
                <div className="form-group">
                  <label htmlFor="resetOtp">Six-digit code</label>
                  <input
                    type="text"
                    id="resetOtp"
                    className="otp-input"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    pattern="[0-9]{6}"
                    maxLength="6"
                    placeholder="••••••"
                    value={otp}
                    onChange={(event) => setOtp(event.target.value.replace(/\D/g, ""))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="newPassword">New password</label>
                  <div className="input-wrap">
                    <input
                      type={showPassword ? "text" : "password"}
                      id="newPassword"
                      className="password-input"
                      placeholder="At least 8 characters"
                      autoComplete="new-password"
                      minLength="8"
                      maxLength="72"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      required
                    />
                    <button
                      type="button"
                      className="toggle-password"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>
                <div className="form-group">
                  <label htmlFor="confirmPassword">Confirm new password</label>
                  <input
                    type={showPassword ? "text" : "password"}
                    id="confirmPassword"
                    autoComplete="new-password"
                    minLength="8"
                    maxLength="72"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="primary-btn" disabled={busy}>
                  <span>{busy ? "Saving..." : "Reset password"}</span>
                </button>
              </form>
              <div className="otp-actions">
                <button
                  type="button"
                  className="text-btn"
                  onClick={() => {
                    setStep("email");
                    setMessage(null);
                  }}
                >
                  ← Use a different email
                </button>
                <button type="button" className="text-btn" onClick={requestCode} disabled={busy}>
                  Resend code
                </button>
              </div>
              <p className="security-note"> 🔒 Never share your reset code with anyone. </p>
            </div>
          )}

          {step === "done" && (
            <div>
              <div className="otp-icon">✅</div>
              <div className="card-heading">
                <h2>Password updated</h2>
                <p>You can now log in with your new password.</p>
              </div>
              <button type="button" className="primary-btn" onClick={() => navigate("/login")}>
                <span>Go to login</span>
              </button>
            </div>
          )}
        </section>
      </main>
    </>
  );
}
