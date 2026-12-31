import { useEffect, useState } from "react";
import { usePage } from "../../hooks/usePage.js";
import { API_ORIGIN } from "../../config.js";
import { getToken, getUserRole, rememberRedirect } from "../../auth.js";
import BackToDashboard from "../../components/BackToDashboard.jsx";
import css from "./Support.css?inline";

const API_BASE = API_ORIGIN + "/api/v1";

const CATEGORIES = [
  "Account / login issue",
  "Job / application related",
  "AI tools",
  "Resume upload",
  "Technical issue",
  "Feedback / suggestion",
  "Other",
];

const PRIORITIES = [
  ["low", "Low"],
  ["medium", "Medium"],
  ["high", "High"],
];

const STATUS = {
  new: ["Waiting for reply", "waiting"],
  contacted: ["Replied", "replied"],
  follow_up: ["Follow up", "replied"],
  closed: ["Closed", "closed"],
};

const EMPTY = {
  category: "",
  priority: "medium",
  subject: "",
  phone: "",
  description: "",
};

async function api(path, options = {}) {
  const token = getToken();
  let response;
  try {
    response = await fetch(API_BASE + path, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
  } catch {
    throw new Error(
      "Cannot connect to the server. Please try again in a moment.",
    );
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.success === false) {
    const error = new Error(
      data.message || `Request failed (${response.status}).`,
    );
    error.status = response.status;
    throw error;
  }
  return data;
}

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ""
    : date.toLocaleString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
      });
}

export default function Support() {
  usePage({
    title: "Support tickets | VentrixCareerOS",
    description:
      "Submit a support ticket and follow our replies on VentrixCareerOS.",
    css,
    bodyClass: "",
    setup: null,
  });

  const isSeeker = getUserRole() === "JOB_SEEKER";
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);
  const [tickets, setTickets] = useState(null);
  const [listError, setListError] = useState("");

  async function loadTickets() {
    try {
      const data = await api("/support/tickets");
      setTickets(data.tickets || []);
      setListError("");
    } catch (error) {
      if (error.status === 401) {
        rememberRedirect("/support");
        window.location.href = "/login";
        return;
      }
      setListError(error.message);
      setTickets([]);
    }
  }

  useEffect(() => {
    if (!getToken()) {
      rememberRedirect("/support");
      window.location.href = "/login";
      return;
    }
    loadTickets();
  }, []);

  const set = (name) => (event) =>
    setForm((value) => ({ ...value, [name]: event.target.value }));

  async function submit(event) {
    event.preventDefault();
    setMessage(null);
    if (!form.category)
      return setMessage({
        type: "error",
        text: "Please choose what your ticket is about.",
      });
    if (form.subject.trim().length < 4)
      return setMessage({ type: "error", text: "Please add a short subject." });
    if (form.description.trim().length < 10) {
      return setMessage({
        type: "error",
        text: "Please describe the problem in at least 10 characters.",
      });
    }
    setBusy(true);
    try {
      const data = await api("/support/tickets", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setMessage({ type: "success", text: data.message });
      setForm(EMPTY);
      setTickets((list) => [data.ticket, ...(list || [])]);
    } catch (error) {
      setMessage({ type: "error", text: error.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {/* Job seekers get the top bar from SeekerSidebar; others see this header. */}
      {!isSeeker && (
        <header className="site-header">
          <a href="/" className="logo" aria-label="Ventrix CareerOS home">
            Ventrix CareerOS
          </a>
          <nav className="header-actions">
            <BackToDashboard className="header-link" homeLabel="Home" />
            <a href="/dashboard" className="dashboard-button">
              Dashboard
            </a>
          </nav>
        </header>
      )}

      <main className="support-page">
        <div className="container">
          <div className="support-head">
            <h1>Support tickets</h1>
            <p>
              Tell us what went wrong. Our team gets your ticket straight away
              and replies by email.
            </p>
          </div>

          <div className="support-layout">
            <section className="support-card" aria-labelledby="newTicketTitle">
              <h2 id="newTicketTitle">Submit a ticket</h2>
              <form id="ticketForm" onSubmit={submit} noValidate>
                <div className="support-row">
                  <label>
                    What is it about?
                    <select
                      id="ticketCategory"
                      value={form.category}
                      onChange={set("category")}
                      required
                    >
                      <option value="">Choose a topic</option>
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    How urgent is it?
                    <select
                      id="ticketPriority"
                      value={form.priority}
                      onChange={set("priority")}
                    >
                      {PRIORITIES.map(([v, l]) => (
                        <option key={v} value={v}>
                          {l}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <label>
                  Subject
                  <input
                    id="ticketSubject"
                    type="text"
                    maxLength={200}
                    value={form.subject}
                    onChange={set("subject")}
                    placeholder="Example: My resume will not upload"
                    required
                  />
                </label>
                <label>
                  Phone number (optional)
                  <input
                    id="ticketPhone"
                    type="tel"
                    maxLength={20}
                    value={form.phone}
                    onChange={set("phone")}
                    placeholder="e.g. 98765 43210"
                  />
                </label>
                <label>
                  Describe the problem
                  <textarea
                    id="ticketDescription"
                    rows={6}
                    maxLength={5000}
                    value={form.description}
                    onChange={set("description")}
                    placeholder="What were you doing, and what happened?"
                    required
                  />
                </label>

                {message && (
                  <div
                    className={`support-message ${message.type}`}
                    role="status"
                  >
                    {message.text}
                  </div>
                )}

                <button
                  type="submit"
                  id="submitTicket"
                  className="support-button"
                  disabled={busy}
                >
                  {busy ? "Sending…" : "Submit ticket"}
                </button>
              </form>
            </section>

            <section className="support-card" aria-labelledby="myTicketsTitle">
              <h2 id="myTicketsTitle">Your tickets</h2>
              {tickets === null && (
                <p className="support-muted">Loading your tickets…</p>
              )}
              {listError && (
                <p className="support-message error">{listError}</p>
              )}
              {tickets && tickets.length === 0 && !listError && (
                <p className="support-muted">
                  You haven't sent any tickets yet. New tickets show here.
                </p>
              )}
              <ul className="ticket-list" id="ticketList">
                {(tickets || []).map((t) => {
                  const [statusText, tone] = STATUS[t.status] || [
                    t.status,
                    "waiting",
                  ];
                  return (
                    <li key={t.id} className="ticket-item">
                      <div className="ticket-top">
                        <strong>{t.subject}</strong>
                        <span className={`ticket-status ${tone}`}>
                          {statusText}
                        </span>
                      </div>
                      <p className="ticket-meta">
                        {t.ticketNumber} · {t.category} ·{" "}
                        {formatDate(t.createdAt)}
                      </p>
                      <p className="ticket-text">{t.description}</p>
                      {t.adminReply && (
                        <div className="ticket-reply">
                          <strong>Reply from Ventrix support</strong>
                          <p>{t.adminReply}</p>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          </div>
        </div>
      </main>
    </>
  );
}
