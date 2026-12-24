import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { API_ORIGIN } from "../config.js";
import { getToken, getUserRole } from "../auth.js";
import "./NotificationToaster.css";

const TOAST_KEY = "ventrixNotificationsToastAt";
const REFRESH_MS = 45 * 1000;
const TOAST_MS = 9000;
// Recruiter actions and interviews pop up. Login alerts only go to the list.
const TOAST_TYPES = new Set(["APPLICATION", "INTERVIEW"]);

async function fetchNotifications() {
  const token = getToken();
  if (!token) return null;
  try {
    const response = await fetch(`${API_ORIGIN}/api/v1/notifications`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  }
}

// New notifications since the last pop-up. The first visit only sets the starting point.
function takeNew(notifications) {
  const stored = Number(localStorage.getItem(TOAST_KEY));
  const times = notifications.map((item) => new Date(item.createdAt).getTime() || 0);
  const newest = Math.max(0, ...times);
  if (!stored) {
    localStorage.setItem(TOAST_KEY, String(Math.max(Date.now(), newest)));
    return [];
  }
  if (newest > stored) localStorage.setItem(TOAST_KEY, String(newest));
  return notifications.filter(
    (item, index) => !item.isRead && TOAST_TYPES.has(item.type) && times[index] > stored
  );
}

// Shows the unread count on every Notifications link on the page.
function paintBadges(count) {
  document.querySelectorAll('a[href="/notifications"]').forEach((link) => {
    if (link.closest(".notification-toast")) return;
    let badge = link.querySelector(".notification-count-badge");
    if (!count) {
      badge?.remove();
      return;
    }
    if (!badge) {
      badge = document.createElement("span");
      badge.className = "notification-count-badge";
      badge.setAttribute("aria-hidden", "true");
      link.appendChild(badge);
    }
    badge.textContent = count > 99 ? "99+" : String(count);
  });
}

export default function NotificationToaster() {
  const { pathname } = useLocation();
  const [toast, setToast] = useState(null);
  const unreadRef = useRef(0);
  const active = Boolean(getToken()) && getUserRole() === "JOB_SEEKER";

  useEffect(() => {
    if (!active) return undefined;
    let cancelled = false;

    const refresh = async () => {
      const data = await fetchNotifications();
      if (cancelled || !data) return;
      const notifications = Array.isArray(data.notifications) ? data.notifications : [];
      unreadRef.current = Number(data.unreadCount) || 0;
      paintBadges(unreadRef.current);

      const fresh = takeNew(notifications);
      if (fresh.length === 1) {
        setToast({ key: fresh[0].id, title: fresh[0].title, message: fresh[0].message });
      } else if (fresh.length > 1) {
        setToast({
          key: fresh.map((item) => item.id).join(","),
          title: `${fresh.length} new updates`,
          message: fresh[0].message,
        });
      }
    };

    refresh();
    const timer = window.setInterval(refresh, REFRESH_MS);
    const onVisible = () => document.visibilityState === "visible" && refresh();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [active]);

  // Pages draw their own menus, so add the badge again after each page change.
  useEffect(() => {
    if (!active) return undefined;
    const timer = window.setTimeout(() => paintBadges(unreadRef.current), 400);
    return () => window.clearTimeout(timer);
  }, [active, pathname]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(null), TOAST_MS);
    return () => window.clearTimeout(timer);
  }, [toast]);

  if (!active || !toast) return null;

  return (
    <div className="notification-toast" role="status" aria-live="polite" key={toast.key}>
      <span className="notification-toast-icon" aria-hidden="true">🔔</span>
      <div className="notification-toast-copy">
        <strong>{toast.title}</strong>
        <span>{toast.message}</span>
        <a href="/notifications">View notifications</a>
      </div>
      <button
        type="button"
        className="notification-toast-close"
        aria-label="Close notification"
        onClick={() => setToast(null)}
      >
        ×
      </button>
    </div>
  );
}
