import { usePage } from "../../hooks/usePage.js";
import css from "./Settings.css?inline";
import setupPage from "./Settings.page.js";

export default function Settings() {
  usePage({
    title: "Settings | VentrixCareerOS",
    description: "Manage your VentrixCareerOS account settings.",
    css,
    bodyClass: "",
    setup: setupPage,
  });

  // The top bar comes from SeekerSidebar, so this page has no header of its own.
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">Account management</p>
          <h1>
            Control your <span>VentrixCareerOS experience.</span>
          </h1>
          <p>
            Update your account information, notifications, privacy preferences,
            and security settings.
          </p>
        </div>
      </section>
      <main className="settings-main">
        <div className="container">
          <div className="settings-layout">
            <nav className="settings-nav" aria-label="Settings navigation">
              <a href="#account" className="settings-nav-link active">
                Account
              </a>
              <a href="#notifications" className="settings-nav-link">
                Notifications
              </a>
              <a href="#privacy" className="settings-nav-link">
                Privacy
              </a>
              <a href="#security" className="settings-nav-link">
                Security
              </a>
            </nav>
            <div className="settings-content">
              <section className="settings-card" id="account">
                <div className="card-heading">
                  <h2>Account information</h2>{" "}
                  <p> Update the information connected to your account. </p>
                </div>
                <form id="accountForm">
                  <div className="form-grid">
                    <div className="form-group">
                      <label htmlFor="settingsName"> Full name </label>
                      <input
                        type="text"
                        id="settingsName"
                        placeholder="Your full name"
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="settingsEmail"> Email address </label>
                      <input
                        type="email"
                        id="settingsEmail"
                        placeholder="you@example.com"
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="settingsPhone"> Phone number </label>
                      <input
                        type="tel"
                        id="settingsPhone"
                        placeholder="+91 98765 43210"
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="settingsLanguage"> Language </label>
                      <select id="settingsLanguage">
                        <option value="English">English</option>
                        <option value="Hindi">Hindi</option>
                      </select>
                    </div>
                  </div>
                  <div className="form-actions">
                    <button type="submit" className="save-button">
                      Save account
                    </button>
                  </div>
                  <p className="save-message" id="accountMessage" role="status">
                    Account settings saved.
                  </p>
                </form>
              </section>
              <section className="settings-card" id="notifications">
                <div className="card-heading">
                  <h2>Notifications</h2>{" "}
                  <p> Choose which updates you want to receive. </p>
                </div>
                <div className="setting-row">
                  <div className="setting-info">
                    <strong>Job recommendations</strong>
                    <span> Receive roles matched to your profile. </span>
                  </div>
                  <button
                    type="button"
                    className="toggle active"
                    data-setting="jobRecommendations"
                    aria-label="Toggle job recommendations"
                    aria-pressed="true"
                  ></button>
                </div>
                <div className="setting-row">
                  <div className="setting-info">
                    <strong>Application updates</strong>
                    <span>
                      {" "}
                      Get notified about changes to your applications.{" "}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="toggle active"
                    data-setting="applicationUpdates"
                    aria-label="Toggle application updates"
                    aria-pressed="true"
                  ></button>
                </div>
                <div className="setting-row">
                  <div className="setting-info">
                    <strong>Career insights</strong>
                    <span>
                      {" "}
                      Receive resume, interview, and career guidance.{" "}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="toggle active"
                    data-setting="careerInsights"
                    aria-label="Toggle career insights"
                    aria-pressed="true"
                  ></button>
                </div>
                <div className="setting-row">
                  <div className="setting-info">
                    <strong>Marketing emails</strong>
                    <span>
                      {" "}
                      Receive product news and platform announcements.{" "}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="toggle"
                    data-setting="marketingEmails"
                    aria-label="Toggle marketing emails"
                    aria-pressed="false"
                  ></button>
                </div>
              </section>
              <section className="settings-card" id="privacy">
                <div className="card-heading">
                  <h2>Privacy</h2>{" "}
                  <p> Control how your profile appears to employers. </p>
                </div>
                <div className="setting-row">
                  <div className="setting-info">
                    <strong>Let companies find my profile</strong>
                    <span>
                      {" "}
                      Companies hiring on Ventrix Hire can see your profile,
                      skills, contact details and resume, and contact you
                      about jobs. Turn this off to hide your profile.{" "}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="toggle"
                    id="companyVisibilityToggle"
                    aria-label="Let companies on Ventrix Hire find my profile"
                    aria-pressed="false"
                  ></button>
                </div>
                <p className="save-message" id="privacyMessage" role="status"></p>
                <div className="setting-row">
                  <div className="setting-info">
                    <strong>Show salary preferences</strong>
                    <span>
                      {" "}
                      Let AI use your salary preferences for
                      recommendations.{" "}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="toggle active"
                    data-setting="salaryPreferences"
                    aria-label="Toggle salary preferences"
                    aria-pressed="true"
                  ></button>
                </div>
              </section>
              <section className="settings-card" id="security">
                <div className="card-heading">
                  <h2>Security</h2>{" "}
                  <p> Update your password and account access. </p>
                </div>
                <form id="passwordForm">
                  <div className="form-grid">
                    <div className="form-group full-width">
                      <label htmlFor="currentPassword">
                        {" "}
                        Current password{" "}
                      </label>
                      <div className="password-wrapper">
                        <input
                          type="password"
                          id="currentPassword"
                          placeholder="Enter current password"
                          required
                        />
                        <button
                          type="button"
                          className="show-password"
                          data-target="currentPassword"
                        >
                          Show
                        </button>
                      </div>
                    </div>
                    <div className="form-group">
                      <label htmlFor="newPassword"> New password </label>
                      <div className="password-wrapper">
                        <input
                          type="password"
                          id="newPassword"
                          placeholder="New password"
                          minLength="6"
                          required
                        />
                        <button
                          type="button"
                          className="show-password"
                          data-target="newPassword"
                        >
                          Show
                        </button>
                      </div>
                    </div>
                    <div className="form-group">
                      <label htmlFor="confirmPassword">
                        {" "}
                        Confirm password{" "}
                      </label>
                      <div className="password-wrapper">
                        <input
                          type="password"
                          id="confirmPassword"
                          placeholder="Confirm password"
                          minLength="6"
                          required
                        />
                        <button
                          type="button"
                          className="show-password"
                          data-target="confirmPassword"
                        >
                          Show
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="form-actions">
                    <button type="submit" className="save-button">
                      Change password
                    </button>
                  </div>
                  <p
                    className="save-message"
                    id="passwordMessage"
                    role="status"
                  >
                    Password updated successfully.
                  </p>
                </form>
              </section>
              <section className="settings-card danger-card">
                <div className="card-heading">
                  <h2>Danger zone</h2>{" "}
                  <p> These actions affect your account permanently. </p>
                </div>
                <button
                  type="button"
                  className="delete-button"
                  id="deleteAccountButton"
                >
                  Delete account
                </button>
              </section>
            </div>
          </div>
        </div>
      </main>
      <div className="confirm-modal" id="confirmModal" aria-hidden="true">
        <div className="modal-overlay" id="modalOverlay"></div>
        <div className="modal-card" role="dialog" aria-modal="true">
          <h2>Delete account?</h2>
          <p>
            This frontend demo will clear your local account data. In a
            production system, account deletion should be handled securely by
            your backend.
          </p>
          <div className="modal-actions">
            <button type="button" className="cancel-button" id="cancelDelete">
              Cancel
            </button>
            <button type="button" className="confirm-delete" id="confirmDelete">
              Delete account
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
