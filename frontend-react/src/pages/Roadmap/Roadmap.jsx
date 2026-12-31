import { usePage } from "../../hooks/usePage.js";
import css from "./Roadmap.css?inline";
import setupPage from "./Roadmap.page.js";
import BackToDashboard from "../../components/BackToDashboard.jsx";
import { getToken, getUserRole } from "../../auth.js";

export default function Roadmap() {
  usePage({
    title: "AI Career Roadmap | VentrixCarros",
    description:
      "Build your personalized AI career roadmap with VentrixCarros.",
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
              title="Profile"
              aria-label="Open profile"
            >
              {" "}
              <svg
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
      <section className="hero">
        {" "}
        <div className="container">
          {" "}
          <div className="hero-content">
            {" "}
            <div className="hero-label">
              {" "}
              <span></span> AI-powered career planning{" "}
            </div>{" "}
            <h1>
              {" "}
              Design your future.
              <br /> <span>One milestone at a time.</span>{" "}
            </h1>{" "}
            <p>
              {" "}
              Tell us where your career stands today and where you want to go.
              Our AI will create a personalized roadmap with skills, milestones,
              practical projects and actionable recommendations.{" "}
            </p>{" "}
            <div className="hero-features">
              {" "}
              <div className="hero-feature">
                <span>✓</span> Personalized career plan
              </div>{" "}
              <div className="hero-feature">
                <span>✓</span> Skill-gap analysis
              </div>{" "}
              <div className="hero-feature">
                <span>✓</span> Practical project ideas
              </div>{" "}
            </div>{" "}
          </div>{" "}
        </div>{" "}
      </section>{" "}
      <main className="main-content">
        {" "}
        <div className="container">
          {" "}
          <div className="intro-row">
            {" "}
            <div>
              {" "}
              <div className="section-eyebrow">
                Career development workspace
              </div>{" "}
              <h2>Your AI career roadmap</h2>{" "}
              <p>
                Build a clear path from your current skills to your dream role.
              </p>{" "}
            </div>{" "}
            <div className="ai-badge">✦ Powered by Ventrix AI</div>{" "}
          </div>{" "}
          <div className="workspace">
            {" "}
            <section className="panel form-panel">
              {" "}
              <div className="panel-heading">
                {" "}
                <div className="heading-icon">✦</div>{" "}
                <div>
                  {" "}
                  <h3>Build your roadmap</h3>{" "}
                  <p>Share a few details to personalize your plan.</p>{" "}
                </div>{" "}
              </div>{" "}
              <div className="form-section-title">01 — Your career profile</div>{" "}
              <div className="form-group">
                {" "}
                <label htmlFor="currentRole">
                  What is your current role?
                </label>{" "}
                <select id="currentRole">
                  <option value="Student / Fresher">Student / Fresher</option>

                  <option value="Junior Frontend Developer">
                    Junior Frontend Developer
                  </option>

                  <option value="Frontend Developer">Frontend Developer</option>

                  <option value="Career switcher">Career switcher</option>

                  <option value="Other professional">Other professional</option>
                </select>{" "}
                <input
                  type="text"
                  id="currentRoleOther"
                  className="custom-role-input"
                  placeholder="Enter your current job role"
                  maxLength="120"
                />{" "}
              </div>{" "}
              <div className="form-group">
                {" "}
                <label htmlFor="targetRole">
                  What role do you want to achieve?
                </label>{" "}
                <select id="targetRole">
                  <option value="Senior Frontend Developer">
                    Senior Frontend Developer
                  </option>

                  <option value="React Developer">React Developer</option>

                  <option value="Full-Stack Developer">
                    Full-Stack Developer
                  </option>

                  <option value="Product Designer">Product Designer</option>

                  <option value="Data Analyst">Data Analyst</option>

                  <option value="Engineering Manager">
                    Engineering Manager
                  </option>

                  <option value="Other">Other (enter your target role)</option>
                </select>{" "}
                <input
                  type="text"
                  id="targetRoleOther"
                  className="custom-role-input"
                  placeholder="Enter your target career role"
                  maxLength="120"
                />{" "}
              </div>{" "}
              <div className="form-group">
                {" "}
                <label htmlFor="timeGoal">Your target timeline</label>{" "}
                <select id="timeGoal" defaultValue="6–12 months">
                  <option value="3–6 months">3–6 months</option>

                  <option value="6–12 months">6–12 months</option>

                  <option value="1–2 years">1–2 years</option>
                </select>{" "}
              </div>{" "}
              <div className="form-divider"></div>{" "}
              <div className="form-section-title">02 — Your current skills</div>{" "}
              <div className="form-group">
                {" "}
                <label htmlFor="skillInput">
                  What skills do you already have?
                </label>{" "}
                <div className="skill-input-row">
                  {" "}
                  <input
                    type="text"
                    id="skillInput"
                    placeholder="e.g. JavaScript, React, Python"
                  />{" "}
                  <button
                    type="button"
                    className="add-skill-button"
                    id="addSkillButton"
                  >
                    {" "}
                    + Add{" "}
                  </button>{" "}
                </div>{" "}
                <div className="field-hint">
                  {" "}
                  Add all relevant technical and professional skills.{" "}
                </div>{" "}
                <div className="selected-skills" id="selectedSkills">
                  {" "}
                  <span className="selected-skill">
                    {" "}
                    HTML{" "}
                    <button
                      type="button"
                      className="remove-skill"
                      aria-label="Remove HTML"
                    >
                      ×
                    </button>{" "}
                  </span>{" "}
                  <span className="selected-skill">
                    {" "}
                    CSS{" "}
                    <button
                      type="button"
                      className="remove-skill"
                      aria-label="Remove CSS"
                    >
                      ×
                    </button>{" "}
                  </span>{" "}
                  <span className="selected-skill">
                    {" "}
                    JavaScript{" "}
                    <button
                      type="button"
                      className="remove-skill"
                      aria-label="Remove JavaScript"
                    >
                      ×
                    </button>{" "}
                  </span>{" "}
                </div>{" "}
              </div>{" "}
              <div className="form-divider"></div>{" "}
              <div className="form-section-title">
                03 — Your career ambition
              </div>{" "}
              <div className="form-group">
                {" "}
                <label htmlFor="careerGoal">
                  Describe your main career goal
                </label>{" "}
                <textarea
                  id="careerGoal"
                  placeholder="Example: I want to become a professional frontend developer, build modern web applications and get a job at a technology company..."
                />{" "}
                <div className="field-hint">
                  {" "}
                  Tell the AI what you want to achieve and what motivates
                  you.{" "}
                </div>{" "}
              </div>{" "}
              <button
                type="button"
                className="generate-button"
                id="generateButton"
              >
                {" "}
                ✦ Generate my AI roadmap{" "}
              </button>{" "}
              <div className="generate-note">
                {" "}
                Your information is used to personalize your career plan.{" "}
              </div>{" "}
              <div
                id="roadmapStatus"
                className="roadmap-status"
                role="status"
                aria-live="polite"
              ></div>{" "}
            </section>{" "}
            <section className="panel output-panel">
              {" "}
              <div className="output-header">
                {" "}
                <div className="output-title">
                  {" "}
                  <div className="heading-icon">↗</div>{" "}
                  <div>
                    {" "}
                    <h3>Your career journey</h3>{" "}
                    <p>Your personalized AI development plan.</p>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="ai-generated-label">✦ AI GENERATED</div>{" "}
              </div>{" "}
              <div className="roadmap-empty" id="roadmapEmpty">
                {" "}
                <div className="empty-illustration">↗</div>{" "}
                <h3>Your roadmap starts here</h3>{" "}
                <p>
                  {" "}
                  Complete your career profile and let Ventrix AI create a
                  step-by-step plan designed around your goals.{" "}
                </p>{" "}
                <div className="empty-steps">
                  {" "}
                  <span>01. Profile</span> <span>02. Skills</span>{" "}
                  <span>03. AI Roadmap</span>{" "}
                </div>{" "}
              </div>{" "}
              <div className="roadmap-loading" id="roadmapLoading">
                {" "}
                <div className="loading-spinner"></div>{" "}
                <h3>Creating your career roadmap...</h3>{" "}
                <p>
                  Analyzing your skills and planning your next milestones.
                </p>{" "}
              </div>{" "}
              <div className="roadmap-output" id="roadmapOutput">
                {" "}
                <div className="roadmap-summary">
                  {" "}
                  <div className="summary-label">
                    Your personalized career direction
                  </div>{" "}
                  <h3 id="roadmapTitle"></h3> <p id="roadmapDescription"></p>{" "}
                  <div className="roadmap-meta">
                    {" "}
                    <span
                      className="meta-badge"
                      id="roadmapDuration"
                    ></span>{" "}
                    <span className="meta-badge" id="milestoneCount"></span>{" "}
                    <span className="meta-badge">✦ AI personalized</span>{" "}
                  </div>{" "}
                  <div
                    className="roadmap-progress-wrap"
                    id="roadmapProgressWrap"
                  >
                    {" "}
                    <div className="roadmap-progress-label">
                      {" "}
                      <span>Milestone progress</span>{" "}
                      <span id="roadmapProgressText">0% complete</span>{" "}
                    </div>{" "}
                    <div className="roadmap-progress-track">
                      {" "}
                      <div
                        className="roadmap-progress-fill"
                        id="roadmapProgressFill"
                      ></div>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="result-section" id="skillGapSection">
                  {" "}
                  <div className="result-section-heading">
                    {" "}
                    <h4>Skills to develop</h4>{" "}
                    <span>Skill-gap analysis</span>{" "}
                  </div>{" "}
                  <div
                    className="skill-gap-box"
                    id="roadmapSkillGaps"
                  ></div>{" "}
                </div>{" "}
                <div className="result-section">
                  {" "}
                  <div className="result-section-heading">
                    {" "}
                    <h4>Your development milestones</h4>{" "}
                    <span>Step-by-step plan</span>{" "}
                  </div>{" "}
                  <div
                    className="roadmap-timeline"
                    id="roadmapTimeline"
                  ></div>{" "}
                </div>{" "}
                <div className="result-section">
                  {" "}
                  <div className="result-section-heading">
                    {" "}
                    <h4>Career recommendations</h4> <span>Next steps</span>{" "}
                  </div>{" "}
                  <div
                    className="recommendation-box"
                    id="roadmapRecommendations"
                  ></div>{" "}
                </div>{" "}
                <div className="roadmap-actions">
                  {" "}
                  <button
                    type="button"
                    className="roadmap-action primary"
                    id="saveRoadmap"
                  >
                    {" "}
                    ✓ Save roadmap{" "}
                  </button>{" "}
                  <button
                    type="button"
                    className="roadmap-action"
                    id="downloadRoadmap"
                  >
                    {" "}
                    ↓ Download roadmap{" "}
                  </button>{" "}
                </div>{" "}
              </div>{" "}
            </section>{" "}
          </div>{" "}
          <section className="panel history-section" id="roadmapHistorySection">
            {" "}
            <div className="history-header">
              {" "}
              <div>
                {" "}
                <h3>Your saved career roadmaps</h3>{" "}
                <p>
                  Roadmaps generated by you are stored securely in your account.
                </p>{" "}
              </div>{" "}
              <button
                type="button"
                className="history-refresh"
                id="refreshRoadmapHistory"
              >
                ↻ Refresh
              </button>{" "}
            </div>{" "}
            <div className="history-list" id="roadmapHistoryList">
              {" "}
              <div className="history-empty">
                Loading your saved roadmaps...
              </div>{" "}
            </div>{" "}
          </section>{" "}
          <section className="tips-section">
            {" "}
            <div className="tips-heading">
              {" "}
              <div className="section-eyebrow">
                Make progress consistently
              </div>{" "}
              <h2>Turn your roadmap into real results</h2>{" "}
              <p>
                Small, consistent actions can create meaningful career growth.
              </p>{" "}
            </div>{" "}
            <div className="tips-grid">
              {" "}
              <article className="tip-card">
                {" "}
                <div className="tip-icon">✓</div> <h3>Set weekly goals</h3>{" "}
                <p>
                  {" "}
                  Break each milestone into manageable tasks. Review your
                  progress every week and adjust your plan when necessary.{" "}
                </p>{" "}
              </article>{" "}
              <article className="tip-card">
                {" "}
                <div className="tip-icon">⌘</div> <h3>Build while learning</h3>{" "}
                <p>
                  {" "}
                  Turn new skills into practical projects. Real work helps
                  demonstrate your abilities to potential employers.{" "}
                </p>{" "}
              </article>{" "}
              <article className="tip-card">
                {" "}
                <div className="tip-icon">↗</div> <h3>Keep improving</h3>{" "}
                <p>
                  {" "}
                  Update your resume, portfolio and professional profiles as you
                  complete milestones and gain new skills.{" "}
                </p>{" "}
              </article>{" "}
            </div>{" "}
          </section>{" "}
        </div>{" "}
      </main>{" "}
      <footer className="page-footer">
        {" "}
        © <span id="footerYear"></span> VentrixCarros. All rights reserved.{" "}
      </footer>{" "}
    </>
  );
}
