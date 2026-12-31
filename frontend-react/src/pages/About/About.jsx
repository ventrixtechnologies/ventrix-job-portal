import { usePage } from "../../hooks/usePage.js";
import css from "./About.css?inline";
import setupPage from "./About.page.js";
import BackToDashboard from "../../components/BackToDashboard.jsx";
import { getToken, getUserRole } from "../../auth.js";

export default function About() {
  usePage({
    title: "About Us | VentrixCarros",
    description:
      "Learn about VentrixCarros and its mission to improve the job-search experience.",
    css,
    bodyClass: "",
    setup: setupPage,
  });

  // Job seekers already get the fixed top bar from SeekerSidebar.
  const isSeeker = Boolean(getToken()) && getUserRole() === "JOB_SEEKER";

  return (
    <>
      {" "}
      {/* Hidden rather than removed, because About.page.js uses these buttons. */}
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
            <a href="/login" className="dashboard-button" id="headerLogin">
              Log in
            </a>{" "}
            <a href="/signup" className="dashboard-button" id="headerSignup">
              Create account
            </a>{" "}
            <a
              href="/dashboard"
              className="dashboard-button"
              id="headerDashboard"
              hidden
            >
              Dashboard
            </a>{" "}
            <a
              href="/profile"
              className="profile-icon"
              id="headerProfile"
              hidden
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
            <p className="eyebrow">About VentrixCarros</p>{" "}
            <h1>
              {" "}
              A clearer way to <span>build your future.</span>{" "}
            </h1>{" "}
            <p>
              {" "}
              VentrixCarros brings job discovery, AI career tools, and
              application management into one focused workspace for people
              building their next opportunity.{" "}
            </p>{" "}
            <div className="hero-actions">
              {" "}
              <a href="/jobs" className="primary-button">
                {" "}
                Explore jobs{" "}
              </a>{" "}
              <a href="/signup" className="outline-button" id="accountCta">
                Create an account
              </a>{" "}
            </div>{" "}
          </div>{" "}
          <div className="about-illustration">
            {" "}
            <div className="illustration-circle"></div>{" "}
            <div className="illustration-center">
              {" "}
              Your
              <br /> career{" "}
            </div>{" "}
            <div className="orbit-card orbit-one"> Resume AI </div>{" "}
            <div className="orbit-card orbit-two"> Smart jobs </div>{" "}
            <div className="orbit-card orbit-three"> Interview prep </div>{" "}
            <div className="orbit-card orbit-four"> Career growth </div>{" "}
          </div>{" "}
        </div>{" "}
      </section>{" "}
      <main className="about-main">
        {" "}
        <div className="container">
          {" "}
          <section className="section">
            {" "}
            <div className="section-heading">
              {" "}
              <p className="eyebrow">What we do</p>{" "}
              <h2>One platform for your next move</h2>{" "}
              <p>
                {" "}
                We help job seekers move from searching to preparing to applying
                with more clarity and confidence.{" "}
              </p>{" "}
            </div>{" "}
            <div className="mission-grid">
              {" "}
              <article className="mission-card">
                {" "}
                <div className="mission-icon" aria-hidden="true">
                  ⌖
                </div>{" "}
                <h3>Discover better opportunities</h3>{" "}
                <p>
                  {" "}
                  Find jobs based on your skills, experience, work style, and
                  career goals.{" "}
                </p>{" "}
              </article>{" "}
              <article className="mission-card">
                {" "}
                <div className="mission-icon" aria-hidden="true">
                  ✦
                </div>{" "}
                <h3>Prepare with AI support</h3>{" "}
                <p>
                  {" "}
                  Improve resumes, practice interviews, create cover letters,
                  and build personalized career roadmaps.{" "}
                </p>{" "}
              </article>{" "}
              <article className="mission-card">
                {" "}
                <div className="mission-icon" aria-hidden="true">
                  ↗
                </div>{" "}
                <h3>Track your progress</h3>{" "}
                <p>
                  {" "}
                  Save jobs, manage applications, and keep your career activity
                  organized in one dashboard.{" "}
                </p>{" "}
              </article>{" "}
            </div>{" "}
          </section>{" "}
          <section className="section values-section">
            {" "}
            <div className="section-heading">
              {" "}
              <p className="eyebrow">Our principles</p>{" "}
              <h2>Built around your progress</h2>{" "}
            </div>{" "}
            <div className="values-grid">
              {" "}
              <div className="value-row">
                {" "}
                <span className="value-number">01</span>{" "}
                <div>
                  {" "}
                  <h3>Clarity over complexity</h3>{" "}
                  <p>
                    {" "}
                    Career decisions are already difficult. Our tools should
                    make your next step easier to understand.{" "}
                  </p>{" "}
                </div>{" "}
              </div>{" "}
              <div className="value-row">
                {" "}
                <span className="value-number">02</span>{" "}
                <div>
                  {" "}
                  <h3>Useful AI, not empty automation</h3>{" "}
                  <p>
                    {" "}
                    AI suggestions should be practical, explainable, and
                    connected to your real career goals.{" "}
                  </p>{" "}
                </div>{" "}
              </div>{" "}
              <div className="value-row">
                {" "}
                <span className="value-number">03</span>{" "}
                <div>
                  {" "}
                  <h3>Progress is personal</h3>{" "}
                  <p>
                    {" "}
                    Everyone has different experience, priorities, timelines,
                    and definitions of success.{" "}
                  </p>{" "}
                </div>{" "}
              </div>{" "}
              <div className="value-row">
                {" "}
                <span className="value-number">04</span>{" "}
                <div>
                  {" "}
                  <h3>Keep learning and improving</h3>{" "}
                  <p>
                    {" "}
                    Your profile, skills, resume, and career direction can grow
                    with every step.{" "}
                  </p>{" "}
                </div>{" "}
              </div>{" "}
            </div>{" "}
          </section>{" "}
          <section className="section" id="contact">
            {" "}
            <div className="section-heading">
              {" "}
              <p className="eyebrow">Get in touch</p>{" "}
              <h2>We would love to hear from you</h2>{" "}
              <p>
                {" "}
                Have a question, suggestion, or partnership idea? Send us a
                message.{" "}
              </p>{" "}
            </div>{" "}
            <div className="contact-grid">
              {" "}
              <article className="contact-info">
                {" "}
                <h2>Contact information</h2>{" "}
                <p>
                  {" "}
                  Our team is here to help you understand the platform and make
                  the most of your career tools.{" "}
                </p>{" "}
                <ul className="contact-details">
                  {" "}
                  <li>
                    {" "}
                    <span aria-hidden="true">✉</span>{" "}
                    <div>
                      {" "}
                      <strong>Email</strong>{" "}
                      <small>
                        {" "}
                        <a href="mailto:ventrixtechnologies@gmail.com">
                          {" "}
                          ventrixtechnologies@gmail.com{" "}
                        </a>{" "}
                      </small>{" "}
                    </div>{" "}
                  </li>{" "}
                  <li>
                    {" "}
                    <span aria-hidden="true">⌖</span>{" "}
                    <div>
                      {" "}
                      <strong>Location</strong>{" "}
                      <small>
                        2nd floor, Hiline Complex, 205, Road No. 12, Sai
                        Enclave, Bhola Nagar, Banjara Hills, Hyderabad,
                        Telangana 500028
                      </small>{" "}
                    </div>{" "}
                  </li>{" "}
                  <li>
                    {" "}
                    <span aria-hidden="true">◷</span>{" "}
                    <div>
                      {" "}
                      <strong>Support hours</strong>{" "}
                      <small>Monday–Friday, 9 AM–6 PM IST</small>{" "}
                    </div>{" "}
                  </li>{" "}
                  <li>
                    {" "}
                    <span aria-hidden="true">in</span>{" "}
                    <div>
                      {" "}
                      <strong>LinkedIn</strong>{" "}
                      <small>
                        <a
                          href="https://www.linkedin.com/in/venkat-tukku-249a251aa/"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          View our LinkedIn profile
                        </a>
                      </small>{" "}
                    </div>{" "}
                  </li>{" "}
                </ul>{" "}
              </article>{" "}
              <article className="contact-form-card">
                {" "}
                <h2>Send us a message</h2>{" "}
                <p> We usually respond within two business days. </p>{" "}
                <form className="contact-form" id="contactForm">
                  {" "}
                  <div className="contact-form-row">
                    {" "}
                    <input
                      type="text"
                      id="contactName"
                      name="name"
                      placeholder="Your name"
                      autoComplete="name"
                      required
                    />{" "}
                    <input
                      type="email"
                      id="contactEmail"
                      name="email"
                      placeholder="Your email"
                      autoComplete="email"
                      required
                    />{" "}
                  </div>{" "}
                  <input
                    type="text"
                    id="contactSubject"
                    name="subject"
                    placeholder="Subject"
                    required
                  />{" "}
                  <textarea
                    id="contactMessage"
                    name="message"
                    placeholder="How can we help?"
                    required
                  />{" "}
                  <button type="submit"> Send message </button>{" "}
                </form>{" "}
                <p
                  className="form-message"
                  id="formMessage"
                  role="status"
                  aria-live="polite"
                >
                  {" "}
                  Thank you. Your message has been recorded.{" "}
                </p>{" "}
              </article>{" "}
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
            <a href="/help">Help Center</a> <a href="/settings">Settings</a>{" "}
            <a href="#contact">Contact</a>{" "}
          </nav>{" "}
        </div>{" "}
      </footer>{" "}
    </>
  );
}
