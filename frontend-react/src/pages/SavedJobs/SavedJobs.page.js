// Page behaviour ported from frontend/saved-jobs.html.
// It runs once after the page mounts. listen() and timers are cleaned up on unmount.
import { API_ORIGIN } from "../../config.js";
import { fillCompanyLogo } from "../../companyLogo.js";

export default function setupPage({ navigate, listen, unlisten, timers }) {

    const API_BASE = API_ORIGIN + "/api/v1";
    const jobsGrid = document.getElementById("jobsGrid");
    const searchInput = document.getElementById("searchSavedJobs");
    const sortSelect = document.getElementById("sortSavedJobs");
    const savedCount = document.getElementById("savedCount");
    const emptyState = document.getElementById("emptyState");
    const emptyTitle = document.getElementById("emptyTitle");
    const emptyMessage = document.getElementById("emptyMessage");
    let savedJobs = [];

    function getToken() {
      return (localStorage.getItem("ventrixToken") || sessionStorage.getItem("ventrixToken"));
    }

    function escapeHTML(value) {
      return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
      })[character]);
    }

    function formatLabel(value) {
      if (!value) return "Not specified";
      return String(value).toLowerCase().replace(/_/g, " ")
        .replace(/\b\w/g, letter => letter.toUpperCase());
    }

    function formatSalary(job) {
      const min = job.salaryMin;
      const max = job.salaryMax;
      const currency = job.salaryCurrency === "INR" ? "₹" : (job.salaryCurrency || "");
      if (min == null && max == null) return "Salary not disclosed";
      if (min != null && max != null) {
        return `${currency}${Number(min).toLocaleString("en-IN")} – ${currency}${Number(max).toLocaleString("en-IN")}`;
      }
      return `${currency}${Number(min ?? max).toLocaleString("en-IN")}`;
    }

    function getJob(item) {
      return item?.job || item?.Job || item;
    }

    function getSavedDate(item) {
      return item?.savedAt || item?.createdAt || item?.updatedAt || item?.savedOn;
    }

    function formatDate(value) {
      if (!value) return "Saved job";
      const date = new Date(value);
      return Number.isNaN(date.getTime()) ? "Saved job" :
        `Saved ${date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}`;
    }

    function renderJobs() {
      const term = searchInput.value.trim().toLowerCase();
      const filtered = savedJobs.filter(item => {
        const job = getJob(item);
        return String(job?.title || "").toLowerCase().includes(term) ||
          String(job?.company?.name || "").toLowerCase().includes(term);
      });

      filtered.sort((a, b) => {
        const jobA = getJob(a);
        const jobB = getJob(b);
        if (sortSelect.value === "title") {
          return String(jobA?.title || "").localeCompare(String(jobB?.title || ""));
        }
        if (sortSelect.value === "salary") {
          return Number(jobB?.salaryMax ?? jobB?.salaryMin ?? 0) -
            Number(jobA?.salaryMax ?? jobA?.salaryMin ?? 0);
        }
        return new Date(getSavedDate(b) || 0) - new Date(getSavedDate(a) || 0);
      });

      jobsGrid.replaceChildren();
      filtered.forEach(item => {
        const job = getJob(item);
        if (!job?.id) return;

        const title = escapeHTML(job.title || "Untitled position");
        const company = escapeHTML(job.company?.name || "Company");
        const location = escapeHTML(job.location || "Location not specified");
        const jobType = escapeHTML(formatLabel(job.jobType));
        const workMode = escapeHTML(formatLabel(job.workMode));
        const salary = escapeHTML(formatSalary(job));
        const initial = escapeHTML((job.company?.name || "C").trim().charAt(0).toUpperCase());
        const savedDate = escapeHTML(formatDate(getSavedDate(item)));

        const card = document.createElement("article");
        card.className = "job-card";
        card.innerHTML = `
          <div class="job-header">
            <div class="company-logo logo-purple">${initial}</div>
            <div class="job-heading">
              <h3>${title}</h3>
              <p class="company-name">${company}</p>
            </div>
            <button class="remove-btn" type="button" data-job-id="${escapeHTML(job.id)}"
              aria-label="Remove ${title} from saved jobs" title="Remove saved job">×</button>
          </div>
          <div class="job-details">
            <span>⌖ ${location}</span>
            <span>◷ ${jobType}</span>
            <span>${workMode}</span>
          </div>
          <div class="job-footer">
            <div>
              <span class="salary">${salary}</span>
              <span class="saved-date">${savedDate}</span>
            </div>
            <a href="/job-details?id=${encodeURIComponent(job.id)}" class="view-job-btn">View job</a>
          </div>`;
        fillCompanyLogo(card.querySelector(".company-logo"), job, (job.company?.name || "C").trim().charAt(0).toUpperCase());
        jobsGrid.appendChild(card);
      });

      const count = jobsGrid.children.length;
      savedCount.textContent = `${count} saved ${count === 1 ? "opportunity" : "opportunities"}`;
      const noSaved = savedJobs.length === 0;
      const noMatch = savedJobs.length > 0 && count === 0;
      emptyState.classList.toggle("show", noSaved || noMatch);

      if (noSaved) {
        emptyTitle.textContent = "No saved jobs available";
        emptyMessage.textContent = "You have not saved any jobs yet. Explore opportunities and save the ones that interest you.";
      } else if (noMatch) {
        emptyTitle.textContent = "No matching jobs found";
        emptyMessage.textContent = "Try searching for a different job title or company.";
      }
    }

    async function loadSavedJobs() {
      jobsGrid.innerHTML = '<p style="grid-column:1/-1;text-align:center;padding:30px;color:#667085;">Loading saved jobs...</p>';
      try {
        const token = getToken();
        const response = await fetch(`${API_BASE}/jobs/saved/me`, {
          headers: {
            "Content-Type": "application/json",
            ...(token ? { "Authorization": `Bearer ${token}` } : {})
          }
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok || data.success === false) {
          throw new Error(data.message || `Request failed (${response.status})`);
        }
        savedJobs = Array.isArray(data.jobs) ? data.jobs : [];
      } catch (error) {
        console.error("Unable to load saved jobs:", error);
        savedJobs = [];
      }
      renderJobs();
    }

    jobsGrid.addEventListener("click", async event => {
      const button = event.target.closest(".remove-btn");
      if (!button) return;
      const jobId = button.dataset.jobId;
      if (!jobId) return;

      button.disabled = true;
      try {
        const token = getToken();
        const response = await fetch(`${API_BASE}/jobs/${encodeURIComponent(jobId)}/save`, {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { "Authorization": `Bearer ${token}` } : {})
          }
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok || data.success === false) {
          throw new Error(data.message || "Could not remove this saved job.");
        }
        savedJobs = savedJobs.filter(item => String(getJob(item)?.id) !== String(jobId));
        renderJobs();
      } catch (error) {
        console.error("Remove saved job error:", error);
        button.disabled = false;
        alert(error.message || "Unable to remove this saved job. Please try again.");
      }
    });

    searchInput.addEventListener("input", renderJobs);
    sortSelect.addEventListener("change", renderJobs);
    loadSavedJobs();
  
}
