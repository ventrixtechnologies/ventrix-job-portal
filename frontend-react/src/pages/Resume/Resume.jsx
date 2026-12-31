import { usePage } from "../../hooks/usePage.js";
import css from "./Resume.css?inline";
import setupPage from "./Resume.page.js";
import BackToDashboard from "../../components/BackToDashboard.jsx";
import { getToken, getUserRole } from "../../auth.js";

export default function Resume() {
  usePage({
    title: "AI Resume Workspace | VentrixCarros",
    description: "AI Resume Analyzer and Resume Builder - VentrixCarros",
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
          <a href="/" className="logo" aria-label="VentrixCarros home">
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
              Dashboard
            </a>{" "}
            <a
              href="/profile"
              className="profile-icon"
              aria-label="Open profile"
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
          <p className="eyebrow">AI Career Tool</p>{" "}
          <h1>
            Your <span>Resume Workspace.</span>
          </h1>{" "}
          <p>
            Choose whether you want to analyze an existing resume or create a
            new professional resume.
          </p>{" "}
        </div>{" "}
      </section>{" "}
      <main className="main">
        {" "}
        <div className="container">
          {" "}
          <div id="status" className="status" role="status"></div>{" "}
          <section className="workflow-chooser" id="workflowChooser">
            {" "}
            <div className="workflow-choice">
              {" "}
              <h2>✦ AI Resume Analyzer</h2>{" "}
              <p>
                Upload your existing resume and check how closely it matches the
                job you want.
              </p>{" "}
              <button
                className="primary-button"
                id="openAnalyzerButton"
                type="button"
              >
                AI Resume Analyzer
              </button>{" "}
            </div>{" "}
            <div className="workflow-choice">
              {" "}
              <h2>✦ Create a Resume</h2>{" "}
              <p>
                Build a new professional resume using your personal details,
                education, skills and projects.
              </p>{" "}
              <button
                className="primary-button"
                id="openBuilderButton"
                type="button"
              >
                Create a Resume
              </button>{" "}
            </div>{" "}
          </section>{" "}
          <section className="workflow-view" id="analyzerView">
            {" "}
            <button
              className="secondary-button workflow-back"
              id="backFromAnalyzer"
              type="button"
            >
              ← Back to resume tools
            </button>{" "}
            <section className="panel analyzer-panel">
              {" "}
              <div className="panel-heading">
                {" "}
                <div>
                  {" "}
                  <h2>✦ AI Resume Analyzer</h2>{" "}
                  <p>
                    Check how closely your existing resume matches your target
                    job role.
                  </p>{" "}
                </div>{" "}
              </div>{" "}
              <div className="analyzer-role-grid">
                {" "}
                <div className="field">
                  {" "}
                  <label htmlFor="analyzerTargetRole">
                    Which role are you applying for? *
                  </label>{" "}
                  <input
                    id="analyzerTargetRole"
                    placeholder="e.g. Frontend Developer"
                    required
                  />{" "}
                </div>{" "}
                <div className="field">
                  {" "}
                  <label htmlFor="analyzerJobDescription">
                    Job description (optional)
                  </label>{" "}
                  <textarea
                    id="analyzerJobDescription"
                    rows="2"
                    placeholder="Paste the job description here"
                  />{" "}
                </div>{" "}
              </div>{" "}
              <label
                className="profile-resume-option"
                id="analyzerProfileOption"
                hidden
              >
                <input type="checkbox" id="analyzerUseProfile" />
                <span>
                  <strong>Use the resume saved on my profile</strong>
                  <small id="analyzerProfileName"></small>
                </span>
              </label>
              <div className="upload-zone" id="analyzerUploadZone">
                {" "}
                <strong>Upload your existing resume</strong>{" "}
                <p className="helper">PDF or DOCX · Maximum file size 5 MB</p>{" "}
                <input
                  id="analyzerFile"
                  type="file"
                  accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                />{" "}
                <p id="selectedResumeFile" className="helper">
                  No file selected
                </p>{" "}
              </div>{" "}
              <div
                className="field"
                id="analyzerPasteField"
                style={{ marginTop: "14px" }}
              >
                {" "}
                <label htmlFor="resumeTextInput">
                  Or paste your resume text
                </label>{" "}
                <textarea
                  id="resumeTextInput"
                  rows="7"
                  placeholder="Paste the complete text of your current resume here..."
                />{" "}
                <small>
                  Use either an uploaded file or pasted text. Scanned/image-only
                  PDFs may need their text pasted here.
                </small>{" "}
              </div>{" "}
              <button
                className="primary-button full-button"
                id="analyzeResumeButton"
                type="button"
              >
                Analyze my resume
              </button>{" "}
              <p className="analyzer-note">
                This feature analyzes an existing resume only. It does not
                create or modify your resume. Match scores are estimates, not
                hiring guarantees.
              </p>{" "}
              <div
                id="analysisReport"
                className="analysis-report"
                aria-live="polite"
              ></div>{" "}
            </section>{" "}
          </section>{" "}
          <section className="workflow-view" id="builderView">
            {" "}
            <button
              className="secondary-button workflow-back"
              id="backFromBuilder"
              type="button"
            >
              ← Back to resume tools
            </button>{" "}
            <div className="builder-layout">
              {" "}
              <div className="form-column">
                {" "}
                <section className="panel">
                  {" "}
                  <div className="panel-heading">
                    {" "}
                    <div>
                      {" "}
                      <h2>Create your professional resume</h2>{" "}
                      <p>
                        Enter accurate information. AI will improve the wording
                        without inventing facts.
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="start-from" id="startFrom">
                    <h3 className="section-title">How do you want to start?</h3>
                    <div className="start-options">
                      <button
                        type="button"
                        className="start-option"
                        id="startProfileResume"
                        hidden
                      >
                        <strong>Use my profile resume</strong>
                        <small id="startProfileName">Saved on My profile</small>
                      </button>
                      <button
                        type="button"
                        className="start-option"
                        id="startUpload"
                      >
                        <strong>Upload a resume</strong>
                        <small>PDF or DOCX, up to 5 MB</small>
                      </button>
                      <button
                        type="button"
                        className="start-option is-on"
                        id="startManual"
                      >
                        <strong>Type it myself</strong>
                        <small>Fill in the form below</small>
                      </button>
                    </div>
                    <input
                      type="file"
                      id="startUploadFile"
                      accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                      hidden
                    />
                    <p className="helper" id="startNote">
                      Pick a resume and we will copy its details into the form
                      below, so you only check and edit them.
                    </p>
                  </div>{" "}
                  <div className="field">
                    {" "}
                    <label htmlFor="resumeTitle">Resume title</label>{" "}
                    <input
                      id="resumeTitle"
                      defaultValue="My Resume"
                      maxLength="120"
                    />{" "}
                  </div>{" "}
                  <div className="form-grid">
                    {" "}
                    <div className="field">
                      {" "}
                      <label htmlFor="targetRole">Target job role *</label>{" "}
                      <input
                        id="targetRole"
                        placeholder="e.g. Frontend Developer"
                        required
                      />{" "}
                    </div>{" "}
                    <div className="field">
                      {" "}
                      <label htmlFor="targetIndustry">Industry</label>{" "}
                      <input
                        id="targetIndustry"
                        placeholder="e.g. Information Technology"
                      />{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="field">
                    {" "}
                    <label htmlFor="template">Resume style</label>{" "}
                    <select id="template">
                      <option value="professional">Professional</option>

                      <option value="modern">Modern</option>

                      <option value="minimal">Minimal</option>

                      <option value="fresher">Fresher</option>
                    </select>{" "}
                  </div>{" "}
                  <hr className="section-divider" />{" "}
                  <h3 className="section-title">Personal information</h3>{" "}
                  <div className="field">
                    {" "}
                    <label htmlFor="fullName">Full name *</label>{" "}
                    <input id="fullName" placeholder="Your full name" />{" "}
                  </div>{" "}
                  <div className="form-grid">
                    {" "}
                    <div className="field">
                      {" "}
                      <label htmlFor="email">Email *</label>{" "}
                      <input
                        id="email"
                        type="email"
                        placeholder="you@example.com"
                      />{" "}
                    </div>{" "}
                    <div className="field">
                      {" "}
                      <label htmlFor="phone">Phone</label>{" "}
                      <input id="phone" placeholder="+91 9876543210" />{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="field">
                    {" "}
                    <label htmlFor="location">Location</label>{" "}
                    <input
                      id="location"
                      placeholder="City, State, Country"
                    />{" "}
                  </div>{" "}
                  <div className="form-grid">
                    {" "}
                    <div className="field">
                      {" "}
                      <label htmlFor="linkedin">LinkedIn URL</label>{" "}
                      <input
                        id="linkedin"
                        placeholder="https://linkedin.com/in/..."
                      />{" "}
                    </div>{" "}
                    <div className="field">
                      {" "}
                      <label htmlFor="github">GitHub URL</label>{" "}
                      <input
                        id="github"
                        placeholder="https://github.com/..."
                      />{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="field">
                    {" "}
                    <label htmlFor="portfolio">Portfolio URL</label>{" "}
                    <input
                      id="portfolio"
                      placeholder="https://yourportfolio.com"
                    />{" "}
                  </div>{" "}
                  <hr className="section-divider" />{" "}
                  <h3 className="section-title">Education</h3>{" "}
                  <div id="educationEntries"></div>{" "}
                  <button
                    className="secondary-button"
                    type="button"
                    id="addEducation"
                  >
                    + Add education
                  </button>{" "}
                  <hr className="section-divider" />{" "}
                  <h3 className="section-title">Skills</h3>{" "}
                  <div className="field">
                    {" "}
                    <label htmlFor="skills">Your skills</label>{" "}
                    <textarea
                      id="skills"
                      placeholder="HTML, CSS, JavaScript, React, Python, Communication..."
                    />{" "}
                    <small>Separate skills with commas.</small>{" "}
                  </div>{" "}
                  <hr className="section-divider" />{" "}
                  <h3 className="section-title">Projects</h3>{" "}
                  <div id="projectEntries"></div>{" "}
                  <button
                    className="secondary-button"
                    type="button"
                    id="addProject"
                  >
                    + Add project
                  </button>{" "}
                  <hr className="section-divider" />{" "}
                  <h3 className="section-title">Experience / Internships</h3>{" "}
                  <div id="experienceEntries"></div>{" "}
                  <button
                    className="secondary-button"
                    type="button"
                    id="addExperience"
                  >
                    + Add experience
                  </button>{" "}
                  <hr className="section-divider" />{" "}
                  <h3 className="section-title">Certifications</h3>{" "}
                  <div className="field">
                    {" "}
                    <label htmlFor="certifications">Certifications</label>{" "}
                    <textarea
                      id="certifications"
                      placeholder="Certification name — Issuing organization — Year"
                    />{" "}
                  </div>{" "}
                  <hr className="section-divider" />{" "}
                  <h3 className="section-title">Achievements</h3>{" "}
                  <div className="field">
                    {" "}
                    <label htmlFor="achievements">Achievements</label>{" "}
                    <textarea
                      id="achievements"
                      placeholder="Awards, competitions, accomplishments..."
                    />{" "}
                  </div>{" "}
                  <div className="field">
                    {" "}
                    <label htmlFor="jobDescription">
                      Target job description (optional)
                    </label>{" "}
                    <textarea
                      id="jobDescription"
                      placeholder="Paste the job description here to guide your resume."
                    />{" "}
                    <small>
                      AI will use this as guidance only. It must not add skills
                      or experience you do not have.
                    </small>{" "}
                  </div>{" "}
                  <button
                    className="primary-button full-button"
                    id="generateButton"
                    type="button"
                  >
                    ✦ Generate my AI resume
                  </button>{" "}
                  <p className="helper">
                    Your generated resume will be saved to your logged-in
                    account.
                  </p>{" "}
                </section>{" "}
                <section className="panel">
                  {" "}
                  <div className="panel-heading">
                    {" "}
                    <div>
                      {" "}
                      <h2>My saved resumes</h2>{" "}
                      <p>Open or delete resumes saved in your account.</p>{" "}
                    </div>{" "}
                    <button
                      className="secondary-button"
                      id="refreshResumes"
                      type="button"
                    >
                      Refresh
                    </button>{" "}
                  </div>{" "}
                  <div id="savedResumes" className="saved-list">
                    {" "}
                    <p className="helper">Loading your saved resumes...</p>{" "}
                  </div>{" "}
                </section>{" "}
              </div>{" "}
              <div className="preview-panel">
                {" "}
                <section className="panel">
                  {" "}
                  <div className="panel-heading">
                    {" "}
                    <div>
                      {" "}
                      <h2>Resume preview</h2>{" "}
                      <p>Your generated resume will appear here.</p>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="preview-toolbar">
                    {" "}
                    <button id="saveChanges" type="button">
                      Save edits
                    </button>{" "}
                    <button
                      id="downloadPdf"
                      className="download-button"
                      type="button"
                    >
                      Download PDF
                    </button>{" "}
                  </div>{" "}
                  <div id="resumePreview" className="resume-paper">
                    {" "}
                    <div className="empty-preview">
                      {" "}
                      <div>
                        {" "}
                        <strong>
                          Your resume preview will appear here
                        </strong>{" "}
                        Complete the form and select Generate my AI resume.{" "}
                      </div>{" "}
                    </div>{" "}
                  </div>{" "}
                </section>{" "}
              </div>{" "}
            </div>{" "}
          </section>{" "}
        </div>{" "}
      </main>{" "}
      <footer className="site-footer">
        {" "}
        <div className="container">
          {" "}
          © <span id="currentYear"></span> VentrixCarros. All rights
          reserved.{" "}
        </div>{" "}
      </footer>{" "}
    </>
  );
}
