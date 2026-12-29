import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_ORIGIN } from "../config.js";
import { getToken, clearSession } from "../auth.js";
import "./SeekerTopbar.css";
import BellIcon from "./BellIcon.jsx";

function storedUser() {
  try {
    return JSON.parse(
      localStorage.getItem("ventrixUser") || sessionStorage.getItem("ventrixUser") || "{}"
    ) || {};
  } catch {
    return {};
  }
}

function initialsOf(name) {
  return (
    String(name || "")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("") || "U"
  );
}

function photoUrl(path) {
  if (!path) return "";
  return /^https?:\/\//i.test(path) ? path : API_ORIGIN + (path.startsWith("/") ? path : "/" + path);
}

// The dashboard's top bar (logo, notifications, name, logout), shown on every
// job seeker page on desktop so the header looks the same everywhere.
export default function SeekerTopbar() {
  const navigate = useNavigate();
  const [name, setName] = useState(() => storedUser().name || "");
  const [photo, setPhoto] = useState("");
  const [photoFailed, setPhotoFailed] = useState(false);

  useEffect(() => {
    const token = getToken();
    if (!token) return undefined;
    let cancelled = false;
    fetch(API_ORIGIN + "/api/v1/profile/me", { headers: { Authorization: `Bearer ${token}` } })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (cancelled || !data?.profile) return;
        if (data.profile.fullName) setName(data.profile.fullName);
        setPhoto(photoUrl(data.profile.profilePicture));
        setPhotoFailed(false);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  // My profile tells the bar when the photo is changed or removed.
  useEffect(() => {
    const onPhoto = (event) => {
      setPhoto(photoUrl(event.detail || ""));
      setPhotoFailed(false);
    };
    window.addEventListener("ventrix:profile-photo", onPhoto);
    return () => window.removeEventListener("ventrix:profile-photo", onPhoto);
  }, []);

  function logout() {
    clearSession();
    for (const key of ["isLoggedIn", "userName", "userEmail", "userRole", "profileFullName"]) {
      localStorage.removeItem(key);
    }
    navigate("/login", { replace: true });
  }

  return (
    <header className="seeker-topbar">
      <a href="/" className="seeker-topbar-logo" aria-label="Ventrix CareerOS home">
        <img src="/logo.png" alt="Ventrix CareerOS" />
      </a>

      <div className="seeker-topbar-actions">
        <a href="/notifications" className="seeker-topbar-bell" aria-label="View notifications">
          <BellIcon />
        </a>

        <a href="/profile" className="seeker-topbar-user" title="My profile">
          <span className="seeker-topbar-avatar" aria-hidden="true">
            {photo && !photoFailed ? (
              <img src={photo} alt="" onError={() => setPhotoFailed(true)} />
            ) : (
              initialsOf(name)
            )}
          </span>
          <span className="seeker-topbar-name">
            <strong>{name || "My account"}</strong>
            <small>Job seeker</small>
          </span>
        </a>

        <button type="button" className="seeker-topbar-logout" onClick={logout}>
          Logout
        </button>
      </div>
    </header>
  );
}
