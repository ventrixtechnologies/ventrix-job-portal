import { usePage } from "../../hooks/usePage.js";
import css from "./Salary.css?inline";
import setupPage from "./Salary.page.js";
import BackToDashboard from "../../components/BackToDashboard.jsx";
import { getToken, getUserRole } from "../../auth.js";

export default function Salary() {
  usePage({
    title: "Salary Insights | VentrixCarros",
    description:
      "Explore salary estimates and career insights with VentrixCarros.",
    css,
    bodyClass: "",
    setup: setupPage,
  });

  // Job seekers already get the fixed top bar from SeekerSidebar.
  const isSeeker = Boolean(getToken()) && getUserRole() === "JOB_SEEKER";

  return (
    <>
      {" "}
      <header className="topbar" hidden={isSeeker}>
        {" "}
        <div className="container nav">
          {" "}
          <a className="brand" href="/">
            {" "}
            <img
              src="/logo.png"
              alt="Ventrix CareerOS"
              className="brand-logo"
            />{" "}
          </a>{" "}
          <div className="nav-actions">
            {" "}
            <BackToDashboard className="nav-link" homeLabel="Home" />{" "}
            <a className="nav-link dashboard-link" href="/dashboard">
              {" "}
              Dashboard{" "}
            </a>{" "}
            <a className="profile-link" href="/profile" aria-label="My Profile">
              {" "}
              <svg
                width="21"
                height="21"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                {" "}
                <circle cx="12" cy="8" r="4"></circle>{" "}
                <path d="M5 21v-2a7 7 0 0 1 14 0v2"></path>{" "}
              </svg>{" "}
            </a>{" "}
          </div>{" "}
        </div>{" "}
      </header>{" "}
      <section className="hero">
        {" "}
        <div className="container">
          {" "}
          <span className="eyebrow">Career intelligence</span>{" "}
          <h1>
            Know your worth.
            <br />
            Plan your next move.
          </h1>{" "}
          <p>
            {" "}
            Explore an indicative salary range based on your target role,
            location and experience. Use the insights to plan your skills and
            prepare for salary conversations.{" "}
          </p>{" "}
        </div>{" "}
      </section>{" "}
      <main className="main">
        {" "}
        <div className="container layout">
          {" "}
          <section className="card form-card" aria-labelledby="formTitle">
            {" "}
            <h2 className="card-title" id="formTitle">
              Build your salary profile
            </h2>{" "}
            <p className="card-subtitle">
              Add a few details to create your estimate.
            </p>{" "}
            <form id="salaryForm">
              {" "}
              <div className="field">
                {" "}
                <label htmlFor="jobRole">Target job role</label>{" "}
                <input
                  id="jobRole"
                  name="jobRole"
                  type="text"
                  placeholder="e.g. Frontend Developer"
                  defaultValue="Frontend Developer"
                  maxLength="150"
                  required
                />{" "}
              </div>{" "}
              <div className="field">
                {" "}
                <label htmlFor="location">Preferred location</label>{" "}
                <select id="location" name="location">
                  <option value="India">India</option>

                  <option value="Bengaluru">Bengaluru</option>

                  <option value="Hyderabad">Hyderabad</option>

                  <option value="Pune">Pune</option>

                  <option value="Mumbai">Mumbai</option>

                  <option value="Delhi NCR">Delhi NCR</option>

                  <option value="Chennai">Chennai</option>

                  <option value="Remote (India)">Remote (India)</option>
                </select>{" "}
              </div>{" "}
              <div className="field">
                {" "}
                <label>Experience level</label>{" "}
                <div
                  className="experience-grid"
                  role="group"
                  aria-label="Experience level"
                >
                  {" "}
                  <button
                    className="exp-btn active"
                    type="button"
                    data-experience="Entry level"
                    aria-pressed="true"
                  >
                    {" "}
                    Entry level{" "}
                  </button>{" "}
                  <button
                    className="exp-btn"
                    type="button"
                    data-experience="1–2 years"
                    aria-pressed="false"
                  >
                    {" "}
                    1–2 years{" "}
                  </button>{" "}
                  <button
                    className="exp-btn"
                    type="button"
                    data-experience="3–5 years"
                    aria-pressed="false"
                  >
                    {" "}
                    3–5 years{" "}
                  </button>{" "}
                  <button
                    className="exp-btn"
                    type="button"
                    data-experience="5+ years"
                    aria-pressed="false"
                  >
                    {" "}
                    5+ years{" "}
                  </button>{" "}
                </div>{" "}
              </div>{" "}
              <div className="field">
                {" "}
                <label htmlFor="skills">Your skills</label>{" "}
                <textarea
                  id="skills"
                  name="skills"
                  placeholder="e.g. JavaScript, React, HTML, CSS"
                  defaultValue="JavaScript, React, HTML, CSS"
                />{" "}
                <div className="hint">Separate skills with commas.</div>{" "}
              </div>{" "}
              <button className="primary-btn" id="analyzeButton" type="submit">
                {" "}
                Generate salary insights →{" "}
              </button>{" "}
              <p className="form-note">
                {" "}
                Estimates are illustrative and should be validated against
                current job offers.{" "}
              </p>{" "}
            </form>{" "}
          </section>{" "}
          <div className="right-column">
            {" "}
            <section className="card results-card" aria-live="polite">
              {" "}
              <div className="results-head">
                {" "}
                <h2>Your salary report</h2>{" "}
                <span className="status" id="reportStatus">
                  Waiting for details
                </span>{" "}
              </div>{" "}
              <div className="empty-state" id="salaryEmpty">
                {" "}
                <div>
                  {" "}
                  <div className="empty-icon">₹</div>{" "}
                  <h3>Your report starts here</h3>{" "}
                  <p>
                    {" "}
                    Complete your profile and select “Generate salary insights”
                    to see an indicative salary range and practical career
                    guidance.{" "}
                  </p>{" "}
                </div>{" "}
              </div>{" "}
              <div className="loading" id="salaryLoading">
                {" "}
                <div className="spinner"></div>{" "}
                <strong>Preparing your AI salary estimate…</strong>{" "}
                <p>
                  Analyzing your selected role, location and experience.
                </p>{" "}
              </div>{" "}
              <div className="results" id="salaryResults">
                {" "}
                <div className="salary-hero">
                  {" "}
                  <div className="salary-meta" id="salaryLocation">
                    India · Entry level
                  </div>{" "}
                  <div className="salary-role" id="salaryRole">
                    Frontend Developer
                  </div>{" "}
                  <div className="salary-label">
                    Indicative annual salary range
                  </div>{" "}
                  <div className="salary-number" id="salaryRange">
                    ₹4–8 LPA
                  </div>{" "}
                  <div className="salary-foot">
                    {" "}
                    LPA = lakh rupees per annum · Illustrative estimate{" "}
                  </div>{" "}
                </div>{" "}
                <div className="insight-grid">
                  {" "}
                  <article className="insight">
                    {" "}
                    <h3>Market perspective</h3>{" "}
                    <p id="marketPosition">
                      Your estimate will appear here.
                    </p>{" "}
                  </article>{" "}
                  <article className="insight">
                    {" "}
                    <h3>Suggested next steps</h3> <ul id="nextSteps"></ul>{" "}
                  </article>{" "}
                </div>{" "}
                <h3 className="section-heading">Skills to strengthen</h3>{" "}
                <div className="skill-list" id="skillList"></div>{" "}
                <div className="actions">
                  {" "}
                  <button
                    className="secondary-btn"
                    id="saveInsights"
                    type="button"
                  >
                    {" "}
                    Save report{" "}
                  </button>{" "}
                  <button
                    className="secondary-btn"
                    id="downloadInsights"
                    type="button"
                  >
                    {" "}
                    Download PDF{" "}
                  </button>{" "}
                  <button
                    className="secondary-btn"
                    id="editProfile"
                    type="button"
                  >
                    {" "}
                    Edit profile{" "}
                  </button>{" "}
                </div>{" "}
                <p className="disclaimer">
                  {" "}
                  Important: this page provides AI-generated indicative planning
                  ranges, not verified live market data or a guaranteed salary.
                  Actual compensation varies by company, industry, interview
                  performance and market conditions.{" "}
                </p>{" "}
              </div>{" "}
            </section>{" "}
            <section className="card comparison" id="comparisonSection" hidden>
              {" "}
              <h2>Related role benchmarks</h2>{" "}
              <p>
                Illustrative ranges for adjacent roles at the selected
                experience level.
              </p>{" "}
              <div className="comparison-grid" id="comparisonGrid"></div>{" "}
            </section>{" "}
            <section className="card history-card">
              {" "}
              <div className="history-head">
                {" "}
                <h2>Saved salary reports</h2>{" "}
                <button
                  className="secondary-btn"
                  id="refreshHistory"
                  type="button"
                >
                  {" "}
                  Refresh history{" "}
                </button>{" "}
              </div>{" "}
              <div className="history-list" id="historyList">
                {" "}
                <p className="history-empty">Loading saved reports...</p>{" "}
              </div>{" "}
            </section>{" "}
          </div>{" "}
        </div>{" "}
      </main>{" "}
      <div className="toast" id="toast" role="status"></div>{" "}
    </>
  );
}
