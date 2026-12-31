import { usePage } from "../../hooks/usePage.js";
import css from "./Contact.css?inline";
import setupPage from "./Contact.page.js";
import BackToDashboard from "../../components/BackToDashboard.jsx";
import { getToken, getUserRole } from "../../auth.js";

export default function Contact() {
  usePage({
    title: "Contact Us | VentrixCarros",
    description:
      "Contact VentrixCarros for support, feedback, partnerships, and general questions.",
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
              alt="VentrixCarros"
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
        <div className="container hero-grid">
          {" "}
          <div>
            {" "}
            <p className="eyebrow">Contact VentrixCarros</p>{" "}
            <h1>
              {" "}
              Let’s start a <span>conversation.</span>{" "}
            </h1>{" "}
            <p>
              {" "}
              Have a question, idea, partnership proposal, or issue to report?
              Send us a message and our team will get back to you.{" "}
            </p>{" "}
          </div>{" "}
          <div
            className="contact-illustration"
            aria-label="Illustration of a support message"
          >
            {" "}
            <div className="illustration-glow"></div>{" "}
            <div className="floating-contact floating-one"> Support </div>{" "}
            <div className="floating-contact floating-two"> Feedback </div>{" "}
            <div className="message-card">
              {" "}
              <div className="message-card-header">
                {" "}
                <span className="message-icon" aria-hidden="true">
                  ✉
                </span>{" "}
                <div>
                  {" "}
                  <strong>New message</strong>{" "}
                  <small>We are here to help</small>{" "}
                </div>{" "}
              </div>{" "}
              <div className="message-lines" aria-hidden="true">
                {" "}
                <span className="message-line long"></span>{" "}
                <span className="message-line medium"></span>{" "}
                <span className="message-line short"></span>{" "}
                <span className="message-line long"></span>{" "}
              </div>{" "}
            </div>{" "}
          </div>{" "}
        </div>{" "}
      </section>{" "}
      <main className="contact-main">
        {" "}
        <div className="container">
          {" "}
          <div className="contact-layout">
            {" "}
            <section className="contact-card">
              {" "}
              <h2>Contact information</h2>{" "}
              <p>
                {" "}
                Choose the most convenient way to reach the VentrixCarros
                team.{" "}
              </p>{" "}
              <ul className="contact-list">
                {" "}
                <li>
                  {" "}
                  <span className="contact-icon" aria-hidden="true">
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
                      <rect
                        x="3"
                        y="5"
                        width="18"
                        height="14"
                        rx="2"
                      ></rect>{" "}
                      <path d="m3 7 9 6 9-6"></path>{" "}
                    </svg>{" "}
                  </span>{" "}
                  <div>
                    {" "}
                    <strong>Email support</strong>{" "}
                    <a href="mailto:ventrixtechnologies@gmail.com">
                      ventrixtechnologies@gmail.com
                    </a>{" "}
                  </div>{" "}
                </li>{" "}
                <li>
                  {" "}
                  <span className="contact-icon" aria-hidden="true">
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
                      <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"></path>{" "}
                      <circle cx="12" cy="10" r="2.5"></circle>{" "}
                    </svg>{" "}
                  </span>{" "}
                  <div>
                    {" "}
                    <strong>Office location</strong>{" "}
                    <span>
                      2nd floor, Hiline Complex, 205, Road No. 12, Sai Enclave,
                      Bhola Nagar, Banjara Hills, Hyderabad, Telangana 500028
                    </span>{" "}
                  </div>{" "}
                </li>{" "}
                <li>
                  {" "}
                  <span className="contact-icon" aria-hidden="true">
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
                      <circle cx="12" cy="12" r="9"></circle>{" "}
                      <path d="M12 7v5l3 2"></path>{" "}
                    </svg>{" "}
                  </span>{" "}
                  <div>
                    {" "}
                    <strong>Support hours</strong>{" "}
                    <span>Monday–Friday, 9 AM–6 PM IST</span>{" "}
                  </div>{" "}
                </li>{" "}
              </ul>{" "}
              <div className="social-links">
                {" "}
                <a
                  href="https://www.linkedin.com/in/venkat-tukku-249a251aa/"
                  className="social-link"
                  aria-label="LinkedIn profile"
                  title="LinkedIn"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {" "}
                  <svg
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    fill="currentColor"
                    width="17"
                    height="17"
                  >
                    {" "}
                    <path d="M5.2 3.5a2 2 0 1 1 0 4 2 2 0 0 1 0-4ZM3.5 9h3.4v11.5H3.5V9Zm5.5 0h3.3v1.6h.1a3.6 3.6 0 0 1 3.2-1.8c3.4 0 4 2.2 4 5.1v6.6h-3.4v-5.9c0-1.4 0-3.1-1.9-3.1s-2.2 1.5-2.2 3v6H9V9Z"></path>{" "}
                  </svg>{" "}
                </a>{" "}
              </div>{" "}
            </section>{" "}
            <section className="form-card">
              {" "}
              <h2>Send us a message</h2>{" "}
              <p> Complete the form and tell us how we can help. </p>{" "}
              <form className="contact-form" id="contactForm">
                {" "}
                <div className="form-row">
                  {" "}
                  <div className="form-group">
                    {" "}
                    <label htmlFor="name">Full name</label>{" "}
                    <input
                      type="text"
                      id="name"
                      name="name"
                      placeholder="Your name"
                      autoComplete="name"
                      required
                    />{" "}
                  </div>{" "}
                  <div className="form-group">
                    {" "}
                    <label htmlFor="email">Email address</label>{" "}
                    <input
                      type="email"
                      id="email"
                      name="email"
                      placeholder="you@example.com"
                      autoComplete="email"
                      required
                    />{" "}
                  </div>{" "}
                </div>{" "}
                <div className="form-row">
                  {" "}
                  <div className="form-group">
                    {" "}
                    <label htmlFor="category">
                      {" "}
                      Reason for contacting{" "}
                    </label>{" "}
                    <select id="category" name="category" required>
                      <option value="">Select a reason</option>

                      <option value="Account support">Account support</option>

                      <option value="Job listing">Job listing</option>

                      <option value="AI tools">AI tools</option>

                      <option value="Partnership">Partnership</option>

                      <option value="Feedback">Feedback</option>

                      <option value="Other">Other</option>
                    </select>{" "}
                  </div>{" "}
                  <div className="form-group">
                    {" "}
                    <label htmlFor="subject">Subject</label>{" "}
                    <input
                      type="text"
                      id="subject"
                      name="subject"
                      placeholder="How can we help?"
                      required
                    />{" "}
                  </div>{" "}
                </div>{" "}
                <div className="form-group full-width">
                  {" "}
                  <label htmlFor="message">Message</label>{" "}
                  <textarea
                    id="message"
                    name="message"
                    placeholder="Write your message here..."
                    required
                  />{" "}
                </div>{" "}
                <button type="submit" className="submit-button">
                  {" "}
                  Send message{" "}
                </button>{" "}
              </form>{" "}
              <p
                className="form-message"
                id="formMessage"
                role="status"
                aria-live="polite"
              ></p>{" "}
            </section>{" "}
          </div>{" "}
          <section className="reasons-section">
            {" "}
            <div className="section-heading">
              {" "}
              <p className="eyebrow">We are listening</p>{" "}
              <h2>What can we help with?</h2>{" "}
              <p>
                {" "}
                Whether you are searching for a job or exploring the platform,
                we are ready to help.{" "}
              </p>{" "}
            </div>{" "}
            <div className="reasons-grid">
              {" "}
              <a className="reason-card reason-link" href="/help#jobs">
                {" "}
                <div className="reason-icon" aria-hidden="true">
                  ⌖
                </div>{" "}
                <h3>Job-search support</h3>{" "}
                <p>
                  {" "}
                  Get help with job searches, filters, saved jobs, and
                  applications.{" "}
                </p>{" "}
                <span className="reason-cta">Job-search help →</span>
              </a>{" "}
              <a className="reason-card reason-link" href="/help#ai">
                {" "}
                <div className="reason-icon" aria-hidden="true">
                  ✦
                </div>{" "}
                <h3>AI tool questions</h3>{" "}
                <p>
                  {" "}
                  Ask about resume analysis, mock interviews, career roadmaps,
                  and job matching.{" "}
                </p>{" "}
                <span className="reason-cta">AI tools help →</span>
              </a>{" "}
              <a
                className="reason-card reason-link"
                href="#contactForm"
                data-feedback="true"
              >
                {" "}
                <div className="reason-icon" aria-hidden="true">
                  ♣
                </div>{" "}
                <h3>Feedback and ideas</h3>{" "}
                <p>
                  {" "}
                  Share your feedback and help us improve the VentrixCarros
                  experience.{" "}
                </p>{" "}
                <span className="reason-cta">Send feedback →</span>
              </a>{" "}
            </div>{" "}
          </section>{" "}
        </div>{" "}
      </main>{" "}
      <footer className="site-footer">
        {" "}
        <div className="container footer-content">
          {" "}
          <p>
            {" "}
            © <span id="currentYear">2026</span> VentrixCarros. All rights
            reserved.{" "}
          </p>{" "}
          <nav className="footer-links" aria-label="Footer navigation">
            {" "}
            <a href="/about">About</a> <a href="/help">Help Center</a>{" "}
            <a href="/settings">Settings</a>{" "}
          </nav>{" "}
        </div>{" "}
      </footer>{" "}
    </>
  );
}
