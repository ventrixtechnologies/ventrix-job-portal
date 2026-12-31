import { usePage } from "../../hooks/usePage.js";
import css from "./Notifications.css?inline";
import setupPage from "./Notifications.page.js";

export default function Notifications() {
  usePage({
    title: "Notifications | VentrixCarros",
    description: "View your VentrixCarros notifications and career updates.",
    css,
    bodyClass: "",
    setup: setupPage,
  });

  // The top bar comes from SeekerSidebar, so this page has no header of its own.
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">Stay up to date</p>
          <h1>
            Your latest <span>career updates.</span>
          </h1>
          <p>
            Review job recommendations, application activity, AI insights, and
            important account notifications.
          </p>
        </div>
      </section>

      <main className="notifications-main">
        <div className="container">
          <div className="notifications-toolbar">
            <div>
              <h2>Notifications</h2>
              <p id="notificationCount">Loading notifications...</p>
            </div>
            <button
              type="button"
              className="mark-all-button"
              id="markAllButton"
            >
              Mark all as read
            </button>
          </div>

          <section
            className="notification-card"
            id="notificationCard"
            aria-live="polite"
          >
            <div id="notificationList">
              <div className="notification-group-title">Notifications</div>
              <article className="notification-item">
                <div className="notification-content">
                  <p>Loading notifications...</p>
                </div>
              </article>
            </div>
          </section>

          <section className="empty-state" id="emptyState">
            <div className="empty-state-icon">✓</div>
            <h3>You are all caught up</h3>
            <p>New career updates and recommendations will appear here.</p>
          </section>
        </div>
      </main>
    </>
  );
}
