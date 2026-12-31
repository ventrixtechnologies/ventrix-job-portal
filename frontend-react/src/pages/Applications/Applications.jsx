import { usePage } from "../../hooks/usePage.js";
import css from "./Applications.css?inline";
import setupPage from "./Applications.page.js";

const STATS = [
  {
    label: "Total applications",
    id: "totalApplications",
    note: "All applications",
    tone: "lime",
  },
  {
    label: "Under review",
    id: "reviewApplications",
    note: "Awaiting response",
    tone: "gold",
  },
  {
    label: "Shortlisted",
    id: "shortlistedApplications",
    note: "Next steps available",
    tone: "mint",
  },
  {
    label: "Interviews",
    id: "interviewApplications",
    note: "Scheduled interviews",
    tone: "coral",
  },
];

export default function Applications() {
  usePage({
    title: "Applications | VentrixCarros",
    description: "Track your job applications with VentrixCarros.",
    css,
    bodyClass: "",
    setup: setupPage,
  });

  // The top bar comes from SeekerSidebar, so this page has no header of its own.
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">Career workspace</p>
          <h1>
            Stay organized from <span>application to offer.</span>
          </h1>
          <p>
            Track your job applications, monitor progress, and keep notes about
            every opportunity in one place.
          </p>
        </div>
      </section>

      <main className="applications-main">
        <div className="container">
          <section className="stats-grid">
            {STATS.map((stat) => (
              <article className={`stat-card ${stat.tone}`} key={stat.id}>
                <span className="stat-label">{stat.label}</span>
                <strong className="stat-value" id={stat.id}>
                  0
                </strong>
                <span className="stat-description">{stat.note}</span>
              </article>
            ))}
          </section>

          <div className="applications-toolbar">
            <div>
              <h2>Your applications</h2>
              <p>Keep track of your job-search progress.</p>
            </div>
            <a href="/jobs" className="add-application-button">
              + Find jobs
            </a>
          </div>

          <section className="applications-card">
            <table className="applications-table">
              <thead>
                <tr>
                  <th>Position</th>
                  <th>Status</th>
                  <th>Applied on</th>
                  <th>Next step</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody id="applicationsBody"></tbody>
            </table>
            <div className="empty-state" id="emptyState">
              <h3>No applications yet</h3>
              <p>Add your first application to start tracking your progress.</p>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
