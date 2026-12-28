import { lazy } from "react";

// After a new version is published, a browser that still has the old page
// open asks for page files that no longer exist, and the page fails with
// "Failed to fetch dynamically imported module". When that happens, reload
// once to pick up the new version instead of showing a broken page.
const RELOAD_KEY = "ventrixChunkReload";

export function lazyPage(load) {
  return lazy(() =>
    load()
      .then((module) => {
        sessionStorage.removeItem(RELOAD_KEY);
        return module;
      })
      .catch((error) => {
        const last = Number(sessionStorage.getItem(RELOAD_KEY) || 0);
        // Reload at most once a minute, so a real outage can't loop.
        if (Date.now() - last > 60000) {
          sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
          window.location.reload();
          return new Promise(() => {});
        }
        throw error;
      })
  );
}
