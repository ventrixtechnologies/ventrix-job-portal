// Page behaviour ported from frontend/dashboard.html.
// It runs once after the page mounts. listen() and timers are cleaned up on unmount.
import { API_ORIGIN } from "../../config.js";
import { fillCompanyLogo } from "../../companyLogo.js";
import { calculateJobMatch } from "../../jobMatch.js";

export default function setupPage({ navigate, listen, unlisten, timers }) {
  const API = API_ORIGIN + "/api/v1";

  // Authentication
  const token =
    localStorage.getItem("ventrixToken") ||
    sessionStorage.getItem("ventrixToken");

  const storedUser =
    localStorage.getItem("ventrixUser") ||
    sessionStorage.getItem("ventrixUser");

  let user = {};

  function clearAuthAndRedirect() {
    localStorage.removeItem("ventrixToken");
    localStorage.removeItem("ventrixUser");

    sessionStorage.removeItem("ventrixToken");
    sessionStorage.removeItem("ventrixUser");

    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("userName");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userRole");

    navigate.replace("/login");
  }

  try {
    user = storedUser ? JSON.parse(storedUser) : {};
  } catch (error) {
    console.error("Unable to read saved user information.", error);
  }

  if (!token) {
    clearAuthAndRedirect();
  }

  // Common API request
  async function apiRequest(endpoint) {
    const response = await fetch(API + endpoint, {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: "Bearer " + token,
      },
    });

    let result = {};

    try {
      result = await response.json();
    } catch {
      result = {};
    }

    // 401 means the login expired. 403 only means "not allowed here",
    // which must not log the person out.
    if (response.status === 401) {
      clearAuthAndRedirect();
      throw new Error("Your session has expired. Please log in again.");
    }

    if (!response.ok || result.success === false) {
      throw new Error(
        result.message || "Unable to retrieve dashboard information.",
      );
    }

    return result;
  }

  // Display profile photo or initials
  function renderDashboardAvatar(elementId, photoPath, initials) {
    const element = document.getElementById(elementId);
    if (!element) return;

    element.replaceChildren();

    if (photoPath) {
      const image = document.createElement("img");

      image.src = /^https?:\/\//i.test(photoPath)
        ? photoPath
        : API_ORIGIN +
          (photoPath.startsWith("/") ? photoPath : "/" + photoPath);

      image.alt = "Profile photo";

      image.onerror = () => {
        element.textContent = initials || "U";
      };

      element.appendChild(image);
    } else {
      element.textContent = initials || "U";
    }
  }

  // Display the logged-in user's information
  function updateUserInformation() {
    const name = user.name || user.fullName || "User";
    const firstName = name.trim().split(/\s+/)[0] || "User";

    const initials =
      name
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map((part) => part.charAt(0))
        .join("")
        .substring(0, 2)
        .toUpperCase() || "U";

    const elements = {
      welcomeName: firstName,
      userName: name,
      profileName: name,
    };

    Object.entries(elements).forEach(([id, value]) => {
      const element = document.getElementById(id);
      if (element) element.textContent = value;
    });

    renderDashboardAvatar("userAvatar", "", initials);
    renderDashboardAvatar("profileAvatar", "", initials);
  }

  // Update profile completion using the backend value
  function updateProfileCompletion(profile) {
    const completion = Math.max(
      0,
      Math.min(100, Number(profile?.completion) || 0),
    );

    const progressBars = [
      document.querySelector(".profile-completion .progress-bar span"),
      document.querySelector(".profile-progress span"),
    ];

    progressBars.forEach((bar) => {
      if (bar) bar.style.width = completion + "%";
    });

    const progressLabels = [
      document.querySelector(".profile-completion .progress-text"),
      document.querySelector(".profile-progress-row strong"),
    ];

    progressLabels.forEach((label) => {
      if (label) label.textContent = completion + "%";
    });

    const profileRole = document.getElementById("profileRole");

    if (profileRole) {
      profileRole.textContent =
        profile.headline || "Add your professional headline";
    }
  }

  // Match jobs against the student's profile.
  // This is rule-based matching, not AI-generated matching.

  // Create the recommendations section
  function createRecommendationSection() {
    if (document.getElementById("liveRecommendations")) return;

    const section = document.createElement("section");

    section.id = "liveRecommendations";
    section.className = "content-card dashboard-list-card";
    section.style.marginBottom = "28px";

    section.innerHTML = `
      <div class="section-header">
        <div>
          <h2>Recommended jobs</h2>
          <p class="muted-text">
            Jobs that match your profile by 35% or more.
          </p>
        </div>
        <a href="/jobs?sort=match" class="view-link">Explore all jobs</a>
      </div>

      <div id="recommendationList">
        <p class="muted-text">Loading recommended jobs...</p>
      </div>
    `;

    const careerSection = document.getElementById("careerTools");

    if (careerSection) {
      careerSection.insertAdjacentElement("beforebegin", section);
    } else {
      document.querySelector(".dashboard-main .container")?.prepend(section);
    }
  }

  // Render recommended jobs
  function renderRecommendations(jobs, profile) {
    const list = document.getElementById("recommendationList");

    if (!list) return;

    const skills = Array.isArray(profile.skills)
      ? profile.skills.filter(
          (skill) => typeof skill === "string" && skill.trim(),
        )
      : [];

    const recommendations = jobs.map((job) => ({
      job,
      ...calculateJobMatch(job, profile),
    }));

    recommendations.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;

      return new Date(b.job.createdAt) - new Date(a.job.createdAt);
    });

    // Only jobs that match at least this well are recommended.
    const MIN_MATCH = 35;

    const topJobs = recommendations
      .filter((item) => item.score >= MIN_MATCH)
      .slice(0, 5);

    updateJobMatcherCard(recommendations, skills.length);

    if (!jobs.length) {
      document.getElementById("liveRecommendations")?.remove();
      return;
    }

    if (!topJobs.length) {
      list.innerHTML = "";

      const empty = document.createElement("p");
      empty.className = "muted-text";

      empty.innerHTML = skills.length
        ? `No open jobs match your profile by ${MIN_MATCH}% or more yet. <a href="/profile">Add more skills</a> or <a href="/jobs?sort=match">see all jobs by match</a>.`
        : `<a href="/profile">Add your skills</a> to get job recommendations.`;

      list.appendChild(empty);
      return;
    }

    list.innerHTML = "";

    topJobs.forEach(({ job, score, matchedSkills }) => {
      const row = document.createElement("div");
      row.className = "activity-row";

      const icon = document.createElement("span");
      icon.className = "activity-icon";

      fillCompanyLogo(icon, job, (job.title || "J").charAt(0).toUpperCase());

      const info = document.createElement("div");
      info.className = "activity-info";

      const title = document.createElement("strong");
      title.textContent = job.title || "Untitled job";

      const details = document.createElement("small");
      details.textContent = [
        job.company?.name || "Company",
        job.location || "Location not specified",
        formatLabel(job.jobType),
      ]
        .filter(Boolean)
        .join(" · ");

      const match = document.createElement("small");
      match.textContent =
        score +
        "% profile match" +
        (matchedSkills.length ? " · Skills: " + matchedSkills.join(", ") : "");

      info.append(title, details, match);

      const link = document.createElement("a");
      link.className = "view-link";
      link.href = "/job-details?id=" + encodeURIComponent(job.id);
      link.textContent = "View job";

      row.append(icon, info, link);
      list.appendChild(row);
    });
  }

  function renderApplicationsPreview(applications) {
    const section = Array.from(document.querySelectorAll(".content-card")).find(
      (card) => card.querySelector("h2")?.textContent.trim() === "Applications",
    );

    if (!section) return;

    section.querySelectorAll(".activity-row").forEach((row) => row.remove());

    section
      .querySelectorAll(".dashboard-empty-state")
      .forEach((el) => el.remove());

    const header = section.querySelector(".section-header");
    if (!header) return;

    if (!applications.length) {
      const empty = document.createElement("p");
      empty.className = "muted-text dashboard-empty-state";
      empty.textContent = "You haven't applied for any jobs yet.";
      header.insertAdjacentElement("afterend", empty);
      return;
    }

    applications.slice(0, 3).forEach((application) => {
      const job = application.job || {};

      const row = document.createElement("div");
      row.className = "activity-row";

      const icon = document.createElement("span");
      icon.className = "activity-icon";

      fillCompanyLogo(icon, job, (job.title || "J").charAt(0).toUpperCase());

      const info = document.createElement("div");
      info.className = "activity-info";

      const title = document.createElement("strong");
      title.textContent = job.title || "Job application";

      const details = document.createElement("small");

      const status = String(application.status || "SUBMITTED")
        .toLowerCase()
        .replace(/_/g, " ")
        .replace(/\b\w/g, (char) => char.toUpperCase());

      details.textContent = `${job.company?.name || "Company"} · ${status}`;

      info.append(title, details);
      row.append(icon, info);

      header.insertAdjacentElement("afterend", row);
    });
  }

  // Render cover letters saved by the authenticated student.
  async function renderSavedCoverLetters() {
    const list = document.getElementById("savedCoverLettersList");
    if (!list) return;

    try {
      const result = await apiRequest("/cover-letters");

      const letters = Array.isArray(result.coverLetters)
        ? result.coverLetters
        : Array.isArray(result.letters)
          ? result.letters
          : [];

      list.innerHTML = "";

      if (!letters.length) {
        const empty = document.createElement("p");
        empty.className = "muted-text";

        empty.textContent =
          "You haven't saved any cover letters yet. Generate one to see it here.";

        list.appendChild(empty);
        return letters;
      }

      letters.slice(0, 5).forEach((letter) => {
        const row = document.createElement("div");
        row.className = "activity-row";

        const icon = document.createElement("span");
        icon.className = "activity-icon";
        icon.textContent = "✉";

        const info = document.createElement("div");
        info.className = "activity-info";

        const title = document.createElement("strong");
        title.textContent = letter.jobTitle || "Cover letter";

        const detail = document.createElement("small");

        detail.textContent =
          (letter.companyName || "Company not specified") +
          (letter.updatedAt
            ? " · Updated " + new Date(letter.updatedAt).toLocaleDateString()
            : "");

        info.append(title, detail);

        const open = document.createElement("a");
        open.className = "view-link";
        open.href = "/cover-letter?letterId=" + encodeURIComponent(letter.id);
        open.textContent = "Open";
        open.style.marginLeft = "12px";

        row.append(icon, info, open);
        list.appendChild(row);
      });

      return letters;
    } catch (error) {
      console.error("Saved cover letters could not be loaded:", error);

      list.textContent =
        "Unable to load saved cover letters. Please refresh the page.";

      return [];
    }
  }

  // ---------- Real data for the AI career center ----------

  function formatLabel(value) {
    return String(value || "")
      .toLowerCase()
      .replace(/_/g, " ")
      .replace(/^\w/, (char) => char.toUpperCase());
  }

  function setText(id, value) {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
  }

  function setWidth(id, percent) {
    const element = document.getElementById(id);

    if (element) {
      element.style.width = Math.max(0, Math.min(100, percent)) + "%";
    }
  }

  // A missing optional section must not break the whole dashboard.
  async function optionalRequest(endpoint) {
    try {
      return await apiRequest(endpoint);
    } catch (error) {
      console.warn("Dashboard section unavailable:", endpoint, error.message);
      return null;
    }
  }

  function updateResumeScore(result) {
    const latest = result?.latest;

    if (!latest) {
      setText("resumeScoreStat", "–");
      setText("resumeScoreChange", "Not analyzed yet");
      setText("resumeScoreValue", "Not analyzed");
      setWidth("resumeScoreBar", 0);
      return;
    }

    const score = Number(latest.matchScore) || 0;

    setText("resumeScoreStat", score + "%");
    setText("resumeScoreValue", score + "/100");
    setWidth("resumeScoreBar", score);

    const previous = result.previous;
    let change = "For " + latest.targetRole;

    if (previous) {
      const diff = score - (Number(previous.matchScore) || 0);

      if (diff > 0) change = "+" + diff + " since last analysis";
      else if (diff < 0) change = diff + " since last analysis";
      else change = "Same as last analysis";
    }

    setText("resumeScoreChange", change);
  }

  function updateJobMatcherCard(recommendations, skillCount) {
    if (!skillCount) {
      setText("matchScore", "–");
      setText("matchRole", "Add your skills");
      setText("matchCount", "Skills in your profile power matching");
      return;
    }

    const best = recommendations[0];

    if (!best || best.score === 0) {
      setText("matchScore", "0%");
      setText("matchRole", "No matches yet");
      setText("matchCount", "No open jobs match your skills");
      return;
    }

    const strong = recommendations.filter((item) => item.score >= 35).length;

    setText("matchScore", best.score + "%");
    setText("matchRole", best.job.title || "Top match");

    setText(
      "matchCount",
      strong === 1
        ? "1 job matches 35% or more"
        : strong + " jobs match 35% or more",
    );
  }

  function updateInterviewCard(interviews) {
    const completed = interviews.filter((item) => item.status === "COMPLETED");

    setText("interviewCount", String(completed.length));

    setText(
      "interviewCountChange",
      interviews.length > completed.length
        ? interviews.length - completed.length + " in progress"
        : "Practice sessions completed",
    );

    const latest = interviews[0];

    if (!latest) return;

    if (latest.status === "COMPLETED" && latest.overallScore != null) {
      setText(
        "interviewPreviewTitle",
        "Last score " + latest.overallScore + "/100",
      );

      setWidth("interviewPreviewBar", latest.overallScore);
    } else {
      setText("interviewPreviewTitle", "Interview in progress");
      setWidth("interviewPreviewBar", 0);
    }

    setText("interviewPreviewRole", (latest.role || "Practice") + " interview");
  }

  function updateRoadmapCard(roadmaps) {
    const preview = document.getElementById("roadmapPreview");

    const latest = Array.isArray(roadmaps) ? roadmaps[0] : null;
    const milestones = latest?.roadmap?.milestones;

    if (!preview || !Array.isArray(milestones) || !milestones.length) return;

    const done = new Set(latest.progress?.completedMilestones || []);

    let activeIndex = milestones.findIndex((_, index) => !done.has(index));

    if (activeIndex === -1) activeIndex = milestones.length - 1;

    // Show the next step in context: one before it and one after it.
    const start = Math.max(0, Math.min(activeIndex - 1, milestones.length - 3));

    preview.innerHTML = "";

    milestones.slice(start, start + 3).forEach((milestone, offset) => {
      const index = start + offset;

      if (offset > 0) {
        const line = document.createElement("div");
        line.className = "roadmap-line";
        preview.appendChild(line);
      }

      const step = document.createElement("div");

      step.className =
        "roadmap-step" +
        (done.has(index)
          ? " completed"
          : index === activeIndex
            ? " active"
            : "");

      const marker = document.createElement("span");
      marker.textContent = done.has(index) ? "✓" : String(index + 1);

      const title = document.createElement("strong");
      title.textContent = milestone.title || "Milestone " + (index + 1);

      step.append(marker, title);
      preview.appendChild(step);
    });
  }

  function updateSalaryCard(insights) {
    const latest = Array.isArray(insights) ? insights[0] : null;
    const range = latest?.report?.salaryRange;

    if (!latest || !range) return;

    setText("salaryRole", latest.input?.jobRole || "Your target role");

    setText("salaryRange", "₹" + range.minimum + "–" + range.maximum + " LPA");
  }

  function renderRecentActivity({
    applications,
    savedJobs,
    letters,
    interviews,
    resumeAnalysis,
  }) {
    const list = document.getElementById("recentActivityList");

    if (!list) return;

    const items = [];

    applications.forEach((application) => {
      items.push({
        icon: "▤",
        at: application.createdAt || application.appliedAt,
        title: "Applied for " + (application.job?.title || "a job"),
        detail:
          (application.job?.company?.name || "Company") +
          " · " +
          formatLabel(application.status || "SUBMITTED"),
      });
    });

    savedJobs.forEach((job) => {
      items.push({
        icon: "♡",
        at: job.savedAt,
        title: "Job saved",
        detail:
          (job.title || "Job") + " at " + (job.company?.name || "Company"),
      });
    });

    if (resumeAnalysis) {
      items.push({
        icon: "✦",
        at: resumeAnalysis.createdAt,
        title: "Resume analyzed",
        detail:
          "Scored " +
          resumeAnalysis.matchScore +
          "/100 for " +
          resumeAnalysis.targetRole,
      });
    }

    interviews.forEach((interview) => {
      items.push({
        icon: "◉",
        at: interview.completedAt || interview.createdAt,
        title:
          interview.status === "COMPLETED"
            ? "Mock interview completed"
            : "Mock interview started",
        detail:
          (interview.role || "Practice") +
          (interview.overallScore != null
            ? " · Score " + interview.overallScore + "/100"
            : ""),
      });
    });

    letters.forEach((letter) => {
      items.push({
        icon: "✉",
        at: letter.updatedAt || letter.createdAt,
        title: "Cover letter saved",
        detail:
          (letter.jobTitle || "Cover letter") +
          (letter.companyName ? " at " + letter.companyName : ""),
      });
    });

    const recent = items
      .filter((item) => item.at)
      .sort((a, b) => new Date(b.at) - new Date(a.at))
      .slice(0, 4);

    list.innerHTML = "";

    if (!recent.length) {
      const empty = document.createElement("p");

      empty.className = "muted-text dashboard-empty-state";
      empty.textContent =
        "No activity yet. Save or apply for a job to get started.";

      list.appendChild(empty);
      return;
    }

    recent.forEach((item) => {
      const row = document.createElement("div");
      row.className = "activity-row";

      const icon = document.createElement("span");
      icon.className = "activity-icon";
      icon.textContent = item.icon;

      const info = document.createElement("div");
      info.className = "activity-info";

      const title = document.createElement("strong");
      title.textContent = item.title;

      const detail = document.createElement("small");

      detail.textContent =
        item.detail + " · " + new Date(item.at).toLocaleDateString();

      info.append(title, detail);
      row.append(icon, info);

      list.appendChild(row);
    });
  }

  // Load dashboard information from the backend
  async function loadDashboard() {
    createRecommendationSection();

    try {
      const [profileResult, jobsResult, savedResult, applicationsResult] =
        await Promise.all([
          apiRequest("/profile/me"),
          apiRequest("/jobs?limit=50"),
          apiRequest("/jobs/saved/me"),
          apiRequest("/applications/me"),
        ]);

      const profile = profileResult.profile || {};

      const profileName =
        profile.fullName ||
        profile.name ||
        user.name ||
        user.fullName ||
        "User";

      const profileInitials =
        profileName
          .trim()
          .split(/\s+/)
          .filter(Boolean)
          .map((part) => part.charAt(0))
          .join("")
          .substring(0, 2)
          .toUpperCase() || "U";

      renderDashboardAvatar(
        "userAvatar",
        profile.profilePicture,
        profileInitials,
      );

      renderDashboardAvatar(
        "profileAvatar",
        profile.profilePicture,
        profileInitials,
      );

      const jobs = Array.isArray(jobsResult.jobs) ? jobsResult.jobs : [];

      const savedJobs = Array.isArray(savedResult.jobs) ? savedResult.jobs : [];

      const applications = Array.isArray(applicationsResult.applications)
        ? applicationsResult.applications
        : [];

      renderApplicationsPreview(applications);

      const [
        letters,
        resumeResult,
        interviewResult,
        roadmapResult,
        salaryResult,
      ] = await Promise.all([
        renderSavedCoverLetters(),
        optionalRequest("/resumes/analysis/latest"),
        optionalRequest("/mock-interviews/history"),
        optionalRequest("/career-roadmaps/history"),
        optionalRequest("/salary-insights/history"),
      ]);

      if (!document.getElementById("savedJobsCount")) return;

      const interviews = Array.isArray(interviewResult?.interviews)
        ? interviewResult.interviews
        : [];

      updateResumeScore(resumeResult);
      updateInterviewCard(interviews);
      updateRoadmapCard(roadmapResult?.roadmaps);
      updateSalaryCard(salaryResult?.salaryInsights);

      renderRecentActivity({
        applications,
        savedJobs,
        letters: letters || [],
        interviews,
        resumeAnalysis: resumeResult?.latest || null,
      });

      // The person may have left the page while the data was loading.
      if (!document.getElementById("savedJobsCount")) return;

      // Update real dashboard statistics
      document.getElementById("savedJobsCount").textContent = savedJobs.length;

      const applicationsCount = document.getElementById("applicationsCount");

      if (applicationsCount) {
        applicationsCount.textContent = applications.length;
      }

      updateProfileCompletion(profile);
      renderRecommendations(jobs, profile);

      // Update saved jobs statistic
      const statCards = document.querySelectorAll(".stats-grid .stat-card");

      if (statCards[0]) {
        const value = statCards[0].querySelector(".stat-value");
        const change = statCards[0].querySelector(".stat-change");

        if (value) value.textContent = savedJobs.length;
        if (change) change.textContent = "Saved opportunities";
      }

      // Update the saved jobs preview
      const savedSection = Array.from(
        document.querySelectorAll(".content-card"),
      ).find(
        (card) => card.querySelector("h2")?.textContent.trim() === "Saved jobs",
      );

      if (savedSection) {
        const oldRows = savedSection.querySelectorAll(
          ".activity-row, .dashboard-empty-state",
        );

        oldRows.forEach((row) => row.remove());

        const header = savedSection.querySelector(".section-header");

        if (savedJobs.length) {
          savedJobs.slice(0, 3).forEach((job) => {
            const row = document.createElement("div");
            row.className = "activity-row";

            const icon = document.createElement("span");
            icon.className = "activity-icon";

            fillCompanyLogo(
              icon,
              job,
              (job.title || "J").charAt(0).toUpperCase(),
            );

            const info = document.createElement("div");
            info.className = "activity-info";

            const title = document.createElement("strong");
            title.textContent = job.title || "Untitled job";

            const company = document.createElement("small");

            company.textContent =
              (job.company?.name || "Company") +
              " · " +
              (job.location || "Location not specified");

            info.append(title, company);
            row.append(icon, info);

            header.insertAdjacentElement("afterend", row);
          });
        } else {
          const empty = document.createElement("p");

          empty.className = "muted-text dashboard-empty-state";
          empty.textContent = "You haven't saved any jobs yet.";

          header.insertAdjacentElement("afterend", empty);
        }
      }
    } catch (error) {
      console.error("Dashboard loading failed:", error);

      const list = document.getElementById("recommendationList");

      if (list) {
        list.textContent =
          "Unable to load recommendations. Please refresh the page.";
      }
    }
  }

  // Logout
  const logoutButton = document.getElementById("logoutButton");

  if (logoutButton) {
    logoutButton.addEventListener("click", () => {
      localStorage.removeItem("ventrixToken");
      localStorage.removeItem("ventrixUser");
      localStorage.removeItem("profileFullName");

      sessionStorage.removeItem("ventrixToken");
      sessionStorage.removeItem("ventrixUser");

      localStorage.removeItem("isLoggedIn");
      localStorage.removeItem("userName");
      localStorage.removeItem("userEmail");
      localStorage.removeItem("userRole");

      navigate.replace("/login");
    });
  }

  // Sidebar active-link highlighting
  document.querySelectorAll(".sidebar-link").forEach((link) => {
    link.addEventListener("click", () => {
      document.querySelectorAll(".sidebar-link").forEach((item) => {
        item.classList.remove("active");
      });

      link.classList.add("active");
    });
  });

  async function initializeDashboard() {
    try {
      const response = await fetch(API + "/auth/me", {
        method: "GET",
        headers: {
          Accept: "application/json",
          Authorization: "Bearer " + token,
        },
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok || result.success !== true || !result.user) {
        clearAuthAndRedirect();
        return;
      }

      user = result.user;

      updateUserInformation();

      await loadDashboard();
    } catch (error) {
      console.error("Dashboard authentication failed:", error);
      clearAuthAndRedirect();
    }
  }

  // "Let companies find you" prompt. Shown until the job seeker turns it on
  // or chooses "Not now" (then hidden for 30 days).
  async function setupVisibilityPrompt() {
    const box = document.getElementById("visibilityPrompt");
    const onButton = document.getElementById("visibilityTurnOn");
    const laterButton = document.getElementById("visibilityLater");
    const status = document.getElementById("visibilityPromptStatus");
    if (!box || !onButton || !laterButton) return;

    const snoozed = Number(localStorage.getItem("visibilityPromptSnoozedUntil") || 0);
    if (snoozed > Date.now()) return;

    try {
      const r = await fetch(`${API}/profile/visibility`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || !d.success || d.visibleToCompanies) return;
    } catch {
      return;
    }
    box.hidden = false;

    listen(laterButton, "click", () => {
      localStorage.setItem("visibilityPromptSnoozedUntil", String(Date.now() + 30 * 864e5));
      box.hidden = true;
    });

    listen(onButton, "click", async () => {
      onButton.disabled = true;
      try {
        const r = await fetch(`${API}/profile/visibility`, {
          method: "PUT",
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
          body: JSON.stringify({ visibleToCompanies: true })
        });
        const d = await r.json().catch(() => ({}));
        if (!r.ok || !d.success) throw new Error(d.message || "Could not save.");
        if (status) status.textContent = d.message;
        onButton.hidden = true;
        laterButton.hidden = true;
        timers.setTimeout(() => { box.hidden = true; }, 3000);
      } catch (error) {
        if (status) status.textContent = error.message || "Could not save. Please try again.";
        onButton.disabled = false;
      }
    });
  }

  if (token) {
    initializeDashboard();
    setupVisibilityPrompt();
  }
}
