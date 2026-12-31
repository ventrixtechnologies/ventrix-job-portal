import { usePage } from "../../hooks/usePage.js";
import css from "./Help.css?inline";
import setupPage from "./Help.page.js";
import BackToDashboard from "../../components/BackToDashboard.jsx";
import { getToken, getUserRole } from "../../auth.js";

export default function Help() {
  usePage({
    title: "Help Center | VentrixCarros",
    description: "Find answers and support with the VentrixCarros Help Center.",
    css,
    bodyClass: "",
    setup: setupPage,
  });

  const isSeeker = Boolean(getToken()) && getUserRole() === "JOB_SEEKER";

  return (
    <>
      {/*
        Logged-in job seekers get the top bar from SeekerSidebar, so this header is
        hidden for them. It stays in the page because Help.page.js uses its buttons.
      */}
      <header className="site-header" hidden={isSeeker}>
        <div className="navbar">
          <a href="/" className="logo" aria-label="Ventrix CareerOS home">
            Ventrix CareerOS
          </a>
          <div className="header-actions" id="headerActions">
            <BackToDashboard className="back-link" homeLabel="← Home" />
            <a href="/login" className="dashboard-button" id="loginButton">
              Log in
            </a>
            <a href="/signup" className="dashboard-button" id="signupButton">
              Create account
            </a>
            <a
              href="/dashboard"
              className="dashboard-button"
              id="dashboardButton"
              hidden
            >
              Dashboard
            </a>
            <a
              href="/profile"
              className="profile-icon"
              id="profileButton"
              aria-label="Open profile"
              title="Profile"
              hidden
            >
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
                <circle cx="12" cy="8" r="4"></circle>{" "}
                <path d="M5 21v-2a7 7 0 0 1 14 0v2"></path>
              </svg>
            </a>
          </div>
        </div>
      </header>
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">Support center</p>
          <h1>
            How can we <span>help you?</span>
          </h1>
          <p>
            {" "}
            Find answers about jobs, AI tools, your profile, applications, and
            account settings.{" "}
          </p>
          <form className="help-search" id="helpSearch">
            <input
              type="search"
              id="helpSearchInput"
              placeholder="Search help articles..."
            />
            <button type="submit"> Search </button>
          </form>
        </div>
      </section>
      <main className="help-main">
        <div className="container">
          <section className="category-grid">
            <a href="#faq" className="category-card" data-category="jobs">
              <span className="category-icon">⌕</span> <h2>Finding jobs</h2>
              <p> Search, filter, save, and apply for opportunities. </p>
            </a>
            <a href="#faq" className="category-card" data-category="ai">
              <span className="category-icon">✦</span> <h2>AI career tools</h2>
              <p> Learn how resume analysis and AI matching work. </p>
            </a>
            <a href="#faq" className="category-card" data-category="profile">
              <span className="category-icon">♙</span> <h2>Your profile</h2>
              <p>
                {" "}
                Manage your skills, preferences, and professional details.{" "}
              </p>
            </a>
            <a href="#faq" className="category-card" data-category="account">
              <span className="category-icon">⚙</span> <h2>Account settings</h2>
              <p> Update security, notifications, privacy, and preferences. </p>
            </a>
          </section>
          <section id="faq">
            <div className="section-heading">
              <h2>Frequently asked questions</h2>{" "}
              <p> Browse answers to common questions. </p>
            </div>
            <div
              className="help-search-status"
              id="helpSearchStatus"
              role="status"
              aria-live="polite"
              hidden
            ></div>
            <div className="faq-list" id="faqList">
              <article
                className="faq-item"
                data-category="jobs"
                data-keywords="find search look vacancy opening filter location role"
              >
                <button type="button" className="faq-question">
                  How do I search for a job?{" "}
                  <span className="faq-symbol">+</span>
                </button>
                <p className="faq-answer">
                  Open the Find Jobs page, enter a job title, skill or company,
                  choose a location, and use filters such as job type, work
                  style and experience level.
                </p>
              </article>
              <article
                className="faq-item"
                data-category="jobs"
                data-keywords="apply application submit send resume company"
              >
                <button type="button" className="faq-question">
                  How do I apply for a job?{" "}
                  <span className="faq-symbol">+</span>
                </button>
                <p className="faq-answer">
                  Open a job from Find Jobs and select Apply. Your profile and
                  resume are shared with the company, and the application
                  appears on your Applications page.
                </p>
              </article>
              <article
                className="faq-item"
                data-category="jobs"
                data-keywords="withdraw cancel reapply again remove application"
              >
                <button type="button" className="faq-question">
                  Can I withdraw an application or apply again?{" "}
                  <span className="faq-symbol">+</span>
                </button>
                <p className="faq-answer">
                  Yes. On the Applications page select Withdraw. You can apply
                  to the same job again only after the earlier application has
                  been withdrawn.
                </p>
              </article>
              <article
                className="faq-item"
                data-category="jobs"
                data-keywords="save bookmark later saved favourite"
              >
                <button type="button" className="faq-question">
                  Can I save jobs for later?{" "}
                  <span className="faq-symbol">+</span>
                </button>
                <p className="faq-answer">
                  Yes. Select the save icon on a job card. You can review saved
                  opportunities from the Saved Jobs page in your dashboard.
                </p>
              </article>
              <article
                className="faq-item"
                data-category="jobs"
                data-keywords="track status application progress interview shortlisted rejected"
              >
                <button type="button" className="faq-question">
                  Where can I track applications?{" "}
                  <span className="faq-symbol">+</span>
                </button>
                <p className="faq-answer">
                  Open Applications from your dashboard to see each
                  application's status, the next steps and any interview
                  details.
                </p>
              </article>
              <article
                className="faq-item"
                data-category="ai"
                data-keywords="ai match matching score recommend relevance"
              >
                <button type="button" className="faq-question">
                  How does AI job matching work?{" "}
                  <span className="faq-symbol">+</span>
                </button>
                <p className="faq-answer">
                  The AI matcher compares your profile, skills, experience and
                  preferences with each job. It shows a match score and explains
                  which skills match and which are missing.
                </p>
              </article>
              <article
                className="faq-item"
                data-category="ai"
                data-keywords="resume cv ats score analyzer analyser improve keywords upload"
              >
                <button type="button" className="faq-question">
                  How can I improve my resume score?{" "}
                  <span className="faq-symbol">+</span>
                </button>
                <p className="faq-answer">
                  Use the AI Resume Analyzer to review your resume structure,
                  keywords, measurable achievements, project descriptions and
                  role-specific skills.
                </p>
              </article>
              <article
                className="faq-item"
                data-category="ai"
                data-keywords="cover letter generate write edit save download"
              >
                <button type="button" className="faq-question">
                  How do I write a cover letter?{" "}
                  <span className="faq-symbol">+</span>
                </button>
                <p className="faq-answer">
                  Open Cover Letter, enter the job title, company and job
                  description, then generate a letter. You can edit it, save it
                  and download it later.
                </p>
              </article>
              <article
                className="faq-item"
                data-category="ai"
                data-keywords="mock interview practice questions feedback technical behavioural hr"
              >
                <button type="button" className="faq-question">
                  How does the mock interview work?{" "}
                  <span className="faq-symbol">+</span>
                </button>
                <p className="faq-answer">
                  Open Mock Interview, choose a role and an interview type
                  (technical, behavioural, mixed or company-specific), answer
                  the questions and get feedback on each answer.
                </p>
              </article>
              <article
                className="faq-item"
                data-category="ai"
                data-keywords="roadmap career plan path steps milestones pdf"
              >
                <button type="button" className="faq-question">
                  What is the career roadmap?{" "}
                  <span className="faq-symbol">+</span>
                </button>
                <p className="faq-answer">
                  The roadmap turns your current skills and target role into
                  step-by-step milestones. Tick off steps as you finish them and
                  download the plan as a PDF.
                </p>
              </article>
              <article
                className="faq-item"
                data-category="ai"
                data-keywords="salary pay ctc lpa package compensation insights"
              >
                <button type="button" className="faq-question">
                  Are salary insights guaranteed?{" "}
                  <span className="faq-symbol">+</span>
                </button>
                <p className="faq-answer">
                  No. Salary insights are estimates for career planning. Actual
                  pay depends on the employer, location, skills, experience,
                  interview results and other factors.
                </p>
              </article>
              <article
                className="faq-item"
                data-category="profile"
                data-keywords="profile edit update name phone skills headline about photo"
              >
                <button type="button" className="faq-question">
                  How do I update my profile?{" "}
                  <span className="faq-symbol">+</span>
                </button>
                <p className="faq-answer">
                  Open My Profile from the dashboard and update your contact
                  information, headline, summary, skills, links and career
                  preferences.
                </p>
              </article>
              <article
                className="faq-item"
                data-category="account"
                data-keywords="forgot password reset change login code"
              >
                <button type="button" className="faq-question">
                  I forgot my password. What do I do?{" "}
                  <span className="faq-symbol">+</span>
                </button>
                <p className="faq-answer">
                  On the login page select Forgot password, enter your email,
                  then use the code we email you to set a new password. Codes
                  expire after a few minutes.
                </p>
              </article>
              <article
                className="faq-item"
                data-category="account"
                data-keywords="otp code verification email not received resend spam"
              >
                <button type="button" className="faq-question">
                  I did not receive my OTP code.{" "}
                  <span className="faq-symbol">+</span>
                </button>
                <p className="faq-answer">
                  Check your spam folder and wait a minute, then select Resend.
                  You can request a new code every 60 seconds; each code expires
                  after 5 minutes.
                </p>
              </article>
              <article
                className="faq-item"
                data-category="account"
                data-keywords="google linkedin social sign in login oauth"
              >
                <button type="button" className="faq-question">
                  Can I sign in with Google or LinkedIn?{" "}
                  <span className="faq-symbol">+</span>
                </button>
                <p className="faq-answer">
                  Yes. Select Google or LinkedIn on the login page. If you
                  already have an account with the same email, it opens your
                  existing account.
                </p>
              </article>
              <article
                className="faq-item"
                data-category="account"
                data-keywords="notification alert email settings preferences"
              >
                <button type="button" className="faq-question">
                  How do I manage notifications?{" "}
                  <span className="faq-symbol">+</span>
                </button>
                <p className="faq-answer">
                  Open Settings to choose which emails and alerts you receive.
                  All recent updates also appear on the Notifications page.
                </p>
              </article>
              <article
                className="faq-item"
                data-category="account"
                data-keywords="delete remove close account data privacy"
              >
                <button type="button" className="faq-question">
                  How do I delete my account?{" "}
                  <span className="faq-symbol">+</span>
                </button>
                <p className="faq-answer">
                  Open Settings and choose Delete account, or contact support
                  and we will remove your account and data.
                </p>
              </article>
            </div>
          </section>
          <section>
            <div className="section-heading">
              <h2>Still need help?</h2>{" "}
              <p> Contact our support team or send us a message. </p>
            </div>
            <div className="contact-grid">
              <article className="contact-card">
                <h3>Contact support</h3>
                <p>
                  Our team can help with account access, job listings,
                  applications, and platform issues.
                </p>
                <p>
                  <a className="submit-ticket-link" href="/support">
                    Submit a support ticket
                  </a>{" "}
                  and follow our reply on your Support tickets page.
                </p>
                <div className="support-details">
                  <p>
                    <strong>Email</strong>
                    <br />
                    <a href="mailto:ventrixtechnologies@gmail.com">
                      ventrixtechnologies@gmail.com
                    </a>
                  </p>
                  <p>
                    <strong>Office location</strong>
                    <br />
                    2nd floor, Hiline Complex, 205, Road No. 12, Sai Enclave,
                    Bhola Nagar, Banjara Hills, Hyderabad, Telangana 500028
                  </p>
                  <p>
                    <strong>Support hours</strong>
                    <br />
                    Monday–Friday, 9 AM–6 PM IST
                  </p>
                  <p>
                    <strong>LinkedIn</strong>
                    <br />
                    <a
                      href="https://www.linkedin.com/in/venkat-tukku-249a251aa/"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Visit our LinkedIn profile
                    </a>
                  </p>
                </div>
              </article>
              <article className="contact-card">
                <h3>Send a message</h3>{" "}
                <p> Tell us what you need help with. </p>
                <form className="contact-form" id="contactForm">
                  <input
                    type="text"
                    id="contactName"
                    placeholder="Your name"
                    autoComplete="name"
                    required
                  />
                  <input
                    type="email"
                    id="contactEmail"
                    placeholder="Your email address"
                    autoComplete="email"
                    required
                  />
                  <input
                    type="text"
                    id="contactSubject"
                    placeholder="Subject"
                    maxLength={150}
                    required
                  />
                  <textarea
                    id="contactMessage"
                    placeholder="Describe your question..."
                    required
                  />
                  <button type="submit">Send message</button>
                </form>
                <p
                  className="contact-message"
                  id="contactSuccess"
                  role="status"
                  aria-live="polite"
                ></p>
              </article>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
