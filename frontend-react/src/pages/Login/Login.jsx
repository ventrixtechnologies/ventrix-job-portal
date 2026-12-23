import { usePage } from "../../hooks/usePage.js";
import OAuthButtons from "../../components/OAuthButtons.jsx";
import css from "./Login.css?inline";
import setupPage from "./Login.page.js";

export default function Login() {
  usePage({
    title: "Login | VentrixCarros",
    description: "Securely log in to your VentrixCarros AI Job Portal account.",
    css,
    bodyClass: "",
    setup: setupPage,
  });

  return (
    <>
      {" "}
      <header className="header">
        {" "}
        <div className="header-left">
          <a className="back-home" href="/" aria-label="Back to home" title="Back to home">
            <span aria-hidden="true">←</span>
          </a>
        <a className="brand" href="/" aria-label="VentrixCarros home">
          {" "}
          <img
            src="/logo.png"
            alt="VentrixCarros logo"
            onError={function (event) {
              (function () {
                this.style.display = "none";
              }).call(event.currentTarget);
            }}
          />{" "}
        </a>{" "}
        </div>
        <div className="header-right">
          {" "}
          New here? <a href="/signup">Create account</a>{" "}
        </div>{" "}
      </header>{" "}
      <main className="page">
        {" "}
        <section className="intro">
          {" "}
          <div className="eyebrow">YOUR CAREER. YOUR FUTURE.</div>{" "}
          <h1>
            Build your future with <span>AI-powered</span> career tools.
          </h1>{" "}
          <p>
            {" "}
            Sign in to your VentrixCarros account to explore opportunities, manage applications, improve your
            resume, and move forward in your career.{" "}
          </p>{" "}
          <div className="features">
            {" "}
            <div className="feature">
              {" "}
              <div className="feature-icon">🎯</div>{" "}
              <div>
                {" "}
                <h3>Personalized job opportunities</h3>{" "}
                <p>Access opportunities suited to your career goals and skills.</p>{" "}
              </div>{" "}
            </div>{" "}
            <div className="feature">
              {" "}
              <div className="feature-icon">🤖</div>{" "}
              <div>
                {" "}
                <h3>AI career assistance</h3>{" "}
                <p>Get help preparing resumes and practicing for interviews.</p>{" "}
              </div>{" "}
            </div>{" "}
            <div className="feature">
              {" "}
              <div className="feature-icon">🔐</div>{" "}
              <div>
                {" "}
                <h3>Email OTP security</h3>{" "}
                <p>Confirm your identity using a verification code sent to your email.</p>{" "}
              </div>{" "}
            </div>{" "}
          </div>{" "}
        </section>{" "}
        <section className="card">
          {" "}
          <div id="loginSection">
            {" "}
            <div className="card-heading">
              {" "}
              <h2>Welcome back!</h2> <p>Enter your account details to continue.</p>{" "}
            </div>{" "}
            <div id="loginMessage" className="message" role="alert" aria-live="polite"></div>{" "}
            <form id="loginForm">
              {" "}
              <div className="form-group">
                {" "}
                <label htmlFor="emailInput">Email address</label>{" "}
                <input
                  type="email"
                  id="emailInput"
                  name="email"
                  placeholder="you@example.com"
                  autoComplete="username"
                  maxLength="254"
                  required
                />{" "}
              </div>{" "}
              <div className="form-group">
                {" "}
                <label htmlFor="passwordInput">Password</label>{" "}
                <div className="input-wrap">
                  {" "}
                  <input
                    type="password"
                    id="passwordInput"
                    name="password"
                    className="password-input"
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                  />{" "}
                  <button type="button" className="toggle-password" id="togglePassword">
                    Show
                  </button>{" "}
                </div>{" "}
              </div>{" "}
              <div className="form-options">
                {" "}
                <label className="remember">
                  {" "}
                  <input type="checkbox" id="rememberMe" defaultChecked /> Remember me{" "}
                </label>{" "}
                <a href="/forgot-password">Forgot password?</a>{" "}
              </div>{" "}
              <button type="submit" className="primary-btn" id="loginButton">
                {" "}
                <span id="loginButtonText">Login to your account</span>{" "}
              </button>{" "}
            </form>{" "}
            <div className="divider">or continue with</div>{" "}
            <OAuthButtons />{" "}
            <p className="signup-link">
              {" "}
              {"Don't have an account?"} <a href="/signup">Sign up</a>{" "}
            </p>{" "}
            <p className="security-note"> 🔒 Your account is protected by email verification. </p>{" "}
          </div>{" "}
          <div id="otpSection" hidden>
            {" "}
            <div className="otp-icon">✉️</div>{" "}
            <div className="card-heading">
              {" "}
              <h2>Verify your email</h2>{" "}
              <p>
                {" "}
                We sent a six-digit login code to <span className="otp-email" id="otpEmail"></span>. Enter it
                below to finish logging in.{" "}
              </p>{" "}
            </div>{" "}
            <div id="otpMessage" className="message" role="alert" aria-live="polite"></div>{" "}
            <form id="otpForm">
              {" "}
              <div className="form-group">
                {" "}
                <label htmlFor="otpInput">Six-digit verification code</label>{" "}
                <input
                  type="text"
                  id="otpInput"
                  name="otp"
                  className="otp-input"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6}"
                  minLength="6"
                  maxLength="6"
                  placeholder="••••••"
                  aria-describedby="otpHelp"
                  required
                />{" "}
                <p id="otpHelp" style={{ fontSize: "12px", color: "#64748b", marginTop: "8px" }}>
                  {" "}
                  The code expires after five minutes.{" "}
                </p>{" "}
              </div>{" "}
              <button type="submit" className="primary-btn" id="verifyButton">
                {" "}
                <span id="verifyButtonText">Verify and continue</span>{" "}
              </button>{" "}
            </form>{" "}
            <div className="otp-actions">
              {" "}
              <button type="button" className="text-btn" id="backButton">
                {" "}
                ← Back to login{" "}
              </button>{" "}
              <button type="button" className="text-btn" id="resendButton">
                {" "}
                Resend code{" "}
              </button>{" "}
            </div>{" "}
            <p className="security-note"> 🔒 Never share your verification code with anyone. </p>{" "}
          </div>{" "}
        </section>{" "}
      </main>{" "}
      <footer className="footer">
        {" "}
        © <span id="currentYear"></span> VentrixCarros. All rights reserved.{" "}
      </footer>{" "}
    </>
  );
}
