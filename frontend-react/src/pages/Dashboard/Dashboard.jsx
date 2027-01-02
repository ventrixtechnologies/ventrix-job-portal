import { usePage } from "../../hooks/usePage.js";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

import css from "./Dashboard.css?inline";
import setupPage from "./Dashboard.page.js";
import { MoreMenu } from "../../components/SeekerSidebar.jsx";

const ICONS = {
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  home: <path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" />,
  search: <path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l4.5 4.5" />,
  spark: <path d="M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z" />,
  send: <path d="M21 3L3 10l7 3 3 8zM10 13l11-10" />,
  user: (
    <path d="M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21c1-4 4-6 8-6s7 2 8 6" />
  ),
  file: <path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6" />,
  mic: (
    <path d="M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 12 0M12 17v4" />
  ),
  mail: <path d="M4 6h16v12H4zM4 7l8 6 8-6" />,
  route: <path d="M6 18L18 6M9 6h9v9" />,
  chart: <path d="M5 20v-6M12 20V9M19 20V4" />,
};

function Icon({ name }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      {ICONS[name]}
    </svg>
  );
}

const NAV_LINKS = [
  { label: "Dashboard", href: "#overview", active: true },
  { label: "Find jobs", href: "/jobs" },
  { label: "AI center", href: "#careerTools" },
  { label: "Applications", href: "/applications" },
  { label: "Saved", href: "/saved-jobs" },
  { label: "Alerts", href: "/notifications", countId: "alertCount" },
  { label: "My profile", href: "/profile" },
];

const STATS = [
  {
    label: "Saved jobs",
    tone: "coral",
    id: "savedJobsCount",
    value: "0",
    href: "/saved-jobs",
  },
  {
    label: "Applications",
    tone: "lime",
    id: "applicationsCount",
    value: "0",
    href: "/applications",
  },
  {
    label: "Resume score",
    tone: "mint",
    id: "resumeScoreStat",
    value: "–",
    changeId: "resumeScoreChange",
    change: "Not analyzed yet",
    href: "/resume",
  },
  {
    label: "Mock interviews",
    tone: "gold",
    id: "interviewCount",
    value: "0",
    changeId: "interviewCountChange",
    change: "Practice sessions",
    href: "/interview",
  },
];

const TOOLS = [
  {
    href: "/resume",
    icon: "file",
    tone: "blue",
    title: "Resume analyzer",
    text: "Find missing keywords and improve your ATS score.",
    action: "Analyze resume",
  },
  {
    href: "/jobs",
    icon: "search",
    tone: "violet",
    title: "Job matcher",
    text: "Discover roles that fit your skills.",
    action: "Find matches",
  },
  {
    href: "/interview",
    icon: "mic",
    tone: "peach",
    title: "Mock interview",
    text: "Practice questions with instant feedback.",
    action: "Start practice",
  },
  {
    href: "/cover-letter",
    icon: "mail",
    tone: "mint",
    title: "Cover letter",
    text: "Write one tailored to a job.",
    action: "Create letter",
  },
  {
    href: "/roadmap",
    icon: "route",
    tone: "pink",
    title: "Career roadmap",
    text: "Plan your path to the target role.",
    action: "View roadmap",
  },
  {
    href: "/salary",
    icon: "chart",
    tone: "gold",
    title: "Salary insights",
    text: "Check pay and in-demand skills.",
    action: "Explore salaries",
  },
];

const LISTS = [
  {
    title: "Recent activity",
    listId: "recentActivityList",
    empty: "Save or apply for a job to start your timeline.",
    href: "/jobs",
    link: "Find jobs",
  },
  {
    title: "Saved jobs",
    listId: "savedJobsList",
    empty: "Jobs you save appear here.",
    href: "/jobs",
    link: "Browse jobs",
  },
  {
    title: "Applications",
    listId: "applicationsList",
    empty: "Apply to a job to track it here.",
    href: "/jobs",
    link: "See openings",
  },
  {
    title: "Cover letters",
    listId: "savedCoverLettersList",
    sectionId: "savedCoverLettersSection",
    empty: "Your saved letters appear here.",
    href: "/cover-letter",
    link: "Create new",
  },
];

const TABS = [
  { label: "Home", href: "#overview", icon: "home" },
  { label: "Jobs", href: "/jobs", icon: "search" },
  { label: "AI tools", href: "#careerTools", icon: "spark" },
  { label: "Applied", href: "/applications", icon: "send" },
  { label: "Profile", href: "/profile", icon: "user" },
];

const group = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06 } },
};

const rise = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
};

// Mirrors the "NN%" text written by Dashboard.page.js into the ring.
function useRingProgress() {
  const ringRef = useRef(null);

  useEffect(() => {
    const ring = ringRef.current;
    const label = ring?.querySelector(".progress-text");
    if (!label) return undefined;

    const sync = () => {
      const value = Math.min(
        100,
        Math.max(0, parseFloat(label.textContent) || 0),
      );
      ring.style.setProperty("--progress", value);
    };
    const observer = new MutationObserver(sync);
    observer.observe(label, {
      childList: true,
      characterData: true,
      subtree: true,
    });
    sync();
    return () => observer.disconnect();
  }, []);

  return ringRef;
}

export default function Dashboard() {
  const reduceMotion = useReducedMotion();
  const [menuOpen, setMenuOpen] = useState(false);
  const ringRef = useRingProgress();

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (event) => event.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  usePage({
    title: "Dashboard | VentrixCarros",
    description: "AI-powered VentrixCarros job seeker dashboard.",
    css,
    bodyClass: "",
    setup: setupPage,
  });

  const reveal = {
    variants: group,
    initial: reduceMotion ? false : "hidden",
    animate: "visible",
  };

  return (
    <>
      <header className="site-header">
        <a href="/" className="logo" aria-label="Ventrix CareerOS home">
          Ventrix CareerOS
        </a>

        <button
          type="button"
          className="menu-toggle"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="dashboardNav"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <Icon name={menuOpen ? "close" : "menu"} />
        </button>

        <nav
          id="dashboardNav"
          className={`top-nav${menuOpen ? " is-open" : ""}`}
          aria-label="Dashboard navigation"
          onClick={(event) => event.target.closest("a") && setMenuOpen(false)}
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className={`nav-link${item.active ? " active" : ""}`}
              aria-current={item.active ? "page" : undefined}
            >
              {item.label}
              {item.countId && <span className="nav-count" id={item.countId} />}
            </a>
          ))}
          <MoreMenu />
          <button type="button" className="logout-button" id="logoutButton">
            Logout
          </button>
        </nav>
      </header>

      <main className="dashboard-main">
        <motion.div className="container" {...reveal}>
          {/* Tell job seekers once that companies on Ventrix Hire can find their profile */}
          <div className="visibility-prompt" id="visibilityPrompt" hidden>
            <div>
              <strong>Companies can find your profile</strong>
              <p>
                Companies hiring on Ventrix Hire can see your profile, skills,
                contact details and resume, and contact you about jobs. You can
                hide your profile any time in Settings.
              </p>
              <p className="visibility-prompt-status" id="visibilityPromptStatus" role="status"></p>
            </div>
            <div className="visibility-prompt-actions">
              <button type="button" className="visibility-on" id="visibilityGotIt">Got it</button>
              <button type="button" className="visibility-later" id="visibilityHide">Hide my profile</button>
            </div>
          </div>

          {/* Hero and stats */}
          <div className="top-grid" id="overview">
            <motion.section className="welcome-card" variants={rise}>
              <div className="welcome-copy">
                <h1>
                  Hi <span id="welcomeName">there</span>, let’s land your next
                  job
                </h1>
                <p>
                  Upload your resume to get your first score and better matches.
                </p>
                <a href="/resume" className="welcome-action">
                  Upload resume
                </a>
              </div>

              <a
                href="/profile"
                className="profile-completion"
                ref={ringRef}
                title="Complete your profile"
              >
                <span className="ring-dot" aria-hidden="true" />
                <span className="progress-text">0%</span>
                <small>profile</small>
                <span className="progress-bar" hidden>
                  <span />
                </span>
              </a>
            </motion.section>

            <motion.section
              className="stats-grid"
              aria-label="Career statistics"
              variants={group}
            >
              {STATS.map((stat) => (
                <motion.a
                  href={stat.href}
                  className={`stat-card ${stat.tone}`}
                  key={stat.id}
                  variants={rise}
                >
                  <span className="stat-label">{stat.label}</span>
                  <strong className="stat-value" id={stat.id}>
                    {stat.value}
                  </strong>
                  {stat.changeId && (
                    <span className="sr-only" id={stat.changeId}>
                      {stat.change}
                    </span>
                  )}
                </motion.a>
              ))}
            </motion.section>
          </div>

          {/* Recommended jobs are inserted here by Dashboard.page.js */}
          <motion.section
            className="ai-career-center"
            id="careerTools"
            variants={group}
          >
            <div className="section-header">
              <h2>Your AI toolkit</h2>
            </div>

            <div className="ai-tools-grid">
              {TOOLS.map((tool) => (
                <motion.article
                  className="ai-tool-card"
                  key={tool.title}
                  variants={rise}
                >
                  <span className={`tile ${tool.tone}`}>
                    <Icon name={tool.icon} />
                  </span>
                  <div className="tool-body">
                    <h3>{tool.title}</h3>
                    <p>{tool.text}</p>
                    <a href={tool.href} className="tool-link">
                      {tool.action}
                    </a>
                  </div>
                </motion.article>
              ))}
            </div>
          </motion.section>

          <motion.div className="content-grid" variants={group}>
            {LISTS.map((list) => (
              <motion.section
                className="content-card"
                id={list.sectionId}
                key={list.listId}
                variants={rise}
              >
                <h2>{list.title}</h2>
                <div className="activity-list" id={list.listId}>
                  <p className="muted-text dashboard-empty-state">
                    {list.empty}
                  </p>
                </div>
                <a href={list.href} className="view-link">
                  {list.link}
                </a>
              </motion.section>
            ))}
          </motion.div>

          {/*
            Not shown in the new design. Kept hidden so Dashboard.page.js
            still finds every element it writes to.
          */}
          <div hidden>
            <a href="/profile" id="userAvatar">
              U
            </a>
            <strong id="userName">User</strong>
            <span className="notification-dot" />

            <strong id="resumeScoreValue">Not analyzed</strong>
            <span id="resumeScoreBar" />
            <strong id="matchScore">–</strong>
            <strong id="matchRole">Your best match</strong>
            <span id="matchCount">Loading matches...</span>
            <strong id="interviewPreviewTitle">No interviews yet</strong>
            <span id="interviewPreviewBar" />
            <span id="interviewPreviewRole" />
            <div id="roadmapPreview" />
            <span id="salaryRole">Your target role</span>
            <strong id="salaryRange">Get an estimate</strong>

            <div className="profile-card">
              <div id="profileAvatar" className="profile-mini-avatar">
                U
              </div>
              <h3 id="profileName">Your Name</h3>
              <p id="profileRole" />
              <div className="profile-progress">
                <span />
              </div>
              <div className="profile-progress-row">
                <strong>0%</strong>
              </div>
            </div>
          </div>
        </motion.div>
      </main>

      <nav className="tab-bar" aria-label="Quick navigation">
        {TABS.map((tab, index) => (
          <a
            key={tab.label}
            href={tab.href}
            className={index === 0 ? "active" : ""}
          >
            <Icon name={tab.icon} />
            {tab.label}
          </a>
        ))}
      </nav>
    </>
  );
}
