import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { getToken, getUserRole } from "../auth.js";
import "./SeekerSidebar.css";
import BellIcon from "./BellIcon.jsx";

// The job seeker menu.
export const SEEKER_LINKS = [
  { href: "/dashboard", icon: "▦", label: "Dashboard" },
  { href: "/profile", icon: "♙", label: "My profile" },
  { href: "/jobs", icon: "⌕", label: "Find jobs" },
  { href: "/dashboard#careerTools", icon: "✦", label: "AI career center" },
  { href: "/applications", icon: "▤", label: "Applications" },
  { href: "/saved-jobs", icon: "♡", label: "Saved jobs" },
  { href: "/notifications", icon: <BellIcon />, label: "Notifications" },
  { href: "/settings", icon: "⚙", label: "Settings" },
  { href: "/help", icon: "?", label: "Help center" },
  { href: "/support", icon: "⚑", label: "Support tickets" },
  { href: "/about", icon: "ⓘ", label: "About us" },
  { href: "/contact", icon: "✉", label: "Contact us" },
];

// Links shown directly in the top bar, in the same order as the dashboard.
const MAIN_LINKS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/jobs", label: "Find jobs" },
  { href: "/dashboard#careerTools", label: "AI center" },
  { href: "/applications", label: "Applications" },
  { href: "/saved-jobs", label: "Saved" },
  { href: "/notifications", label: "Alerts", icon: <BellIcon /> },
  { href: "/profile", label: "My profile" },
];

// Everything else goes in the "More" menu.
const MORE_LINKS = SEEKER_LINKS.filter((link) =>
  ["/settings", "/help", "/support", "/about", "/contact"].includes(link.href),
);

// Same drawings as the dashboard's bottom bar, so they look alike on every device.
const TAB_ICONS = {
  home: "M4 11l8-7 8 7v9h-5v-6H9v6H4z",
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l4.5 4.5",
  spark: "M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z",
  send: "M21 3L3 10l7 3 3 8zM10 13l11-10",
  user: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21c1-4 4-6 8-6s7 2 8 6",
};

const TABS = [
  { href: "/dashboard", icon: "home", label: "Home" },
  { href: "/jobs", icon: "search", label: "Jobs" },
  { href: "/dashboard#careerTools", icon: "spark", label: "AI tools" },
  { href: "/applications", icon: "send", label: "Applied" },
  { href: "/profile", icon: "user", label: "Profile" },
];

// Pages that show this bar. The dashboard is left out: it has its own.
const PAGES = [
  "/profile",
  "/jobs",
  "/job-details",
  "/applications",
  "/saved-jobs",
  "/notifications",
  "/settings",
  "/help",
  "/support",
  "/about",
  "/contact",
  "/terms",
  "/terms-and-conditions",
  "/privacy",
  "/resume",
  "/interview",
  "/cover-letter",
  "/roadmap",
  "/salary",
];

// The AI tools live in the AI career center on the dashboard.
const AI_TOOLS = [
  "/resume",
  "/interview",
  "/cover-letter",
  "/roadmap",
  "/salary",
];

export function MoreMenu({ pathname = "" }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const active = MORE_LINKS.some((link) => link.href === pathname);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => event.key === "Escape" && setOpen(false);
    const onPointer = (event) =>
      !ref.current?.contains(event.target) && setOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  return (
    <div className={`seeker-more${open ? " is-open" : ""}`} ref={ref}>
      <button
        type="button"
        className={`seeker-more-toggle${active ? " active" : ""}`}
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        More ▾
      </button>
      <div className="seeker-more-list">
        {MORE_LINKS.map((link) => (
          <a
            key={link.href}
            href={link.href}
            aria-current={link.href === pathname ? "page" : undefined}
          >
            {link.label}
          </a>
        ))}
      </div>
    </div>
  );
}

export default function SeekerSidebar() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const visible =
    PAGES.includes(pathname) &&
    Boolean(getToken()) &&
    getUserRole() === "JOB_SEEKER";

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!visible) return undefined;
    // Pages replace body's class list when they mount, so mark <html> instead.
    const root = document.documentElement;
    root.setAttribute("data-seeker-sidebar", "");
    return () => root.removeAttribute("data-seeker-sidebar");
  }, [visible]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!visible) return null;

  function isActive(href) {
    if (href === "/dashboard#careerTools") return AI_TOOLS.includes(pathname);
    if (href === "/jobs")
      return pathname === "/jobs" || pathname === "/job-details";
    return pathname === href;
  }

  return (
    <>
      <div className="seeker-header-wrap">
        <header className="seeker-header">
          <a href="/dashboard" className="seeker-logo">
            Ventrix CareerOS
          </a>

          <button
            type="button"
            className="seeker-menu-toggle"
            aria-expanded={open}
            aria-controls="seekerNav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((value) => !value)}
          >
            <span aria-hidden="true">{open ? "✕" : "☰"}</span>
          </button>

          <nav
            id="seekerNav"
            className={`seeker-nav${open ? " is-open" : ""}`}
            aria-label="Job seeker menu"
          >
            {MAIN_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className={`seeker-nav-link${isActive(item.href) ? " active" : ""}`}
                aria-current={isActive(item.href) ? "page" : undefined}
              >
                {item.label}
                {item.icon && (
                  <span className="seeker-nav-icon">{item.icon}</span>
                )}
              </a>
            ))}
            <MoreMenu pathname={pathname} />
          </nav>
        </header>
      </div>

      <nav className="seeker-tab-bar" aria-label="Quick navigation">
        {TABS.map((tab) => (
          <a
            key={tab.href}
            href={tab.href}
            className={isActive(tab.href) ? "active" : ""}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d={TAB_ICONS[tab.icon]} />
            </svg>
            {tab.label}
          </a>
        ))}
      </nav>
    </>
  );
}
