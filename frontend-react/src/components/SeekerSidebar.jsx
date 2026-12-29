import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { getToken, getUserRole } from "../auth.js";
import "./SeekerSidebar.css";
import SeekerTopbar from "./SeekerTopbar.jsx";
import BellIcon from "./BellIcon.jsx";

// The job seeker menu. The dashboard uses this same list, so the order is the
// same on every page.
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

// Pages that show the sidebar. The dashboard is left out: it has its own.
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
  "/resume",
  "/interview",
  "/cover-letter",
  "/roadmap",
  "/salary",
];

// The AI tools live in the AI career center on the dashboard.
const AI_TOOLS = ["/resume", "/interview", "/cover-letter", "/roadmap", "/salary"];

export default function SeekerSidebar() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const visible =
    PAGES.includes(pathname) && Boolean(getToken()) && getUserRole() === "JOB_SEEKER";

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
    if (href === "/jobs") return pathname === "/jobs" || pathname === "/job-details";
    return pathname === href;
  }

  return (
    <>
      <SeekerTopbar />

      <button
        type="button"
        className="seeker-sidebar-toggle"
        aria-expanded={open}
        aria-controls="seekerSidebar"
        aria-label="Open menu"
        onClick={() => setOpen((value) => !value)}
      >
        <span aria-hidden="true">☰</span>
        <span className="seeker-sidebar-toggle-text">Menu</span>
      </button>

      {open && <div className="seeker-sidebar-backdrop" onClick={() => setOpen(false)} />}

      <aside
        id="seekerSidebar"
        className={`seeker-sidebar${open ? " is-open" : ""}`}
        aria-label="Job seeker menu"
      >
        <p className="seeker-sidebar-label">Job seeker workspace</p>
        <nav className="seeker-sidebar-nav">
          {SEEKER_LINKS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className={`seeker-sidebar-link${isActive(item.href) ? " active" : ""}`}
              aria-current={isActive(item.href) ? "page" : undefined}
            >
              <span className="seeker-sidebar-icon" aria-hidden="true">
                {item.icon}
              </span>
              {item.label}
            </a>
          ))}
        </nav>
      </aside>
    </>
  );
}
