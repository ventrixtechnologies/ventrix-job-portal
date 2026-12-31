import { HIRE_APP_URL } from "../../config.js";
import { usePage } from "../../hooks/usePage.js";
import css from "./CompanyDashboard.css?inline";
import setupPage from "./CompanyDashboard.page.js";

export default function CompanyDashboard() {
  usePage({
    title: "Company Dashboard | VentrixCarros",
    description: "Employer workspace on VentrixCarros AI Job Portal.",
    css,
    bodyClass: "",
    setup: setupPage,
  });

  return (
    <div className="company-shell">
      <header className="company-header">
        <a className="company-brand" href="/" aria-label="VentrixCarros Home">
          <img
            src="/logo.png"
            alt="VentrixCarros logo"
            onError={(event) => {
              event.currentTarget.style.display = "none";
            }}
          />
          <span>VentrixCarros</span>
        </a>

        <div className="company-actions">
          <span className="company-badge">Employer / Company</span>
          <button
            type="button"
            id="companyLogoutButton"
            className="company-logout"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="company-main">
        <section className="company-hero">
          <h1>
            Welcome, <span id="companyUserName">Employer</span>
          </h1>
          <p id="companyUserEmail" className="company-email"></p>
        </section>

        <section className="company-notice">
          <h2>Post jobs and review applicants in Ventrix Hire</h2>
          <p>
            Jobs you post in Ventrix Hire appear on this job board, and every
            application, with the candidate's resume, arrives in your Hire
            account.
          </p>
          <a
            href={HIRE_APP_URL}
            className="company-btn"
            target="_blank"
            rel="noopener noreferrer"
          >
            Open Ventrix Hire
          </a>
        </section>

        <div className="company-links">
          <a href="/jobs" className="company-tile company-tile--mint">
            <span className="company-tile-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l4.5 4.5" />
              </svg>
            </span>
            Browse job board
          </a>
          <a href="/" className="company-tile company-tile--gold">
            <span className="company-tile-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M19 12H5M11 6l-6 6 6 6" />
              </svg>
            </span>
            Back to home
          </a>
        </div>
      </main>
    </div>
  );
}
