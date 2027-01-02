import { usePage } from "../../hooks/usePage.js";
import css from "./Privacy.css?inline";
import { getToken, getUserRole } from "../../auth.js";

export default function Privacy() {
  usePage({
    title: "Privacy Policy | VentrixCarros",
    description: "Read the VentrixCarros privacy policy.",
    css,
    bodyClass: "",
    setup: null,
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
          <nav className="header-links" aria-label="Legal navigation">
            {" "}
            <a href="/about">About</a> <a href="/help">Help</a>{" "}
            <a href="/contact">Contact</a>{" "}
            <a href="/dashboard" className="dashboard-link">
              {" "}
              Dashboard{" "}
            </a>{" "}
          </nav>{" "}
        </div>{" "}
      </header>{" "}
      <section className="page-hero">
        {" "}
        <div className="container">
          {" "}
          <p className="eyebrow">Your privacy matters</p>{" "}
          <h1>Privacy Policy</h1>{" "}
          <p>
            {" "}
            This page explains how VentrixCarros may collect, use, store, and
            protect information when you use the platform.{" "}
          </p>{" "}
          <p className="updated-date"> Last updated: October 9, 2026 </p>{" "}
        </div>{" "}
      </section>{" "}
      <main className="privacy-main">
        {" "}
        <div className="container privacy-layout">
          {" "}
          <aside className="contents-card">
            {" "}
            <h2>On this page</h2>{" "}
            <a href="#information">Information we collect</a>{" "}
            <a href="#use">How we use information</a>{" "}
            <a href="#ai">AI tools and content</a>{" "}
            <a href="#sharing">Information sharing</a>{" "}
            <a href="#security">Data security</a>{" "}
            <a href="#rights">Your choices</a>{" "}
            <a href="#contact">Contact us</a>{" "}
          </aside>{" "}
          <article className="policy-card">
            {" "}
            <div className="notice-box">
              {" "}
              This is a frontend project policy template. Before launching a
              real service, have the final policy reviewed for the jurisdictions
              and data-processing activities that apply to your business.{" "}
            </div>{" "}
            <section className="policy-section" id="information">
              {" "}
              <h2>1. Information we collect</h2>{" "}
              <p>
                {" "}
                We may collect information you provide when you create an
                account, complete your profile, search for jobs, save
                opportunities, submit applications, or contact support.{" "}
              </p>{" "}
              <h3>Information you provide</h3>{" "}
              <ul>
                {" "}
                <li>Name, email address, phone number, and location.</li>{" "}
                <li>
                  Professional experience, skills, education, and career goals.
                </li>{" "}
                <li>
                  Resume content, portfolio links, and professional profiles.
                </li>{" "}
                <li>
                  Job searches, saved jobs, applications, and preferences.
                </li>{" "}
                <li>Messages and feedback sent to our support team.</li>{" "}
              </ul>{" "}
              <h3>Information collected automatically</h3>{" "}
              <p>
                {" "}
                Depending on how the platform is implemented, we may collect
                device, browser, usage, log, and basic analytics information to
                operate, secure, and improve the service.{" "}
              </p>{" "}
            </section>{" "}
            <section className="policy-section" id="use">
              {" "}
              <h2>2. How we use information</h2>{" "}
              <p>
                {" "}
                Information may be used to provide and improve the VentrixCarros
                experience, including:{" "}
              </p>{" "}
              <ul>
                {" "}
                <li>Creating and managing your account.</li>{" "}
                <li>Showing job recommendations based on your preferences.</li>{" "}
                <li>Providing resume, interview, and career tools.</li>{" "}
                <li>Tracking saved jobs and application activity.</li>{" "}
                <li>Responding to questions and support requests.</li>{" "}
                <li>
                  Detecting misuse, protecting accounts, and improving security.
                </li>{" "}
                <li>
                  Understanding platform performance and feature usage.
                </li>{" "}
              </ul>{" "}
            </section>{" "}
            <section className="policy-section" id="ai">
              {" "}
              <h2>3. AI tools and generated content</h2>{" "}
              <p>
                {" "}
                VentrixCarros may offer AI-assisted resume analysis, job
                matching, interview preparation, cover-letter generation, career
                roadmaps, and salary insights.{" "}
              </p>{" "}
              <p>
                {" "}
                AI outputs are suggestions and may be incomplete, inaccurate, or
                unsuitable for a particular situation. You should review
                generated content before using it in an application or
                professional decision.{" "}
              </p>{" "}
              <p>
                {" "}
                Salary insights are estimates and are not guarantees of
                compensation, hiring outcomes, or employment.{" "}
              </p>{" "}
            </section>{" "}
            <section className="policy-section" id="sharing">
              {" "}
              <h2>4. Information sharing</h2>{" "}
              <p>
                {" "}
                We do not make your personal information public.
                Information may be shared when necessary to operate the
                platform, provide requested services, comply with law, prevent
                harm, or protect the rights and security of users and the
                service.{" "}
              </p>{" "}
              <p>
                {" "}
                Your job seeker profile (name, headline, skills, experience,
                education, links, contact details and resume) can be seen by
                companies with an active plan on Ventrix Hire, so they can
                contact you about jobs. You can hide your profile at any time in
                Settings &gt; Privacy, and it stops appearing to companies straight
                away.{" "}
              </p>{" "}
            </section>{" "}
            <section className="policy-section" id="security">
              {" "}
              <h2>5. Data security</h2>{" "}
              <p>
                {" "}
                We use reasonable administrative, technical, and organizational
                measures to protect information. No online service can guarantee
                absolute security, so you should use a strong password and avoid
                sharing account credentials.{" "}
              </p>{" "}
              <p>
                {" "}
                Passwords should be securely hashed and authentication should be
                handled by a protected backend in a production
                implementation.{" "}
              </p>{" "}
            </section>{" "}
            <section className="policy-section" id="rights">
              {" "}
              <h2>6. Your choices</h2>{" "}
              <p>
                {" "}
                Depending on the applicable law and platform implementation, you
                may be able to:{" "}
              </p>{" "}
              <ul>
                {" "}
                <li>Access or update information in your profile.</li>{" "}
                <li>Change notification and visibility preferences.</li>{" "}
                <li>Request correction of inaccurate information.</li>{" "}
                <li>Request deletion of your account and associated data.</li>{" "}
                <li>Contact us with questions about data handling.</li>{" "}
              </ul>{" "}
              <p>
                {" "}
                Some information may need to be retained when required for
                legal, security, fraud-prevention, or operational reasons.{" "}
              </p>{" "}
            </section>{" "}
            <section className="policy-section" id="contact">
              {" "}
              <h2>7. Contact us</h2>{" "}
              <p>
                {" "}
                If you have questions about this Privacy Policy or the handling
                of your information, contact us at:{" "}
              </p>{" "}
              <p>
                {" "}
                <a
                  className="contact-link"
                  href="mailto:privacy@ventrixcarros.com"
                >
                  {" "}
                  privacy@ventrixcarros.com{" "}
                </a>{" "}
              </p>{" "}
            </section>{" "}
          </article>{" "}
        </div>{" "}
      </main>{" "}
      <footer className="site-footer">
        {" "}
        <div className="container footer-content">
          {" "}
          <p> © 2026 VentrixCarros. All rights reserved. </p>{" "}
          <div className="footer-links">
            {" "}
            <a href="/about">About</a> <a href="/contact">Contact</a>{" "}
            <a href="/help">Help Center</a>{" "}
          </div>{" "}
        </div>{" "}
      </footer>{" "}
    </>
  );
}
