// Meta (Facebook) Pixel, ID 1731566391709436.
// index.html loads Meta's base code and sends the first PageView, so the
// pixel works from the very first paint. This module sends a PageView on every
// in-app page change and the standard events (Search, SubmitApplication, ...).
// Only standard events are sent, never names, emails, phone numbers or resume data.
const PIXEL_ID = String(import.meta.env.VITE_META_PIXEL_ID || "1731566391709436").trim();

let started = false;
// index.html already counted the page the visitor landed on.
let lastPath = typeof window === "undefined" ? "" : window.location.pathname;

function start() {
  if (started || typeof window === "undefined") return started;

  /* Fallback if the base code in index.html is missing. */
  if (!window.fbq) {
    if (!/^\d{6,20}$/.test(PIXEL_ID)) return false;
    const fbq = function (...args) {
      if (fbq.callMethod) fbq.callMethod(...args);
      else fbq.queue.push(args);
    };
    if (!window._fbq) window._fbq = fbq;
    fbq.push = fbq;
    fbq.loaded = true;
    fbq.version = "2.0";
    fbq.queue = [];
    window.fbq = fbq;

    const script = document.createElement("script");
    script.async = true;
    script.src = "https://connect.facebook.net/en_US/fbevents.js";
    document.head.appendChild(script);
    window.fbq("init", PIXEL_ID);
    window.fbq("track", "PageView");
  }

  started = true;
  return true;
}

export function trackPageView(path) {
  if (!start() || path === lastPath) return;
  lastPath = path;
  window.fbq("track", "PageView");
}

export function trackEvent(name, params) {
  if (!start()) return;
  if (params) window.fbq("track", name, params);
  else window.fbq("track", name);
}
