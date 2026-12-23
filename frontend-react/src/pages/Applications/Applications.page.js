// Page behaviour ported from frontend/applications.html.
// It runs once after the page mounts. listen() and timers are cleaned up on unmount.
import { API_ORIGIN } from "../../config.js";
import { fillCompanyLogo } from "../../companyLogo.js";

export default function setupPage({ navigate, listen, unlisten, timers }) {

    const API_BASE = API_ORIGIN + "/api/v1";

    const applicationsBody = document.getElementById("applicationsBody");
    const emptyState = document.getElementById("emptyState");
    const totalApplications = document.getElementById("totalApplications");
    const reviewApplications = document.getElementById("reviewApplications");
    const shortlistedApplications = document.getElementById("shortlistedApplications");
    const interviewApplications = document.getElementById("interviewApplications");

    function getToken() {
      return (localStorage.getItem("ventrixToken") || sessionStorage.getItem("ventrixToken"));
    }

    function formatDate(value) {
      if (!value) return "—";
      const date = new Date(value);
      if (Number.isNaN(date.getTime())) return "—";
      return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
      });
    }

    function normalizeStatus(status) {
      const value = String(status || "APPLIED").toUpperCase();
      const labels = {
        APPLIED: "Submitted",
        SUBMITTED: "Submitted",
        UNDER_REVIEW: "Under review",
        SHORTLISTED: "Shortlisted",
        INTERVIEW: "Interview",
        OFFERED: "Offer received",
        REJECTED: "Not selected",
        WITHDRAWN: "Withdrawn"
      };
      return { value, label: labels[value] || value.replaceAll("_", " ") };
    }

    function statusClass(status) {
      if (status === "SHORTLISTED" || status === "INTERVIEW" || status === "OFFERED") {
        return "status-shortlisted";
      }
      if (status === "UNDER_REVIEW") return "status-review";
      if (status === "REJECTED" || status === "WITHDRAWN") return "status-rejected";
      return "status-submitted";
    }

    function nextStep(status) {
      const steps = {
        APPLIED: "Await employer response",
        SUBMITTED: "Await employer response",
        UNDER_REVIEW: "Application under review",
        SHORTLISTED: "Check for interview updates",
        INTERVIEW: "Prepare for interview",
        OFFERED: "Review your offer",
        REJECTED: "Explore other opportunities",
        WITHDRAWN: "Application withdrawn"
      };
      return steps[status] || "Check application updates";
    }

    function addCell(row, content) {
      const cell = document.createElement("td");
      cell.textContent = content;
      row.appendChild(cell);
      return cell;
    }

    function renderApplication(application) {
      const row = document.createElement("tr");
      const job = application.job || {};
      const company = job.company || application.company || {};
      const title = job.title || application.jobTitle || "Job title unavailable";
      const companyName = company.name || application.companyName || "Company unavailable";
      const location = job.location || application.location || "";
      const status = normalizeStatus(application.status);
      row.dataset.status = status.value;

      const positionCell = document.createElement("td");
      const jobCell = document.createElement("div");
      jobCell.className = "job-cell";

      const logo = document.createElement("div");
      logo.className = "company-logo purple-logo";
      fillCompanyLogo(logo, job, companyName.charAt(0).toUpperCase() || "V");

      const info = document.createElement("div");
      const titleElement = document.createElement("strong");
      titleElement.textContent = title;
      const companyElement = document.createElement("small");
      companyElement.textContent = location ? `${companyName} · ${location}` : companyName;

      info.append(titleElement, companyElement);
      jobCell.append(logo, info);
      positionCell.appendChild(jobCell);
      row.appendChild(positionCell);

      const statusCell = document.createElement("td");
      const statusBadge = document.createElement("span");
      statusBadge.className = `status ${statusClass(status.value)}`;
      statusBadge.textContent = status.label;
      statusCell.appendChild(statusBadge);
      row.appendChild(statusCell);

      addCell(row, formatDate(application.appliedAt || application.createdAt));
      addCell(row, nextStep(status.value));

      const actionCell = document.createElement("td");
      const detailsButton = document.createElement("button");
      detailsButton.type = "button";
      detailsButton.className = "table-action";
      detailsButton.textContent = "Details";
      detailsButton.addEventListener("click", () => {
        const details = [
          `Position: ${title}`,
          `Company: ${companyName}`,
          `Status: ${status.label}`,
          `Applied on: ${formatDate(application.appliedAt || application.createdAt)}`,
          `Location: ${location || "Not specified"}`,
          `Cover letter: ${application.coverLetter || "Not added"}`
        ];
        alert(details.join(""));
      });
      actionCell.appendChild(detailsButton);

      // One application per job: withdraw it first to apply again.
      const jobId = application.jobId || job.id;
      if (status.value === "WITHDRAWN" && jobId) {
        const applyAgain = document.createElement("a");
        applyAgain.className = "table-action";
        applyAgain.href = `/job-details?id=${encodeURIComponent(jobId)}`;
        applyAgain.textContent = "Apply again";
        applyAgain.style.marginLeft = "8px";
        applyAgain.style.textDecoration = "none";
        actionCell.appendChild(applyAgain);
      } else if (!["WITHDRAWN", "REJECTED", "OFFERED"].includes(status.value)) {
        const withdrawButton = document.createElement("button");
        withdrawButton.type = "button";
        withdrawButton.className = "table-action";
        withdrawButton.textContent = "Withdraw";
        withdrawButton.style.marginLeft = "8px";
        withdrawButton.style.color = "#dc2626";
        let confirmTimer = null;
        withdrawButton.addEventListener("click", async () => {
          if (withdrawButton.dataset.confirm !== "yes") {
            withdrawButton.dataset.confirm = "yes";
            withdrawButton.textContent = "Confirm withdraw";
            confirmTimer = timers.setTimeout(() => {
              withdrawButton.dataset.confirm = "";
              withdrawButton.textContent = "Withdraw";
            }, 4000);
            return;
          }
          timers.clearTimeout(confirmTimer);
          withdrawButton.disabled = true;
          withdrawButton.textContent = "Withdrawing…";
          try {
            const response = await fetch(
              `${API_BASE}/applications/${encodeURIComponent(application.id)}/withdraw`,
              {
                method: "PATCH",
                headers: {
                  Accept: "application/json",
                  Authorization: `Bearer ${getToken()}`
                }
              }
            );
            const data = await response.json().catch(() => ({}));
            if (!response.ok || data.success === false) {
              throw new Error(data.message || "Could not withdraw the application.");
            }
            loadApplications();
          } catch (error) {
            withdrawButton.disabled = false;
            withdrawButton.dataset.confirm = "";
            withdrawButton.textContent = "Withdraw";
            alert(error.message);
          }
        });
        actionCell.appendChild(withdrawButton);
      }

      row.appendChild(actionCell);

      applicationsBody.appendChild(row);
    }

    function updateStats(applications) {
      const statuses = applications.map(item => normalizeStatus(item.status).value);
      totalApplications.textContent = applications.length;
      reviewApplications.textContent = statuses.filter(status => status === "UNDER_REVIEW").length;
      shortlistedApplications.textContent = statuses.filter(status => status === "SHORTLISTED").length;
      interviewApplications.textContent = statuses.filter(status => status === "INTERVIEW").length;
    }

    async function loadApplications() {
      applicationsBody.replaceChildren();
      emptyState.classList.remove("show");

      const token = getToken();
      if (!token) {
        emptyState.querySelector("h3").textContent = "Please log in to view applications";
        emptyState.querySelector("p").textContent = "Sign in to see the applications linked to your account.";
        emptyState.classList.add("show");
        updateStats([]);
        return;
      }

      try {
        const response = await fetch(`${API_BASE}/applications/me`, {
          method: "GET",
          headers: {
            "Accept": "application/json",
            "Authorization": `Bearer ${token}`
          }
        });

        const data = await response.json().catch(() => ({}));
        if (!response.ok || data.success === false) {
          throw new Error(data.message || `Request failed (${response.status})`);
        }

        const applications = Array.isArray(data.applications)
          ? data.applications
          : Array.isArray(data.data?.applications)
            ? data.data.applications
            : Array.isArray(data.data)
              ? data.data
              : [];

        applications.forEach(renderApplication);
        updateStats(applications);

        if (applications.length === 0) {
          emptyState.querySelector("h3").textContent = "No applications available";
          emptyState.querySelector("p").textContent = "When you apply for a job, your applications will appear here.";
          emptyState.classList.add("show");
        }
      } catch (error) {
        console.error("Applications loading error:", error);
        applicationsBody.replaceChildren();
        updateStats([]);
        emptyState.querySelector("h3").textContent = "Unable to load applications";
        emptyState.querySelector("p").textContent = error.message || "Please try again later.";
        emptyState.classList.add("show");
      }
    }

    loadApplications();
  
}
