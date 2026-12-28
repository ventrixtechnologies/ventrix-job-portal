import { usePage } from "../../hooks/usePage.js";
import OAuthButtons from "../../components/OAuthButtons.jsx";
import css from "./Signup.css?inline";
import setupPage from "./Signup.page.js";

export default function Signup() {
  usePage({
    title: "Sign Up | VentrixCarros",
    description: "Create your VentrixCarros career account.",
    css,
    bodyClass: "",
    setup: setupPage,
  });

  return (
    <>
      {" "}
      <div className="page-wrapper">
        {" "}
        <div className="background-circle"></div>{" "}
        <header className="site-header">
          {" "}
          <div className="container navbar">
            {" "}
            <a href="/" className="logo" aria-label="VentrixCarros home">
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
            <a href="/" className="back-link">
              ← Back to home
            </a>{" "}
          </div>{" "}
        </header>{" "}
        <main className="signup-main">
          {" "}
          <section className="intro-content">
            {" "}
            <p className="section-label">Start your journey</p>{" "}
            <h1>
              {" "}
              Build your path to a <span>better opportunity.</span>{" "}
            </h1>{" "}
            <p className="intro-description">
              {" "}
              Create your free VentrixCarros account and discover jobs, internships, career tools, and
              opportunities made for you.{" "}
            </p>{" "}
            <ul className="benefit-list">
              {" "}
              <li>
                {" "}
                <span className="benefit-icon">✓</span>{" "}
                <span>Discover jobs matched to your skills.</span>{" "}
              </li>{" "}
              <li>
                {" "}
                <span className="benefit-icon">♡</span>{" "}
                <span>Save jobs and manage your applications.</span>{" "}
              </li>{" "}
              <li>
                {" "}
                <span className="benefit-icon">↗</span>{" "}
                <span>Improve your resume and interview confidence.</span>{" "}
              </li>{" "}
            </ul>{" "}
          </section>{" "}
          <section className="signup-card" aria-labelledby="signupTitle">
            {" "}
            <div id="signupStep">
              {" "}
              <div className="signup-card-header">
                {" "}
                <h2 id="signupTitle">Create your account</h2>{" "}
                <p>Join VentrixCarros and start exploring opportunities.</p>{" "}
              </div>{" "}
              <div id="formMessage" className="message" role="alert" aria-live="polite"></div>{" "}
              <form id="signupForm" className="signup-form">
                {" "}
                <div className="form-row">
                  {" "}
                  <div className="form-group">
                    {" "}
                    <label className="form-label" htmlFor="firstName">
                      First name
                    </label>{" "}
                    <input
                      className="form-input"
                      id="firstName"
                      name="firstName"
                      type="text"
                      placeholder="First name"
                      autoComplete="given-name"
                      maxLength="60"
                      required
                    />{" "}
                  </div>{" "}
                  <div className="form-group">
                    {" "}
                    <label className="form-label" htmlFor="lastName">
                      Last name
                    </label>{" "}
                    <input
                      className="form-input"
                      id="lastName"
                      name="lastName"
                      type="text"
                      placeholder="Last name"
                      autoComplete="family-name"
                      maxLength="60"
                      required
                    />{" "}
                  </div>{" "}
                </div>{" "}
                <div className="form-group">
                  {" "}
                  <label className="form-label" htmlFor="email">
                    Email address
                  </label>{" "}
                  <input
                    className="form-input"
                    id="email"
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    autoComplete="email"
                    maxLength="254"
                    required
                  />{" "}
                </div>{" "}
                <div className="form-group">
                  {" "}
                  <label className="form-label" htmlFor="role">
                    I am signing up as
                  </label>{" "}
                  <select className="form-select" id="role" name="role" required>
                    <option value="job-seeker">Job seeker</option>

                    <option value="student">Student or fresher</option>
                  </select>{" "}
                </div>{" "}
                <div className="form-group">
                  {" "}
                  <label className="form-label" htmlFor="password">
                    Create password
                  </label>{" "}
                  <div className="password-wrapper">
                    {" "}
                    <input
                      className="form-input password-input"
                      id="password"
                      name="password"
                      type="password"
                      placeholder="At least 8 characters"
                      autoComplete="new-password"
                      minLength="8"
                      maxLength="72"
                      required
                    />{" "}
                    <button className="toggle-password" id="togglePassword" type="button">
                      {" "}
                      Show{" "}
                    </button>{" "}
                  </div>{" "}
                </div>{" "}
                <label className="terms-option">
                  {" "}
                  <input id="terms" name="terms" type="checkbox" required />{" "}
                  <span>
                    {" "}
                    I agree to the{" "}
                    <a href="/terms-and-conditions" target="_blank" rel="noopener">
                      Terms and Conditions
                    </a>{" "}
                    and{" "}
                    <a href="/privacy" target="_blank" rel="noopener">
                      Privacy Policy
                    </a>
                    .{" "}
                  </span>{" "}
                </label>{" "}
                <button className="submit-button" id="submitButton" type="submit">
                  {" "}
                  Send verification code{" "}
                </button>{" "}
              </form>{" "}
              <div className="divider">or continue with</div>{" "}
              <OAuthButtons />{" "}
              <p className="login-note">
                {" "}
                Already have an account? <a href="/login">Log in</a>{" "}
              </p>{" "}
            </div>{" "}
            <div id="otpStep" hidden>
              {" "}
              <div className="signup-card-header">
                {" "}
                <h2>Verify your email</h2>{" "}
                <p className="otp-subtitle" id="otpSubtitle">
                  {" "}
                  Enter the six-digit verification code sent to your email.{" "}
                </p>{" "}
              </div>{" "}
              <div id="otpMessage" className="message" role="alert" aria-live="polite"></div>{" "}
              <form id="otpForm" className="signup-form">
                {" "}
                <div className="form-group">
                  {" "}
                  <label className="form-label" htmlFor="otp1">
                    Verification code
                  </label>{" "}
                  <div className="otp-inputs">
                    {" "}
                    <input
                      className="otp-input"
                      id="otp1"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength="1"
                      aria-label="Digit 1"
                      required
                    />{" "}
                    <input
                      className="otp-input"
                      id="otp2"
                      type="text"
                      inputMode="numeric"
                      maxLength="1"
                      aria-label="Digit 2"
                      required
                    />{" "}
                    <input
                      className="otp-input"
                      id="otp3"
                      type="text"
                      inputMode="numeric"
                      maxLength="1"
                      aria-label="Digit 3"
                      required
                    />{" "}
                    <input
                      className="otp-input"
                      id="otp4"
                      type="text"
                      inputMode="numeric"
                      maxLength="1"
                      aria-label="Digit 4"
                      required
                    />{" "}
                    <input
                      className="otp-input"
                      id="otp5"
                      type="text"
                      inputMode="numeric"
                      maxLength="1"
                      aria-label="Digit 5"
                      required
                    />{" "}
                    <input
                      className="otp-input"
                      id="otp6"
                      type="text"
                      inputMode="numeric"
                      maxLength="1"
                      aria-label="Digit 6"
                      required
                    />{" "}
                  </div>{" "}
                </div>{" "}
                <button className="submit-button" id="verifyButton" type="submit">
                  {" "}
                  Verify email and create account{" "}
                </button>{" "}
              </form>{" "}
              <p className="resend-line">
                {" "}
                {"Didn't receive the email?"}{" "}
                <button id="resendButton" type="button" disabled>
                  {" "}
                  Resend code (<span id="resendTimer">60</span>
                  s){" "}
                </button>{" "}
              </p>{" "}
              <button className="back-to-signup" id="backToSignup" type="button">
                {" "}
                ← Back to signup{" "}
              </button>{" "}
              <p className="security-note">
                {" "}
                For your security, never share your verification code with anyone.{" "}
              </p>{" "}
            </div>{" "}
          </section>{" "}
        </main>{" "}
        <footer className="footer">
          {" "}
          © <span id="currentYear"></span> VentrixCarros. All rights reserved.{" "}
        </footer>{" "}
      </div>{" "}
    </>
  );
}
