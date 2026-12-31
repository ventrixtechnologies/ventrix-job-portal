import { usePage } from "../../hooks/usePage.js";
import css from "./Terms.css?inline";
import { getToken, getUserRole } from "../../auth.js";

const UPDATED = "28 December 2026";

// VentrixCareerOS Terms and Conditions, from the approved one-page document.
const SECTIONS = [
  {
    id: "eligibility",
    title: "Eligibility and Account",
    body: [
      "You must be at least 18 years old or use the platform with any legally required parent or guardian involvement. Provide accurate, current information and keep your login credentials secure. You are responsible for activity carried out through your account.",
    ],
  },
  {
    id: "services",
    title: "Platform Services",
    body: [
      "VentrixCareerOS helps job seekers explore career opportunities, create profiles, upload resumes, discover jobs, apply to vacancies and access career-related tools or guidance. Features may change or vary by availability. The platform does not itself guarantee a job, interview, offer or placement.",
    ],
  },
  {
    id: "applications",
    title: "Job Applications and User Content",
    body: [
      "You are responsible for the accuracy of your profile, resume, qualifications, experience and applications. Do not upload false, misleading, unlawful, offensive or infringing content. You must have the right to share all documents and information you submit.",
    ],
  },
  {
    id: "fair-use",
    title: "Fair and Lawful Use",
    body: [
      "Do not create fake accounts, impersonate others, misrepresent qualifications, apply using another person's information, send spam, harass users, scrape data, upload malicious files, attempt unauthorized access or interfere with platform operations. Use the platform only for lawful career and recruitment-related purposes.",
    ],
  },
  {
    id: "ai",
    title: "AI and Career Guidance",
    body: [
      "AI-powered recommendations, resume feedback, job matching and career guidance are informational assistance and may be inaccurate or incomplete. Verify important information independently. AI outputs are not a promise of employment or professional, legal or financial advice. You remain responsible for decisions and applications.",
    ],
  },
  {
    id: "privacy",
    title: "Privacy and Personal Information",
    body: [
      "We may process your contact details, profile, resume, education and work history, job preferences, applications, communications and technical information to operate and improve the platform. We may share relevant application information with employers or recruiters when you apply or otherwise authorize it. See our Privacy Policy for details and applicable rights.",
    ],
  },
  {
    id: "third-party",
    title: "Third-Party Employers and Services",
    body: [
      "Job listings, employers, recruiters and external services may be provided by third parties. Verify an employer and opportunity independently. VentrixCareerOS does not control every third-party listing, hiring decision, website or service and is not responsible for independent third-party conduct, subject to applicable law.",
    ],
  },
  {
    id: "fees",
    title: "Fees, If Applicable",
    body: [
      "Any paid features, fees, subscription duration, renewal and cancellation terms will be shown before purchase. Payments are subject to the applicable payment and refund terms. No payment should be made to an employer or individual claiming to guarantee a job unless independently verified.",
    ],
  },
  {
    id: "ip",
    title: "Intellectual Property",
    body: [
      "VentrixCareerOS branding, logos, software, designs and platform content belong to or are licensed to Ventrix Technologies. Do not copy, reverse engineer, redistribute or commercially exploit them without written permission. You retain applicable rights in your own content and grant only the permissions needed to operate the services.",
    ],
  },
  {
    id: "liability",
    title: "Suspension, Availability and Liability",
    body: [
      "We may restrict or suspend access for violations, security concerns or unlawful activity, subject to applicable law. The platform may be unavailable during maintenance or technical interruptions. To the extent permitted by law, VentrixCareerOS is not responsible for user-submitted inaccuracies, independent employer decisions or third-party actions. Nothing excludes liability that cannot legally be excluded.",
    ],
  },
  {
    id: "law",
    title: "Updates and Governing Law",
    body: [
      "We may update these terms by publishing a revised version and date. These terms are governed by the laws of India. Courts of competent jurisdiction in Hyderabad, Telangana, shall have jurisdiction, subject to applicable law.",
    ],
  },
];

const CONTACT_EMAIL = "ventrixtechnologies@gmail.com";

export default function Terms() {
  usePage({
    title: "Terms and Conditions | VentrixCareerOS",
    description:
      "Read the VentrixCareerOS Terms and Conditions for job seekers and students using our career and job-search platform.",
    css,
    bodyClass: "",
    setup: null,
  });

  // The live address of this site, so the page never shows a placeholder.
  const site = typeof window !== "undefined" ? window.location.origin : "";

  // Job seekers already get the fixed top bar from SeekerSidebar.
  const isSeeker = Boolean(getToken()) && getUserRole() === "JOB_SEEKER";

  return (
    <>
      <header className="site-header" hidden={isSeeker}>
        <div className="container navbar">
          <a href="/" className="logo" aria-label="VentrixCareerOS Home">
            <img
              src="/logo.png"
              alt="VentrixCareerOS Logo"
              className="logo-image"
            />
          </a>
          <nav className="header-links" aria-label="Legal navigation">
            <a href="/about">About</a> <a href="/help">Help</a>{" "}
            <a href="/privacy">Privacy</a>{" "}
            <a href="/dashboard" className="dashboard-link">
              Dashboard
            </a>
          </nav>
        </div>
      </header>
      <section className="page-hero">
        <div className="container">
          <h1>Terms and Conditions</h1>
          <p>
            Welcome to VentrixCareerOS, a career and job-search platform
            operated by Ventrix Technologies. These Terms and Conditions govern
            your access to and use of our website, applications and services. By
            registering or using the platform, you agree to these terms.
          </p>
          <p className="updated-date">Last updated: {UPDATED}</p>
        </div>
      </section>
      <main className="terms-main">
        <div className="container terms-layout">
          <aside className="contents-card">
            <h2>On this page</h2>
            {SECTIONS.map((s) => (
              <a key={s.id} href={`#${s.id}`}>
                {s.title}
              </a>
            ))}
            <a href="#contact">Contact</a>
          </aside>
          <article className="terms-card">
            {SECTIONS.map((s, i) => (
              <section key={s.id} className="terms-section" id={s.id}>
                <h2>
                  {i + 1}. {s.title}
                </h2>
                {s.body.map((p) => (
                  <p key={p.slice(0, 24)}>{p}</p>
                ))}
              </section>
            ))}
            <section className="terms-section" id="contact">
              <h2>{SECTIONS.length + 1}. Contact</h2>
              <p>VentrixCareerOS – operated by Ventrix Technologies</p>
              <p>
                Website:{" "}
                <a className="contact-link" href={site}>
                  {site.replace(/^https?:\/\//, "")}
                </a>
                <br />
                Email:{" "}
                <a className="contact-link" href={`mailto:${CONTACT_EMAIL}`}>
                  {CONTACT_EMAIL}
                </a>
                <br />
                Location: Hyderabad, Telangana, India.
              </p>
            </section>
            <div className="notice-box">
              By registering for or using VentrixCareerOS, you confirm that you
              have read and agree to these Terms and Conditions.
            </div>
          </article>
        </div>
      </main>
      <footer className="site-footer">
        <div className="container footer-content">
          <p>© 2026 VentrixCareerOS. All rights reserved.</p>
          <div className="footer-links">
            <a href="/about">About</a> <a href="/privacy">Privacy</a>{" "}
            <a href="/contact">Contact</a>
          </div>
        </div>
      </footer>
    </>
  );
}
