import { usePage } from "../../hooks/usePage.js";
import css from "./Profile.css?inline";
import setupPage from "./Profile.page.js";
import BackToDashboard from "../../components/BackToDashboard.jsx";

export default function Profile() {
  usePage({
    title: "My Profile | VentrixCarros",
    description: "Manage your VentrixCarros professional profile.",
    css,
    bodyClass: "",
    setup: setupPage,
  });

  return (
    <>
      {" "}
      <header className="site-header">
        {" "}
        <div className="container navbar">
          {" "}
          <a href="/" className="logo">
            {" "}
            <img src="/logo.png" alt="VentrixCarros" className="logo-image" />{" "}
          </a>{" "}
          <div className="header-actions">
            {" "}
            <BackToDashboard className="back-home-button" homeLabel="Home" />{" "}
            <a href="/dashboard" className="back-home-button">
              Dashboard
            </a>{" "}
          </div>{" "}
        </div>{" "}
      </header>{" "}
      <main className="container page-layout">
        {" "}
        <aside className="profile-sidebar">
          {" "}
          <div className="profile-card">
            {" "}
            <div className="avatar-wrapper">
              {" "}
              <div className="profile-avatar" id="profileAvatar">
                {" "}
                U{" "}
              </div>{" "}
              <button
                type="button"
                className="avatar-edit"
                id="avatarEdit"
                title="Change profile photo"
                aria-label="Change profile photo"
              >
                {" "}
                ✎{" "}
              </button>{" "}
              <input type="file" id="avatarInput" accept="image/jpeg,image/png,image/webp" hidden />{" "}
            </div>{" "}
            <button type="button" className="avatar-remove" id="avatarRemove" hidden>
              Remove photo
            </button>
            <h2 id="summaryName">Your Name</h2> <p id="summaryRole">Role not added</p>{" "}
            <p className="profile-location" id="summaryLocation">
              {" "}
              Location not added{" "}
            </p>{" "}
          </div>{" "}
        </aside>{" "}
        <section className="profile-content">
          {" "}
          <div className="page-heading">
            {" "}
            <p className="eyebrow">Student Workspace</p> <h1>My Profile</h1>{" "}
            <p className="muted-text"> Manage your professional information and career preferences. </p>{" "}
          </div>{" "}
          <div id="messageBox" className="message" role="alert"></div>{" "}
          <form id="profileForm" noValidate>
            {" "}
            <section className="form-card">
              {" "}
              <div className="form-card-header">
                {" "}
                <h2>Personal Information</h2>{" "}
                <p className="muted-text"> Keep your personal information up to date. </p>{" "}
              </div>{" "}
              <div className="form-grid">
                {" "}
                <div className="form-group">
                  {" "}
                  <label htmlFor="fullName">Full Name</label>{" "}
                  <input
                    type="text"
                    id="fullName"
                    maxLength={60}
                    placeholder="Enter your full name"
                    autoComplete="name"
                  />{" "}
                </div>{" "}
                <div className="form-group">
                  {" "}
                  <label htmlFor="email">Email Address</label>{" "}
                  <input type="email" id="email" placeholder="Enter your email" readOnly />{" "}
                </div>{" "}
                <div className="form-group">
                  {" "}
                  <label htmlFor="phone">Phone Number</label>{" "}
                  <input type="tel" id="phone" maxLength={20} inputMode="tel" placeholder="e.g. 98765 43210" />{" "}
                </div>{" "}
                <div className="form-group">
                  {" "}
                  <label htmlFor="location">Location</label>{" "}
                  <input type="text" id="location" maxLength={100} placeholder="City, State" />{" "}
                </div>{" "}
                <div className="form-group">
                  {" "}
                  <label htmlFor="currentRole">Current Role / Headline</label>{" "}
                  <input type="text" id="currentRole" maxLength={100} placeholder="Example: Computer Science Student" />{" "}
                </div>{" "}
                <div className="form-group">
                  {" "}
                  <label htmlFor="experience">Experience</label>{" "}
                  <select id="experience">
                    <option value="">Select experience</option>

                    <option value="Fresher">Fresher</option>

                    <option value="Less than 1 year">Less than 1 year</option>

                    <option value="1-2 years">1-2 years</option>

                    <option value="2-3 years">2-3 years</option>

                    <option value="3-5 years">3-5 years</option>

                    <option value="5+ years">5+ years</option>
                  </select>{" "}
                </div>{" "}
                <div className="form-group full-width">
                  {" "}
                  <label htmlFor="about">About Me</label>{" "}
                  <textarea id="about" maxLength={2000} placeholder="Write a short professional introduction..." />{" "}
                </div>{" "}
              </div>{" "}
            </section>{" "}
            <section className="form-card" id="resumeCard">
              <div className="form-card-header">
                <h2>
                  Resume <span className="required-tag">(required)</span>
                </h2>
                <p className="muted-text">
                  Upload your resume to save your profile. We will add the skills we find in it to your
                  profile, and attach it to your applications when you do not choose another file.
                </p>
              </div>
              <div className="resume-row">
                <div className="resume-file">
                  <span className="resume-icon" aria-hidden="true">
                    CV
                  </span>
                  <div className="resume-text">
                    <strong id="resumeName">No resume uploaded yet</strong>
                    <span id="resumeMeta" className="muted-text">
                      PDF or Word (.docx), up to 5 MB
                    </span>
                  </div>
                </div>
                <div className="resume-actions">
                  <input type="file" id="resumeFileInput" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" hidden />
                  <button type="button" className="button button-primary" id="resumeUploadButton">
                    Upload resume
                  </button>
                  <button type="button" className="button button-secondary" id="resumeDownloadButton" hidden>
                    Download
                  </button>
                  <button type="button" className="button button-secondary" id="resumeRemoveButton" hidden>
                    Remove
                  </button>
                </div>
              </div>
              <p id="resumeStatus" className="resume-status" role="status" aria-live="polite"></p>
            </section>
            <section className="form-card">
              {" "}
              <div className="form-card-header">
                {" "}
                <h2>{"Skills & Expertise"}</h2>{" "}
                <p className="muted-text"> Add the skills that describe your capabilities. </p>{" "}
              </div>{" "}
              <div className="form-group full-width">
                {" "}
                <label htmlFor="skillInput">Add Skills</label>{" "}
                <div className="skills-input-row">
                  {" "}
                  <input type="text" id="skillInput" placeholder="Example: JavaScript" />{" "}
                  <button type="button" className="button button-primary" id="addSkillButton">
                    {" "}
                    Add{" "}
                  </button>{" "}
                </div>{" "}
                <div id="skillsList" className="skills-list"></div>{" "}
              </div>{" "}
            </section>{" "}
            <section className="form-card">
              {" "}
              <div className="form-card-header">
                {" "}
                <h2>Career Preferences</h2>{" "}
                <p className="muted-text"> Tell us what kind of opportunities you are looking for. </p>{" "}
              </div>{" "}
              <div className="form-grid">
                {" "}
                <div className="form-group">
                  {" "}
                  <label htmlFor="preferredRole">Preferred Job Role</label>{" "}
                  <input type="text" id="preferredRole" maxLength={100} placeholder="Example: Software Developer" />{" "}
                </div>{" "}
                <div className="form-group">
                  {" "}
                  <label htmlFor="preferredLocation">Preferred Location</label>{" "}
                  <input type="text" id="preferredLocation" maxLength={100} placeholder="Example: Bengaluru" />{" "}
                </div>{" "}
                <div className="form-group full-width">
                  {" "}
                  <label htmlFor="jobType">Preferred Job Type</label>{" "}
                  <select id="jobType">
                    <option value="">Select job type</option>

                    <option value="FULL_TIME">Full Time</option>

                    <option value="PART_TIME">Part Time</option>

                    <option value="INTERNSHIP">Internship</option>

                    <option value="CONTRACT">Contract</option>

                    <option value="REMOTE">Remote</option>
                  </select>{" "}
                </div>{" "}
              </div>{" "}
            </section>{" "}
            <section className="form-card">
              {" "}
              <div className="form-card-header">
                {" "}
                <h2>Professional Links</h2>{" "}
                <p className="muted-text"> Add links to your portfolio and professional accounts. </p>{" "}
              </div>{" "}
              <div className="form-grid">
                {" "}
                <div className="form-group full-width">
                  {" "}
                  <label htmlFor="portfolio">Portfolio Website <span className="optional-tag">(optional)</span></label>{" "}
                  <input type="text" inputMode="url" id="portfolio" placeholder="https://yourportfolio.com" />{" "}
                </div>{" "}
                <div className="form-group">
                  {" "}
                  <label htmlFor="linkedin">LinkedIn Profile <span className="optional-tag">(optional)</span></label>{" "}
                  <input type="text" inputMode="url" id="linkedin" placeholder="https://linkedin.com/in/username" />{" "}
                </div>{" "}
                <div className="form-group">
                  {" "}
                  <label htmlFor="github">GitHub Profile <span className="optional-tag">(optional)</span></label>{" "}
                  <input type="text" inputMode="url" id="github" placeholder="https://github.com/username" />{" "}
                </div>{" "}
              </div>{" "}
              <div className="form-actions">
                {" "}
                <button type="button" className="button button-secondary" id="cancelButton">
                  {" "}
                  Cancel{" "}
                </button>{" "}
                <button type="submit" className="button button-primary" id="saveButton">
                  {" "}
                  Save Profile{" "}
                </button>{" "}
              </div>{" "}
            </section>{" "}
          </form>{" "}
        </section>{" "}
      </main>{" "}
    </>
  );
}
