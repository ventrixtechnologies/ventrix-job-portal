import { trackEvent } from "../../metaPixel.js";
import { fillCompanyLogo } from "../../companyLogo.js";
// Page behaviour ported from frontend/jobs.html.
// It runs once after the page mounts. listen() and timers are cleaned up on unmount.
import { API_ORIGIN } from "../../config.js";
import { getUserRole } from "../../auth.js";
import { attachSuggest } from "../../suggest/attachSuggest.js";
import { calculateJobMatch } from "../../jobMatch.js";
import {
  LOCATION_SUGGESTIONS,
  JOB_TITLE_SUGGESTIONS,
  SKILL_SUGGESTIONS
} from "../../suggest/suggestions.js";

export default function setupPage({ navigate, listen, unlisten, timers }) {


    const API_BASE = API_ORIGIN + "/api/v1";
    const token = (localStorage.getItem("ventrixToken") || sessionStorage.getItem("ventrixToken"));

    const jobList = document.getElementById("jobList");
    const noResults = document.getElementById("noResults");
    const loadError = document.getElementById("loadError");
    const loadErrorMessage = document.getElementById("loadErrorMessage");
    const resultsCount = document.getElementById("resultsCount");
    const keywordInput = document.getElementById("keywordInput");
    const locationInput = document.getElementById("locationInput");
    const searchForm = document.getElementById("searchForm");
    const sortSelect = document.getElementById("sortSelect");
    const clearFilters = document.getElementById("clearFilters");
    const retryButton = document.getElementById("retryButton");
    const mobileFilterButton = document.getElementById("mobileFilterButton");
    const filtersCard = document.getElementById("filtersCard");

    // Suggestions while typing a job title, skill or place.
    const searchNow = () => searchForm.requestSubmit();
    attachSuggest(keywordInput, [...new Set([...JOB_TITLE_SUGGESTIONS, ...SKILL_SUGGESTIONS])], { onPick: searchNow });
    attachSuggest(locationInput, LOCATION_SUGGESTIONS, { onPick: searchNow });

    let allJobs = [];
    let savedJobIds = new Set();

    // Job seekers see an AI match score on each job and can sort by it.
    const isSeeker = Boolean(token) && getUserRole() === "JOB_SEEKER";
    let profile = null;
    let profileRequest = null;
    const matchScores = new Map();
    const defaultSort = isSeeker ? "match" : "recommended";

    if (!isSeeker) sortSelect.querySelector('option[value="match"]')?.remove();
    sortSelect.value = defaultSort;

    function loadProfile() {
      if (!isSeeker) return Promise.resolve();
      profileRequest ||= apiRequest("/profile/me")
        .then(data => { profile = data.profile || {}; })
        .catch(() => { profile = null; });
      return profileRequest;
    }

    function matchOf(job) {
      if (!profile) return null;
      const id = String(job.id);
      if (!matchScores.has(id)) matchScores.set(id, calculateJobMatch(job, profile).score);
      return matchScores.get(id);
    }

    function escapeHTML(value) {
      return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
      })[character]);
    }

    function formatJobType(type) {
      const types = {
        FULL_TIME: "Full-time",
        PART_TIME: "Part-time",
        INTERNSHIP: "Internship",
        CONTRACT: "Contract"
      };
      return types[type] || type || "Not specified";
    }

    function formatWorkMode(mode) {
      if (!mode) return "";
      const modes = { REMOTE: "Remote", HYBRID: "Hybrid", ONSITE: "Onsite", ON_SITE: "Onsite" };
      return modes[mode] || mode;
    }

    function formatSalary(job) {
      const min = job.salaryMin;
      const max = job.salaryMax;
      if (min == null && max == null) return "Salary not disclosed";
      const currency = job.salaryCurrency || "INR";
      const symbol = currency === "INR" ? "₹" : currency + " ";
      const format = value => Number(value).toLocaleString("en-IN");
      if (min != null && max != null) return `${symbol}${format(min)} – ${symbol}${format(max)}`;
      return min != null ? `From ${symbol}${format(min)}` : `Up to ${symbol}${format(max)}`;
    }

    function formatDate(value) {
      if (!value) return "Date not available";
      const date = new Date(value);
      if (Number.isNaN(date.getTime())) return "Date not available";
      return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
    }

    async function apiRequest(path, options = {}) {
      const response = await fetch(API_BASE + path, {
        ...options,
        headers: {
          ...(options.headers || {}),
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          "Content-Type": "application/json"
        }
      });

      const text = await response.text();
      let data = {};
      try { data = text ? JSON.parse(text) : {}; }
      catch { throw new Error("The server returned an invalid response."); }

      if (!response.ok) throw new Error(data.message || `Request failed (${response.status}).`);
      return data;
    }

    // Only job seekers can save jobs; company accounts get "permission denied".
    const canSaveJobs = Boolean(token) && getUserRole() !== "COMPANY";

    async function loadSavedJobs() {
      if (!canSaveJobs) {
        savedJobIds = new Set();
        return;
      }
      try {
        const data = await apiRequest("/jobs/saved/me");
        savedJobIds = new Set((Array.isArray(data.jobs) ? data.jobs : []).map(job => String(job.id)));
      } catch (error) {
        console.warn("Saved jobs could not be loaded:", error.message);
      }
    }

    function keywordWords(value) {
      return value.toLowerCase().split(/[^\p{L}\p{N}+#.]+/u).map(word => word.replace(/^\.+|\.+$/g, "")).filter(Boolean);
    }

    function getFilteredJobs() {
      const keyword = keywordInput.value.trim().toLowerCase();
      const location = locationInput.value.trim().toLowerCase();
      const selectedTypes = [...document.querySelectorAll('input[data-filter="type"]:checked')].map(input => input.value.toLowerCase());
      const selectedWork = [...document.querySelectorAll('input[data-filter="work"]:checked')].map(input => input.value.toLowerCase());

      let filtered = allJobs.filter(job => {
        const company = job.company?.name || "";
        const jobLocation = job.location || "";
        const type = formatJobType(job.jobType).toLowerCase();
        const workMode = formatWorkMode(job.workMode).toLowerCase();
        const searchable = [job.title, company, job.description, job.requirements, jobLocation, type, workMode].filter(Boolean).join(" ").toLowerCase();

        // Every word must appear somewhere, in any order ("react developer"
        // matches "Senior React Frontend Developer").
        return keywordWords(keyword).every(word => searchable.includes(word))
          && (!location || jobLocation.toLowerCase().includes(location))
          && (!selectedTypes.length || selectedTypes.includes(type))
          && (!selectedWork.length || selectedWork.some(value => workMode.includes(value)));
      });

      if (sortSelect.value === "match" && profile) {
        filtered.sort((a, b) => (matchOf(b) - matchOf(a)) || (new Date(b.createdAt || 0) - new Date(a.createdAt || 0)));
      } else if (sortSelect.value === "recent") {
        filtered.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
      } else if (sortSelect.value === "salary") {
        filtered.sort((a, b) => Number(b.salaryMax ?? b.salaryMin ?? 0) - Number(a.salaryMax ?? a.salaryMin ?? 0));
      }
      return filtered;
    }

    function renderJobs(jobs) {
      jobList.replaceChildren();
      noResults.hidden = jobs.length !== 0;
      if (!jobs.length) {
        const filtering = keywordInput.value.trim() || locationInput.value.trim() ||
          document.querySelector("input[data-filter]:checked");
        noResults.querySelector("h3").textContent = filtering ? "No jobs match your search" : "No jobs available";
        noResults.querySelector("p").textContent = filtering
          ? "Try different keywords, check the spelling, or clear the filters to see all jobs."
          : "There are currently no jobs available. Please check again later.";
      }
      loadError.hidden = true;
      resultsCount.textContent = `Showing ${jobs.length} ${jobs.length === 1 ? "opportunity" : "opportunities"}`;

      if (!jobs.length) return;

      const fragment = document.createDocumentFragment();

      jobs.forEach(job => {
        const card = document.createElement("article");
        card.className = "job-card";

        const company = job.company?.name || "Company not specified";
        const location = job.location || "Location not specified";
        const type = formatJobType(job.jobType);
        const workMode = formatWorkMode(job.workMode);
        const id = String(job.id);
        const isSaved = savedJobIds.has(id);
        const score = matchOf(job);

        card.innerHTML = `
          <div class="job-card-top">
            <div class="company-logo">${escapeHTML(company.charAt(0).toUpperCase())}</div>
            <div class="job-main-info">
              <h3>${escapeHTML(job.title || "Untitled position")}</h3>
              <p>${escapeHTML(company)}</p>
            </div>
            ${token && !canSaveJobs ? "" : `<button type="button" class="bookmark-button ${isSaved ? "saved" : ""}"
              data-action="save" data-id="${escapeHTML(id)}"
              aria-label="${isSaved ? "Remove saved job" : "Save job"}">${isSaved ? "♥" : "♡"}</button>`}
          </div>
          <div class="job-details">
            <span>⌖ ${escapeHTML(location)}</span>
            <span>◷ ${escapeHTML(type)}</span>
            <span>Posted ${escapeHTML(formatDate(job.createdAt))}</span>
            ${score == null ? "" : `<span class="match-badge match-${score >= 70 ? "high" : score >= 40 ? "mid" : "low"}">✦ ${score}% match</span>`}
          </div>
          <div class="job-card-bottom">
            <div><span class="salary">${escapeHTML(formatSalary(job))}</span>
              ${workMode ? `<span class="work-mode">${escapeHTML(workMode)}</span>` : ""}
            </div>
            <button type="button" class="view-job-button" data-action="view" data-id="${escapeHTML(id)}">View job</button>
          </div>`;
        fillCompanyLogo(card.querySelector(".company-logo"), job, company.charAt(0).toUpperCase());
        fragment.appendChild(card);
      });

      jobList.appendChild(fragment);
    }

    function applyFilters() {
      renderJobs(getFilteredJobs());
    }

    async function loadJobs() {
      noResults.hidden = true;
      loadError.hidden = true;
      jobList.innerHTML = '<div class="state-box">Loading available jobs...</div>';
      resultsCount.textContent = "Loading opportunities...";

      try {
        await Promise.all([loadSavedJobs(), loadProfile()]);
        // Search on the server too, so jobs beyond the latest 50 are found.
        const params = new URLSearchParams({ limit: "50" });
        const keyword = keywordInput.value.trim();
        const location = locationInput.value.trim();
        if (keyword) params.set("q", keyword);
        if (location) params.set("location", location);
        const data = await apiRequest(`/jobs?${params}`);
        allJobs = Array.isArray(data.jobs) ? data.jobs : [];
        applyFilters();
      } catch (error) {
        console.error("Jobs loading error:", error);
        jobList.replaceChildren();
        resultsCount.textContent = "0 jobs available";
        loadError.hidden = true;
        noResults.hidden = false;
      }
    }

    jobList.addEventListener("click", async event => {
      const button = event.target.closest("button[data-action]");
      if (!button) return;

      const id = button.dataset.id;
      if (button.dataset.action === "view") {
        navigate(`/job-details?id=${encodeURIComponent(id)}`);
        return;
      }

      if (button.dataset.action === "save") {
        if (!token) {
          alert("Please log in to save jobs.");
          navigate("/login");
          return;
        }

        button.disabled = true;
        const wasSaved = savedJobIds.has(id);
        try {
          await apiRequest(`/jobs/${encodeURIComponent(id)}/save`, {
            method: wasSaved ? "DELETE" : "POST"
          });
          if (wasSaved) savedJobIds.delete(id);
          else savedJobIds.add(id);
          applyFilters();
        } catch (error) {
          alert(error.message || "Could not update saved job.");
          button.disabled = false;
        }
      }
    });

    let lastSearch = "";
    function currentSearch() {
      return `${keywordInput.value.trim().toLowerCase()}|${locationInput.value.trim().toLowerCase()}`;
    }

    searchForm.addEventListener("submit", event => {
      event.preventDefault();
      const search = currentSearch();
      if (search !== lastSearch) {
        lastSearch = search;
        if (keywordInput.value.trim()) trackEvent("Search", { search_string: keywordInput.value.trim().slice(0, 100) });
        loadJobs();
      } else {
        applyFilters();
      }
    });

    document.querySelectorAll("input[data-filter]").forEach(input => {
      input.addEventListener("change", applyFilters);
    });

    sortSelect.addEventListener("change", applyFilters);

    clearFilters.addEventListener("click", () => {
      keywordInput.value = "";
      locationInput.value = "";
      document.querySelectorAll("input[data-filter]").forEach(input => { input.checked = false; });
      sortSelect.value = defaultSort;
      if (lastSearch !== "|") { lastSearch = "|"; loadJobs(); } else applyFilters();
    });

    mobileFilterButton.addEventListener("click", () => {
      const visible = filtersCard.classList.toggle("show");
      mobileFilterButton.textContent = visible ? "Hide filters" : "Show filters";
    });

    retryButton.addEventListener("click", loadJobs);

    const startParams = new URLSearchParams(window.location.search);
    if (startParams.get("q")) keywordInput.value = startParams.get("q");
    if (startParams.get("location")) locationInput.value = startParams.get("location");
    if (startParams.get("sort") && sortSelect.querySelector(`option[value="${CSS.escape(startParams.get("sort"))}"]`)) {
      sortSelect.value = startParams.get("sort");
    }
    lastSearch = currentSearch();
    loadJobs();
  
}
