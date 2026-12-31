import { usePage } from "../../hooks/usePage.js";
import css from "./CoverLetter.css?inline";
import setupPage from "./CoverLetter.page.js";
import BackToDashboard from "../../components/BackToDashboard.jsx";
import { getToken, getUserRole } from "../../auth.js";

export default function CoverLetter() {
  usePage({
    title: "AI Cover Letter Generator | VentrixCarros",
    description: "Generate personalized cover letters with VentrixCarros.",
    css,
    bodyClass: "",
    setup: setupPage,
  });

  // Job seekers already get the fixed top bar from SeekerSidebar.
  const isSeeker = Boolean(getToken()) && getUserRole() === "JOB_SEEKER";

  return (
    <>
      {" "}
      <header className="site-header" hidden={isSeeker}>
        {" "}
        <div className="container navbar">
          {" "}
          <a href="/" className="logo" aria-label="VentrixCarros Home">
            {" "}
            <img
              src="/logo.png"
              alt="VentrixCarros Logo"
              className="logo-image"
            />{" "}
          </a>{" "}
          <div className="header-actions">
            {" "}
            <BackToDashboard className="back-link" homeLabel="← Home" />{" "}
            <a href="/dashboard" className="dashboard-button">
              {" "}
              Dashboard{" "}
            </a>{" "}
            <a
              href="/profile"
              className="profile-icon"
              aria-label="Open profile"
              title="Profile"
            >
              {" "}
              <svg
                xmlns="http://www.w3.org/2000/svg"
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
      <section className="page-hero">
        {" "}
        <div className="container">
          {" "}
          <p className="eyebrow">Career tool</p>{" "}
          <h1>
            {" "}
            Write a cover letter that <span>gets noticed.</span>{" "}
          </h1>{" "}
          <p>
            {" "}
            Create a personalized cover letter using your experience, skills,
            target role, company information, and preferred writing tone.{" "}
          </p>{" "}
        </div>{" "}
      </section>{" "}
      <main className="letter-main">
        {" "}
        <div className="container">
          {" "}
          <div className="letter-layout">
            {" "}
            <section className="panel">
              {" "}
              <div className="panel-heading">
                {" "}
                <h2>Tell us about the opportunity</h2>{" "}
                <p>
                  {" "}
                  Add your personal details, experience, skills, and job
                  details.{" "}
                </p>{" "}
              </div>{" "}
              <div className="form-group">
                {" "}
                <label htmlFor="candidateName">Your full name</label>{" "}
                <input
                  type="text"
                  id="candidateName"
                  placeholder="Enter your full name"
                  autoComplete="name"
                  required
                />{" "}
              </div>{" "}
              <div className="form-group">
                {" "}
                <label htmlFor="jobTitle">Job title</label>{" "}
                <input
                  type="text"
                  id="jobTitle"
                  placeholder="Example: Frontend Developer"
                  required
                />{" "}
              </div>{" "}
              <div className="form-group">
                {" "}
                <label htmlFor="companyName">Company name</label>{" "}
                <input
                  type="text"
                  id="companyName"
                  placeholder="Enter company name"
                  required
                />{" "}
              </div>{" "}
              <div className="form-group">
                {" "}
                <label htmlFor="experience">Your experience</label>{" "}
                <textarea
                  id="experience"
                  placeholder="Describe your work experience, internships, projects, or academic experience..."
                  required
                />{" "}
              </div>{" "}
              <div className="form-group">
                {" "}
                <label htmlFor="skills">Your skills</label>{" "}
                <textarea
                  id="skills"
                  placeholder="Example: HTML, CSS, JavaScript, React, communication, teamwork..."
                  required
                />{" "}
              </div>{" "}
              <div className="form-group">
                {" "}
                <label htmlFor="jobDescription">Job description</label>{" "}
                <textarea
                  id="jobDescription"
                  placeholder="Paste the main responsibilities and requirements from the job description..."
                  required
                />{" "}
              </div>{" "}
              <div className="form-group">
                {" "}
                <label>Writing tone</label>{" "}
                <div className="tone-options">
                  {" "}
                  <button
                    type="button"
                    className="tone-button selected"
                    data-tone="Professional"
                    aria-pressed="true"
                  >
                    {" "}
                    Professional{" "}
                  </button>{" "}
                  <button
                    type="button"
                    className="tone-button"
                    data-tone="Confident"
                    aria-pressed="false"
                  >
                    {" "}
                    Confident{" "}
                  </button>{" "}
                  <button
                    type="button"
                    className="tone-button"
                    data-tone="Friendly"
                    aria-pressed="false"
                  >
                    {" "}
                    Friendly{" "}
                  </button>{" "}
                  <button
                    type="button"
                    className="tone-button"
                    data-tone="Concise"
                    aria-pressed="false"
                  >
                    {" "}
                    Concise{" "}
                  </button>{" "}
                </div>{" "}
              </div>{" "}
              <button
                type="button"
                className="generate-button"
                id="generateButton"
              >
                {" "}
                Generate cover letter{" "}
              </button>{" "}
            </section>{" "}
            <section className="panel preview-panel">
              {" "}
              <div className="panel-heading">
                {" "}
                <div>
                  {" "}
                  <h2>Cover letter preview</h2>{" "}
                  <p> Review and edit your generated cover letter. </p>{" "}
                </div>{" "}
                <div className="preview-actions">
                  {" "}
                  <button
                    type="button"
                    className="preview-action"
                    id="copyButton"
                  >
                    {" "}
                    Copy{" "}
                  </button>{" "}
                  <button
                    type="button"
                    className="preview-action"
                    id="downloadButton"
                  >
                    {" "}
                    Download PDF{" "}
                  </button>{" "}
                  <button
                    type="button"
                    className="preview-action"
                    id="saveButton"
                  >
                    Save letter
                  </button>{" "}
                </div>{" "}
              </div>{" "}
              <div className="letter-empty" id="letterEmpty">
                {" "}
                <div className="empty-icon">✦</div>{" "}
                <h3>Your cover letter will appear here</h3>{" "}
                <p>
                  {" "}
                  Fill in your opportunity details and generate a personalized
                  cover letter.{" "}
                </p>{" "}
              </div>{" "}
              <div className="letter-loading" id="letterLoading">
                {" "}
                <span className="loading-spinner"></span>{" "}
                <h3>Writing your cover letter...</h3>{" "}
                <p>
                  {" "}
                  Preparing your letter using your experience and skills.{" "}
                </p>{" "}
              </div>{" "}
              <article
                className="letter-preview"
                id="letterPreview"
                contentEditable="true"
                suppressContentEditableWarning
                spellCheck="true"
              >
                {" "}
                <div className="letter-date" id="letterDate"></div>{" "}
                <h2 id="previewCandidateName"> Your Name </h2>{" "}
                <p className="letter-company" id="previewCompany">
                  {" "}
                  Application details{" "}
                </p>{" "}
                <p>
                  {" "}
                  Dear Hiring Manager,{" "}
                </p> <p id="previewParagraphOne"></p>{" "}
                <p id="previewParagraphTwo"></p>{" "}
                <p id="previewParagraphThree"></p>{" "}
                <p className="letter-closing">
                  {" "}
                  Sincerely,
                  <br /> <strong id="previewClosingName">Your Name</strong>{" "}
                </p>{" "}
              </article>{" "}
              <p
                className="edit-hint"
                id="editHint"
                style={{ display: "none" }}
              >
                {" "}
                Tip: Click inside the letter to edit its text before copying or
                downloading.{" "}
              </p>{" "}
              <p
                className="letter-status"
                id="letterStatus"
                role="status"
                aria-live="polite"
              >
                {" "}
              </p>{" "}
            </section>{" "}
          </div>{" "}
          <section className="history-section" aria-labelledby="historyTitle">
            <div className="panel-heading">
              <div>
                <h2 id="historyTitle">Cover letter history</h2>
                <p>
                  {" "}
                  Open a previous letter to edit it, or delete the ones you no
                  longer need.{" "}
                </p>
              </div>
            </div>
            <p className="history-message" id="historyMessage">
              Loading your cover letters...
            </p>
            <ul className="history-list" id="historyList"></ul>
          </section>
          <section className="tips-section">
            {" "}
            <div className="panel-heading">
              {" "}
              <div>
                {" "}
                <h2>Cover letter tips</h2>{" "}
                <p>
                  {" "}
                  Use these suggestions to make your letter more effective.{" "}
                </p>{" "}
              </div>{" "}
            </div>{" "}
            <div className="tips-grid">
              {" "}
              <article className="tip-card">
                {" "}
                <div className="tip-icon">⌕</div> <h3>Match the job</h3>{" "}
                <p>
                  {" "}
                  Mention skills and responsibilities that are important for the
                  specific role.{" "}
                </p>{" "}
              </article>{" "}
              <article className="tip-card">
                {" "}
                <div className="tip-icon">✦</div> <h3>Show your value</h3>{" "}
                <p>
                  {" "}
                  Explain what you can contribute instead of only describing
                  what you want from the company.{" "}
                </p>{" "}
              </article>{" "}
              <article className="tip-card">
                {" "}
                <div className="tip-icon">✓</div> <h3>Keep it focused</h3>{" "}
                <p>
                  {" "}
                  Use clear paragraphs and keep the letter concise and easy to
                  scan.{" "}
                </p>{" "}
              </article>{" "}
            </div>{" "}
          </section>{" "}
        </div>{" "}
      </main>{" "}
    </>
  );
}
