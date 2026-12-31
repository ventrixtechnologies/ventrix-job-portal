import { trackEvent } from "../../metaPixel.js";
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { usePage } from "../../hooks/usePage.js";
import { API_ORIGIN } from "../../config.js";
import { getToken, getUserRole, rememberRedirect } from "../../auth.js";
import BackToDashboard from "../../components/BackToDashboard.jsx";
import jobsCss from "../Jobs/Jobs.css?inline";
import css from "./JobDetails.css?inline";
import { companyLogoUrl } from "../../companyLogo.js";
import { calculateJobMatch } from "../../jobMatch.js";

const API_BASE = API_ORIGIN + "/api/v1";

// Company logo, or the first letter if there is no logo or it fails to load.
function CompanyBadge({ job }) {
  const [failed, setFailed] = useState(false);
  const url = companyLogoUrl(job);
  const letter = (job.company?.name || "C").charAt(0).toUpperCase();
  if (!url || failed) return <div className="jd-logo">{letter}</div>;
  return (
    <div
      className="jd-logo"
      style={{
        background: "#fff",
        border: "1px solid #e5e7eb",
        overflow: "hidden",
      }}
    >
      <img
        src={url}
        alt=""
        onError={() => setFailed(true)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "contain",
          padding: 4,
          boxSizing: "border-box",
          display: "block",
        }}
      />
    </div>
  );
}
const MAX_RESUME_BYTES = 5 * 1024 * 1024;
const RESUME_EXTENSIONS = [".pdf", ".doc", ".docx", ".txt"];
const RESUME_MIME_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
];

const JOB_TYPES = {
  FULL_TIME: "Full time",
  PART_TIME: "Part time",
  INTERNSHIP: "Internship",
  CONTRACT: "Contract",
  REMOTE: "Remote",
};

const STATUS_LABELS = {
  APPLIED: "Applied",
  UNDER_REVIEW: "Under review",
  SHORTLISTED: "Shortlisted",
  INTERVIEW: "Interview",
  OFFERED: "Offered",
  REJECTED: "Not selected",
  WITHDRAWN: "Withdrawn",
};

function storedUser() {
  try {
    return JSON.parse(
      localStorage.getItem("ventrixUser") ||
        sessionStorage.getItem("ventrixUser") ||
        "null",
    );
  } catch {
    return null;
  }
}

async function api(path, options = {}) {
  const token = getToken();
  let response;
  try {
    response = await fetch(API_BASE + path, {
      ...options,
      headers: {
        ...(options.headers || {}),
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

// How well the job fits the person's profile, from the same score as the dashboard.
function MatchScore({ job, profile }) {
  if (!profile) return null;
  const match = calculateJobMatch(job, profile);
  const level = match.score >= 70 ? "high" : match.score >= 40 ? "mid" : "low";
  const label =
    level === "high"
      ? "Strong match"
      : level === "mid"
        ? "Good match"
        : "Low match";
  return (
    <div className={`jd-match jd-match-${level}`}>
      <div className="jd-match-top">
        <span className="jd-match-title">✦ AI match score</span>
        <strong>{match.score}%</strong>
      </div>
      <div
        className="jd-match-bar"
        role="progressbar"
        aria-valuenow={match.score}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="AI match score"
      >
        <span style={{ width: `${match.score}%` }} />
      </div>
      <p className="jd-match-text">
        {match.hasSkills ? (
          match.matchedSkills.length ? (
            <>
              {label}. Your skills in this job:{" "}
              {match.matchedSkills.slice(0, 6).join(", ")}
              {match.matchedSkills.length > 6 ? " and more" : ""}.
            </>
          ) : (
            <>{label}. None of your profile skills are mentioned in this job.</>
          )
        ) : (
          <>
            <a href="/profile">Add your skills</a> to see how well you match.
          </>
        )}
      </p>
    </div>
  );
}

function formatSalary(job) {
  const { salaryMin, salaryMax } = job;
  const currency = job.salaryCurrency || "INR";
  const format = (value) => Number(value).toLocaleString("en-IN");
  if (salaryMin && salaryMax)
    return `${currency} ${format(salaryMin)} – ${format(salaryMax)}`;
  if (salaryMin) return `From ${currency} ${format(salaryMin)}`;
  if (salaryMax) return `Up to ${currency} ${format(salaryMax)}`;
  return null;
}

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ""
    : date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
}

export default function JobDetails() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const jobId = params.get("id") || "";

  const [job, setJob] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [application, setApplication] = useState(null);
  const [resume, setResume] = useState(null);
  const [profile, setProfile] = useState(null);
  // "profile" = send the resume saved on My profile, "upload" = pick another file.
  const [resumeChoice, setResumeChoice] = useState("upload");
  const [coverLetter, setCoverLetter] = useState("");
  const [consent, setConsent] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);
  const [confirmWithdraw, setConfirmWithdraw] = useState(false);

  usePage({
    title: job ? `${job.title} | VentrixCarros` : "Job details | VentrixCarros",
    description: "Job details and application on VentrixCarros.",
    css: jobsCss + "\n" + css,
    bodyClass: "",
  });

  const token = getToken();
  const user = storedUser();
  const role = String(user?.role || "").toUpperCase();

  useEffect(() => {
    let cancelled = false;
    if (!jobId) {
      setLoadError("No job was selected.");
      return undefined;
    }

    api(`/jobs/${encodeURIComponent(jobId)}`)
      .then((data) => !cancelled && setJob(data.job))
      .catch(
        (error) =>
          !cancelled &&
          setLoadError(
            error.status === 404
              ? "This job is no longer available."
              : error.message,
          ),
      );

    if (token && role === "JOB_SEEKER") {
      api("/profile/me")
        .then((data) => {
          if (cancelled) return;
          setProfile(data.profile || {});
          if (data.profile?.resume) setResumeChoice("profile");
        })
        .catch(() => !cancelled && setProfile({}));

      api("/applications/me")
        .then((data) => {
          if (cancelled) return;
          const existing = (data.applications || []).find(
            (item) => item.jobId === jobId,
          );
          if (existing) setApplication(existing);
        })
        .catch(() => {});
    }

    return () => {
      cancelled = true;
    };
  }, [jobId, token, role]);

  function goToLogin() {
    rememberRedirect(`/job-details?id=${encodeURIComponent(jobId)}`);
    navigate("/login?auth=required");
  }

  function pickResume(event) {
    const file = event.target.files?.[0] || null;
    setMessage(null);
    if (!file) {
      setResume(null);
      return;
    }
    // Phones sometimes give files no extension; the server checks the real type.
    const dot = file.name.lastIndexOf(".");
    const extension = dot > 0 ? file.name.slice(dot).toLowerCase() : "";
    if (
      extension &&
      !RESUME_EXTENSIONS.includes(extension) &&
      !RESUME_MIME_TYPES.includes(file.type)
    ) {
      setMessage({
        type: "error",
        text: "Resume must be a PDF, DOC, DOCX or TXT file.",
      });
      event.target.value = "";
      return;
    }
    if (file.size > MAX_RESUME_BYTES) {
      setMessage({
        type: "error",
        text: "Resume files must be 5 MB or smaller.",
      });
      event.target.value = "";
      return;
    }
    setResume(file);
  }

  async function apply(event) {
    event.preventDefault();
    if (busy) return;

    const useProfileResume =
      resumeChoice === "profile" && Boolean(profile?.resume);
    if (
      !useProfileResume &&
      resumeChoice === "upload" &&
      !resume &&
      (job.externalSource === "hire" || profile?.resume)
    ) {
      setMessage({
        type: "error",
        text: profile?.resume
          ? "Please choose a file, or pick the resume from your profile."
          : "Please attach your resume so the company can review it.",
      });
      return;
    }

    const form = new FormData();
    form.append("jobId", job.id);
    if (coverLetter.trim()) form.append("coverLetter", coverLetter.trim());
    form.append("communicationConsent", consent ? "true" : "false");
    form.append("useProfileResume", useProfileResume ? "true" : "false");
    if (!useProfileResume && resume) form.append("resume", resume, resume.name);

    setBusy(true);
    setMessage(null);
    try {
      const data = await api("/applications", { method: "POST", body: form });
      setApplication(data.application);
      trackEvent("SubmitApplication", { content_name: job.title || "Job" });
      setMessage({
        type: "success",
        text: "Application sent! You can follow it on your Applications page.",
      });
    } catch (error) {
      if (error.status === 401) return goToLogin();
      setMessage({ type: "error", text: error.message });
    } finally {
      setBusy(false);
    }
  }

  async function withdraw() {
    if (busy || !application) return;
    if (!confirmWithdraw) {
      setConfirmWithdraw(true);
      return;
    }

    setBusy(true);
    setMessage(null);
    try {
      const data = await api(
        `/applications/${encodeURIComponent(application.id)}/withdraw`,
        {
          method: "PATCH",
        },
      );
      setApplication(data.application);
      setMessage({
        type: "success",
        text: "Application withdrawn. You can apply again below.",
      });
    } catch (error) {
      if (error.status === 401) return goToLogin();
      setMessage({ type: "error", text: error.message });
    } finally {
      setBusy(false);
      setConfirmWithdraw(false);
    }
  }

  // A withdrawn application does not block a new one.
  const activeApplication =
    application && application.status !== "WITHDRAWN" ? application : null;
  const canWithdraw =
    activeApplication &&
    !["REJECTED", "OFFERED"].includes(activeApplication.status);

  const salary = job ? formatSalary(job) : null;
  // Job seekers already have the shared top bar, so this page's header is for everyone else.
  const isSeeker = Boolean(token) && getUserRole() === "JOB_SEEKER";

  return (
    <>
      <header className="site-header" hidden={isSeeker}>
        <div className="container navbar">
          <a href="/" aria-label="VentrixCarros Home">
            <img
              src="/logo.png"
              alt="VentrixCarros Logo"
              className="logo-image"
            />
          </a>
          <nav className="header-actions">
            <BackToDashboard className="header-link" homeLabel="Home" />
            <a href="/jobs" className="dashboard-button">
              All jobs
            </a>
          </nav>
        </div>
      </header>

      <main className="job-details-page">
        <div className="container">
          <a href="/jobs" className="jd-back">
            ← Back to jobs
          </a>

          {loadError && (
            <div className="jd-card jd-empty">
              <h1>Job not found</h1>
              <p>{loadError}</p>
              <a href="/jobs" className="jd-button">
                Browse jobs
              </a>
            </div>
          )}

          {!loadError && !job && (
            <div className="jd-card jd-loading">Loading job…</div>
          )}

          {job && (
            <div className="jd-layout">
              <article className="jd-card jd-main">
                <div className="jd-heading">
                  <CompanyBadge job={job} />
                  <div>
                    <h1>{job.title}</h1>
                    <p className="jd-company">
                      {job.company?.name || "Company"}
                    </p>
                  </div>
                </div>

                <div className="jd-tags">
                  {job.location && <span>⌖ {job.location}</span>}
                  <span>◷ {JOB_TYPES[job.jobType] || job.jobType}</span>
                  {job.workMode && <span>{job.workMode}</span>}
                  {salary && <span>₹ {salary}</span>}
                  {job.createdAt && (
                    <span>Posted {formatDate(job.createdAt)}</span>
                  )}
                </div>

                <h2>About the role</h2>
                <p className="jd-text">{job.description}</p>

                {job.requirements && (
                  <>
                    <h2>Requirements</h2>
                    <p className="jd-text">{job.requirements}</p>
                  </>
                )}
              </article>

              <aside className="jd-card jd-apply">
                {role === "JOB_SEEKER" && token && (
                  <MatchScore job={job} profile={profile} />
                )}
                {activeApplication ? (
                  <>
                    <h2>You applied</h2>
                    <p className="jd-status">
                      Status:{" "}
                      <strong>
                        {STATUS_LABELS[activeApplication.status] ||
                          activeApplication.status}
                      </strong>
                    </p>
                    {message && (
                      <div className={`message show ${message.type}`}>
                        {message.text}
                      </div>
                    )}
                    <a href="/applications" className="jd-button">
                      View my applications
                    </a>
                    {canWithdraw && (
                      <>
                        <p className="jd-hint jd-reapply-hint">
                          You can apply for a job only once. To apply again,
                          withdraw this application first.
                        </p>
                        <button
                          type="button"
                          className="jd-button jd-button-outline"
                          onClick={withdraw}
                          disabled={busy}
                        >
                          {busy
                            ? "Withdrawing…"
                            : confirmWithdraw
                              ? "Click again to confirm"
                              : "Withdraw application"}
                        </button>
                      </>
                    )}
                  </>
                ) : !token ? (
                  <>
                    <h2>Interested?</h2>
                    <p>
                      Log in or create a free account to apply for this job.
                    </p>
                    <button
                      type="button"
                      className="jd-button"
                      onClick={goToLogin}
                    >
                      Log in to apply
                    </button>
                  </>
                ) : role !== "JOB_SEEKER" ? (
                  <>
                    <h2>Applications</h2>
                    <p>Only job seeker accounts can apply for jobs.</p>
                  </>
                ) : (
                  <form onSubmit={apply} noValidate>
                    <h2>
                      {application ? "Apply again" : "Apply for this job"}
                    </h2>
                    {application && !message && (
                      <p className="jd-hint">
                        You withdrew your earlier application for this job.
                      </p>
                    )}

                    <span className="jd-label" id="resumeLabel">
                      Resume {job.externalSource === "hire" ? "" : "(optional)"}
                    </span>
                    {profile?.resume ? (
                      <div
                        className="jd-resume-choice"
                        role="radiogroup"
                        aria-labelledby="resumeLabel"
                      >
                        <label
                          className={`jd-option${resumeChoice === "profile" ? " is-on" : ""}`}
                        >
                          <input
                            type="radio"
                            name="resumeChoice"
                            value="profile"
                            checked={resumeChoice === "profile"}
                            onChange={() => {
                              setResumeChoice("profile");
                              setMessage(null);
                            }}
                          />
                          <span>
                            <strong>Use my profile resume</strong>
                            <small>{profile.resume.fileName}</small>
                          </span>
                        </label>
                        <label
                          className={`jd-option${resumeChoice === "upload" ? " is-on" : ""}`}
                        >
                          <input
                            type="radio"
                            name="resumeChoice"
                            value="upload"
                            checked={resumeChoice === "upload"}
                            onChange={() => setResumeChoice("upload")}
                          />
                          <span>
                            <strong>Upload a different resume</strong>
                            <small>Only for this application</small>
                          </span>
                        </label>
                      </div>
                    ) : null}
                    {(!profile?.resume || resumeChoice === "upload") && (
                      <>
                        <input
                          id="resumeInput"
                          type="file"
                          accept=".pdf,.doc,.docx,.txt,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
                          onChange={pickResume}
                          className="jd-file"
                          aria-labelledby="resumeLabel"
                        />
                        <small className="jd-hint">
                          PDF, DOC, DOCX or TXT, up to 5 MB.
                          {profile && !profile.resume && (
                            <>
                              {" "}
                              <a href="/profile">
                                Save a resume on your profile
                              </a>{" "}
                              to apply faster next time.
                            </>
                          )}
                        </small>
                      </>
                    )}

                    <label className="jd-label" htmlFor="coverLetterInput">
                      Cover letter (optional)
                    </label>
                    <textarea
                      id="coverLetterInput"
                      rows={5}
                      maxLength={5000}
                      value={coverLetter}
                      onChange={(event) => setCoverLetter(event.target.value)}
                      placeholder="Why are you a good fit for this role?"
                    />

                    <label className="jd-check">
                      <input
                        type="checkbox"
                        checked={consent}
                        onChange={(event) => setConsent(event.target.checked)}
                      />
                      Let the company email me about this application
                    </label>

                    {message && (
                      <div className={`message show ${message.type}`}>
                        {message.text}
                      </div>
                    )}

                    <p className="jd-terms-note">
                      By applying, you agree to our{" "}
                      <a
                        href="/terms-and-conditions"
                        target="_blank"
                        rel="noopener"
                      >
                        Terms and Conditions
                      </a>
                      .
                    </p>

                    <button type="submit" className="jd-button" disabled={busy}>
                      {busy ? "Sending…" : "Submit application"}
                    </button>
                  </form>
                )}
              </aside>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
