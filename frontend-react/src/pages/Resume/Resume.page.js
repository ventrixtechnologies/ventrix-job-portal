// Page behaviour ported from frontend/resume.html.
// It runs once after the page mounts. listen() and timers are cleaned up on unmount.
import { API_ORIGIN } from "../../config.js";

export default function setupPage({ navigate, listen, unlisten, timers }) {


/* =========================================
   VENTRIXCARROS RESUME WORKSPACE
========================================= */

const API_BASE = API_ORIGIN + "/api/v1";

let currentResumeId = null;
let currentResumeContent = null;

const $ = id => document.getElementById(id);

$("currentYear").textContent = new Date().getFullYear();

/* =========================================
   AUTHENTICATION
========================================= */

function getToken() {
  return (localStorage.getItem("ventrixToken") || sessionStorage.getItem("ventrixToken"));
}

function requireLogin() {
  if (!getToken()) {
    showStatus("Please log in first to use your resume workspace.", "error");
    return false;
  }
  return true;
}

/* =========================================
   COMMON HELPERS
========================================= */

function showStatus(message, type = "info") {
  const box = $("status");
  box.textContent = message;
  box.className = "status show " + type;
  box.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function safeUrl(value) {
  const text = String(value || "").trim();

  if (!text) return "";

  try {
    const url = new URL(text);
    return ["http:", "https:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}

async function apiRequest(path, options = {}) {
  const token = getToken();

  if (!token) {
    throw new Error("Please log in first. Your login token was not found.");
  }

  const response = await fetch(API_BASE + path, {
    ...options,
    headers: {
      ...(options.headers || {}),
      "Authorization": "Bearer " + token,
      ...(options.body instanceof FormData
        ? {}
        : { "Content-Type": "application/json" })
    }
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok || data.success === false) {
    if (response.status === 401 || response.status === 403) {
      throw new Error("Your login session is not valid. Please log in again.");
    }

    throw new Error(data.message || "The request could not be completed.");
  }

  return data;
}

/* =========================================
   WORKFLOW NAVIGATION
========================================= */

function showWorkflow(name) {
  $("workflowChooser").style.display = "none";
  $("analyzerView").classList.remove("active");
  $("builderView").classList.remove("active");

  if (name === "analyzer") {
    $("analyzerView").classList.add("active");
  }

  if (name === "builder") {
    $("builderView").classList.add("active");
  }

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function showWorkflowChooser() {
  $("analyzerView").classList.remove("active");
  $("builderView").classList.remove("active");
  $("workflowChooser").style.display = "grid";

  window.scrollTo({ top: 0, behavior: "smooth" });
}

$("openAnalyzerButton").addEventListener("click", () => {
  if (requireLogin()) showWorkflow("analyzer");
});

$("openBuilderButton").addEventListener("click", () => {
  if (requireLogin()) showWorkflow("builder");
});

$("backFromAnalyzer").addEventListener("click", showWorkflowChooser);
$("backFromBuilder").addEventListener("click", showWorkflowChooser);

/* =========================================
   AI RESUME ANALYZER
========================================= */

$("analyzerFile").addEventListener("change", () => {
  const file = $("analyzerFile").files[0];

  $("selectedResumeFile").textContent = file
    ? file.name + " · " + (file.size / (1024 * 1024)).toFixed(2) + " MB"
    : "No file selected";
});

$("analyzeResumeButton").addEventListener("click", analyzeResume);

async function analyzeResume() {
  if (!requireLogin()) return;

  const targetRole = $("analyzerTargetRole").value.trim();
  const jobDescription = $("analyzerJobDescription").value.trim();
  const useProfile = $("analyzerUseProfile").checked;
  const resumeText = useProfile ? "" : $("resumeTextInput").value.trim();
  const file = useProfile ? null : $("analyzerFile").files[0];

  if (!targetRole) {
    showStatus("Please enter the job role you are applying for.", "error");
    $("analyzerTargetRole").focus();
    return;
  }

  if (!useProfile && !file && !resumeText) {
    showStatus("Please upload your resume or paste your resume text.", "error");
    return;
  }

  if (file && file.size > 5 * 1024 * 1024) {
    showStatus("Your resume file must be smaller than 5 MB.", "error");
    return;
  }

  if (file && !/\.(pdf|docx)$/i.test(file.name)) {
    showStatus("Please upload a PDF or DOCX file.", "error");
    return;
  }

  if (file && resumeText) {
    showStatus("Please use either a file upload or pasted resume text, not both.", "error");
    return;
  }

  const button = $("analyzeResumeButton");
  const report = $("analysisReport");

  button.disabled = true;
  button.textContent = "Analyzing your resume...";
  report.classList.remove("show");
  report.innerHTML = "";

  try {
    showStatus("Ventrix AI is analyzing your resume. Please wait.", "info");

    const formData = new FormData();

    formData.append("targetRole", targetRole);

    if (jobDescription) {
      formData.append("jobDescription", jobDescription);
    }

    if (useProfile) {
      formData.append("useProfileResume", "true");
    } else if (file) {
      formData.append("resumeFile", file);
    } else {
      formData.append("resumeText", resumeText);
    }

    const result = await apiRequest("/resumes/analyze", {
      method: "POST",
      body: formData
    });

    if (!result.analysis) {
      throw new Error("The AI did not return an analysis.");
    }

    renderAnalysis(result.analysis);

    showStatus("Your resume analysis is complete.", "success");

  } catch (error) {
    showStatus(error.message, "error");
  } finally {
    button.disabled = false;
    button.textContent = "Analyze my resume";
  }
}

/* =========================================
   DISPLAY ANALYSIS REPORT
========================================= */

function renderAnalysis(analysis) {
  const report = $("analysisReport");

  const score = Math.max(
    0,
    Math.min(100, Number(analysis.matchScore) || 0)
  );

  function renderItems(items) {
    if (!Array.isArray(items) || !items.length) {
      return '<p class="helper">No specific items identified.</p>';
    }

    return `
      <div class="report-list">
        ${items.map(item => {
          if (typeof item === "string") {
            return `
              <div class="report-item">
                ${escapeHTML(item)}
              </div>
            `;
          }

          return `
            <div class="report-item">
              <strong>${escapeHTML(item.title || item.priority || "Recommendation")}</strong>
              <p>${escapeHTML(item.detail || "")}</p>
            </div>
          `;
        }).join("")}
      </div>
    `;
  }

  function renderTags(items, missing = false) {
    if (!Array.isArray(items) || !items.length) {
      return '<span class="helper">None identified.</span>';
    }

    return `
      <div class="tag-list">
        ${items.map(item => `
          <span class="report-tag ${missing ? "missing" : ""}">
            ${escapeHTML(item)}
          </span>
        `).join("")}
      </div>
    `;
  }

  report.innerHTML = `
    <div class="score-row">
      <div class="score-circle">${score}%</div>
      <div class="score-copy">
        <strong>${escapeHTML(analysis.scoreLabel || "Resume match score")}</strong>
        <span>Estimated match with your target role</span>
      </div>
    </div>

    <div class="report-section">
      <h4>Overall assessment</h4>
      <div class="report-item">
        ${escapeHTML(analysis.summary || "Analysis completed.")}
      </div>
    </div>

    <div class="report-section">
      <h4>Strengths</h4>
      ${renderItems(analysis.strengths)}
    </div>

    <div class="report-section">
      <h4>Weaknesses</h4>
      ${renderItems(analysis.weaknesses)}
    </div>

    <div class="report-section">
      <h4>Matched skills</h4>
      ${renderTags(analysis.matchedSkills)}
    </div>

    <div class="report-section">
      <h4>Skills to develop</h4>
      ${renderTags(analysis.missingSkills, true)}
    </div>

    <div class="report-section">
      <h4>Matched keywords</h4>
      ${renderTags(analysis.matchedKeywords)}
    </div>

    <div class="report-section">
      <h4>Missing keywords</h4>
      ${renderTags(analysis.missingKeywords, true)}
    </div>

    <div class="report-section">
      <h4>Recommendations</h4>
      ${renderItems(analysis.recommendations)}
    </div>

    <div class="report-section">
      <h4>Role fit</h4>
      <div class="report-item">
        ${escapeHTML(analysis.roleFit || "Not available.")}
      </div>
    </div>

    <div class="report-section">
      <h4>Experience fit</h4>
      <div class="report-item">
        ${escapeHTML(analysis.experienceFit || "Not available.")}
      </div>
    </div>

    <p class="analyzer-note">
      This score is an AI estimate based on the supplied resume and job information.
      It does not guarantee an interview or job offer.
    </p>
  `;

  report.classList.add("show");
  report.scrollIntoView({ behavior: "smooth", block: "start" });
}

/* =========================================
   END OF PART 2
========================================= */
/* =========================================
   DYNAMIC RESUME FORM ENTRIES
========================================= */

function addEntry(containerId, title, fields) {
  const container = $(containerId);
  const card = document.createElement("div");

  card.className = "entry-card";

  const heading = document.createElement("div");
  heading.className = "entry-heading";

  const label = document.createElement("span");
  label.textContent = title;

  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "remove-entry";
  remove.textContent = "Remove";
  remove.addEventListener("click", () => card.remove());

  heading.append(label, remove);
  card.appendChild(heading);

  fields.forEach(field => {
    const wrapper = document.createElement("div");
    wrapper.className = "field";

    const inputLabel = document.createElement("label");
    inputLabel.textContent = field.label;

    const input = document.createElement(
      field.multiline ? "textarea" : "input"
    );

    input.dataset.field = field.name;
    input.placeholder = field.placeholder || "";

    if (field.type) input.type = field.type;

    wrapper.append(inputLabel, input);
    card.appendChild(wrapper);
  });

  container.appendChild(card);
}

/* Add education */

$("addEducation").addEventListener("click", () => {
  addEntry("educationEntries", "Education", [
    {
      name: "qualification",
      label: "Degree / Qualification",
      placeholder: "Bachelor of Technology"
    },
    {
      name: "institution",
      label: "Institution",
      placeholder: "University or college"
    },
    {
      name: "location",
      label: "Location",
      placeholder: "City"
    },
    {
      name: "startDate",
      label: "Start date",
      placeholder: "2023"
    },
    {
      name: "endDate",
      label: "End date",
      placeholder: "2026"
    },
    {
      name: "grade",
      label: "Grade / CGPA",
      placeholder: "8.5 CGPA"
    }
  ]);
});

/* Add project */

$("addProject").addEventListener("click", () => {
  addEntry("projectEntries", "Project", [
    {
      name: "name",
      label: "Project name",
      placeholder: "Portfolio Website"
    },
    {
      name: "technologies",
      label: "Technologies",
      placeholder: "HTML, CSS, JavaScript"
    },
    {
      name: "description",
      label: "Project description",
      placeholder: "Explain your actual project and contribution.",
      multiline: true
    },
    {
      name: "link",
      label: "Project link",
      placeholder: "https://github.com/..."
    }
  ]);
});

/* Add experience */

$("addExperience").addEventListener("click", () => {
  addEntry("experienceEntries", "Experience / Internship", [
    {
      name: "jobTitle",
      label: "Job title",
      placeholder: "Web Development Intern"
    },
    {
      name: "company",
      label: "Company / Organization",
      placeholder: "Organization name"
    },
    {
      name: "location",
      label: "Location",
      placeholder: "City"
    },
    {
      name: "startDate",
      label: "Start date",
      placeholder: "June 2025"
    },
    {
      name: "endDate",
      label: "End date",
      placeholder: "August 2025 or Present"
    },
    {
      name: "description",
      label: "Responsibilities and work completed",
      placeholder: "Describe what you actually did.",
      multiline: true
    }
  ]);
});

/* Start with one education and one project entry */

$("addEducation").click();
$("addProject").click();

/* =========================================
   COLLECT RESUME INFORMATION
========================================= */

function readEntries(containerId) {
  return [...$(containerId).querySelectorAll(".entry-card")]
    .map(card => {
      const item = {};

      card.querySelectorAll("[data-field]").forEach(input => {
        item[input.dataset.field] = input.value.trim();
      });

      return item;
    })
    .filter(item => Object.values(item).some(Boolean));
}

function splitLines(value) {
  return String(value || "")
    .split(/\n|,/)
    .map(item => item.trim())
    .filter(Boolean);
}

// One bullet point per line; commas inside a sentence stay.
function splitBullets(value) {
  return String(value || "")
    .split("\n")
    .map(item => item.replace(/^[\s•*-]+/, "").trim())
    .filter(Boolean);
}

function collectResumeData() {
  return {
    personalInfo: {
      fullName: $("fullName").value.trim(),
      email: $("email").value.trim(),
      phone: $("phone").value.trim(),
      location: $("location").value.trim(),
      linkedin: $("linkedin").value.trim(),
      github: $("github").value.trim(),
      portfolio: $("portfolio").value.trim()
    },

    education: readEntries("educationEntries"),

    skills: splitLines($("skills").value),

    projects: readEntries("projectEntries").map(item => ({
      ...item,
      technologies: splitLines(item.technologies),
      description: splitBullets(item.description)
    })),

    experience: readEntries("experienceEntries").map(item => ({
      ...item,
      description: splitBullets(item.description)
    })),

    certifications: splitLines($("certifications").value),

    achievements: splitLines($("achievements").value),

    jobDescription: $("jobDescription").value.trim()
  };
}

/* =========================================
   GENERATE AI RESUME
========================================= */

$("generateButton").addEventListener("click", generateResume);

async function generateResume() {
  if (!requireLogin()) return;

  const targetRole = $("targetRole").value.trim();
  const fullName = $("fullName").value.trim();
  const email = $("email").value.trim();

  if (!targetRole || !fullName || !email) {
    showStatus(
      "Please enter your target job role, full name and email address.",
      "error"
    );
    return;
  }

  const button = $("generateButton");

  button.disabled = true;
  button.textContent = "Generating your resume...";

  try {
    showStatus(
      "Ventrix AI is creating your professional resume. Please wait.",
      "info"
    );

    const payload = {
      title: $("resumeTitle").value.trim() || "My Resume",
      targetRole,
      targetIndustry: $("targetIndustry").value.trim(),
      template: $("template").value,
      resumeData: collectResumeData()
    };

    const result = await apiRequest("/resumes/generate", {
      method: "POST",
      body: JSON.stringify(payload)
    });

    if (!result.resume || !result.resume.content) {
      throw new Error("The server did not return a generated resume.");
    }

    currentResumeId = result.resume.id;
    currentResumeContent = result.resume.content;

    renderResume(currentResumeContent);

    await loadSavedResumes();

    showStatus(
      "Your AI resume was generated and saved successfully.",
      "success"
    );

    $("resumePreview").scrollIntoView({
      behavior: "smooth",
      block: "start"
    });

  } catch (error) {
    showStatus(error.message, "error");
  } finally {
    button.disabled = false;
    button.textContent = "✦ Generate my AI resume";
  }
}

/* =========================================
   RENDER RESUME PREVIEW
========================================= */

function renderResume(content) {
  if (!content) return;

  currentResumeContent = content;

  const person = content.personalInfo || {};
  const preview = $("resumePreview");

  const contactItems = [
    person.email,
    person.phone,
    person.location,
    person.linkedin,
    person.portfolio,
    person.github
  ].filter(Boolean);

  let html = `
    <h1>${escapeHTML(person.fullName || "Your Name")}</h1>

    <div class="resume-contact">
      ${contactItems.map(escapeHTML).join(" | ")}
    </div>
  `;

  if (content.professionalSummary) {
    html += `
      <h2>Professional Summary</h2>
      <p>${escapeHTML(content.professionalSummary)}</p>
    `;
  }

  if (content.skills?.length) {
    html += `
      <h2>Skills</h2>
      <p>${content.skills.map(escapeHTML).join(" • ")}</p>
    `;
  }

  if (content.education?.length) {
    html += "<h2>Education</h2>";

    content.education.forEach(item => {
      const dates = [
        item.startDate,
        item.endDate
      ].filter(Boolean).join(" – ");

      html += `
        <div class="resume-entry">
          <div class="entry-top">
            <span>${escapeHTML(item.qualification)}</span>
            <span>${escapeHTML(dates)}</span>
          </div>

          <div class="entry-sub">
            ${escapeHTML(item.institution)}
            ${item.location ? " | " + escapeHTML(item.location) : ""}
            ${item.grade ? " | " + escapeHTML(item.grade) : ""}
          </div>
        </div>
      `;
    });
  }

  if (content.experience?.length) {
    const entries = content.experience.filter(item =>
      item.jobTitle || item.company || item.description?.length
    );

    if (entries.length) {
      html += "<h2>Experience</h2>";

      entries.forEach(item => {
        const dates = [
          item.startDate,
          item.endDate
        ].filter(Boolean).join(" – ");

        html += `
          <div class="resume-entry">
            <div class="entry-top">
              <span>${escapeHTML(item.jobTitle)}</span>
              <span>${escapeHTML(dates)}</span>
            </div>

            <div class="entry-sub">
              ${escapeHTML(item.company)}
              ${item.location ? " | " + escapeHTML(item.location) : ""}
            </div>

            ${
              item.description?.length
                ? "<ul>" +
                  item.description.map(line =>
                    `<li>${escapeHTML(line)}</li>`
                  ).join("") +
                  "</ul>"
                : ""
            }
          </div>
        `;
      });
    }
  }

  if (content.projects?.length) {
    const entries = content.projects.filter(item =>
      item.name || item.description?.length
    );

    if (entries.length) {
      html += "<h2>Projects</h2>";

      entries.forEach(item => {
        html += `
          <div class="resume-entry">
            <div class="entry-top">
              <span>${escapeHTML(item.name)}</span>
            </div>

            ${
              item.technologies?.length
                ? `<div class="entry-sub">
                    ${item.technologies.map(escapeHTML).join(", ")}
                  </div>`
                : ""
            }

            ${
              item.description?.length
                ? "<ul>" +
                  item.description.map(line =>
                    `<li>${escapeHTML(line)}</li>`
                  ).join("") +
                  "</ul>"
                : ""
            }

            ${
              safeUrl(item.link)
                ? `<p><a href="${escapeHTML(safeUrl(item.link))}">Project link</a></p>`
                : ""
            }
          </div>
        `;
      });
    }
  }

  if (content.certifications?.length) {
    html += `
      <h2>Certifications</h2>
      <ul>
        ${content.certifications.map(item =>
          `<li>${escapeHTML(item)}</li>`
        ).join("")}
      </ul>
    `;
  }

  if (content.achievements?.length) {
    html += `
      <h2>Achievements</h2>
      <ul>
        ${content.achievements.map(item =>
          `<li>${escapeHTML(item)}</li>`
        ).join("")}
      </ul>
    `;
  }

  preview.innerHTML = html;
}

/* =========================================
   SAVED RESUMES
========================================= */

$("refreshResumes").addEventListener("click", loadSavedResumes);

async function loadSavedResumes() {
  const list = $("savedResumes");

  list.innerHTML = '<p class="helper">Loading saved resumes...</p>';

  try {
    const result = await apiRequest("/resumes/me");

    list.replaceChildren();

    if (!result.resumes || result.resumes.length === 0) {
      list.innerHTML =
        '<p class="helper">You have not saved any resumes yet.</p>';
      return;
    }

    result.resumes.forEach(resume => {
      const item = document.createElement("div");
      item.className = "saved-item";

      const details = document.createElement("div");

      const title = document.createElement("strong");
      title.textContent = resume.title || "My Resume";

      const subtitle = document.createElement("small");
      subtitle.textContent =
        (resume.targetRole || "Resume") +
        " · " +
        new Date(resume.updatedAt).toLocaleDateString();

      details.append(title, subtitle);

      const actions = document.createElement("div");
      actions.className = "saved-actions";

      const open = document.createElement("button");
      open.className = "open-saved";
      open.textContent = "Open";
      open.addEventListener("click", () => openResume(resume.id));

      const remove = document.createElement("button");
      remove.className = "delete-saved";
      remove.textContent = "Delete";
      remove.addEventListener("click", () => deleteResume(resume.id));

      actions.append(open, remove);
      item.append(details, actions);
      list.appendChild(item);
    });

  } catch (error) {
    list.innerHTML = "";

    const message = document.createElement("p");
    message.className = "helper";
    message.textContent = error.message;

    list.appendChild(message);
  }
}

/* =========================================
   OPEN SAVED RESUME
========================================= */

async function openResume(id) {
  try {
    const result = await apiRequest(
      "/resumes/" + encodeURIComponent(id)
    );

    const resume = result.resume;

    currentResumeId = resume.id;
    currentResumeContent = resume.content;

    $("resumeTitle").value = resume.title || "My Resume";
    $("targetRole").value = resume.targetRole || "";
    $("targetIndustry").value = resume.targetIndustry || "";
    $("template").value = resume.template || "professional";

    renderResume(resume.content);

    showStatus("Saved resume opened successfully.", "success");

    $("resumePreview").scrollIntoView({
      behavior: "smooth",
      block: "start"
    });

  } catch (error) {
    showStatus(error.message, "error");
  }
}

/* =========================================
   DELETE SAVED RESUME
========================================= */

async function deleteResume(id) {
  if (!confirm("Are you sure you want to delete this resume?")) {
    return;
  }

  try {
    await apiRequest(
      "/resumes/" + encodeURIComponent(id),
      { method: "DELETE" }
    );

    if (currentResumeId === id) {
      currentResumeId = null;
      currentResumeContent = null;

      $("resumePreview").innerHTML = `
        <div class="empty-preview">
          <div>
            <strong>No resume selected</strong>
            Generate or open a saved resume.
          </div>
        </div>
      `;
    }

    await loadSavedResumes();

    showStatus("Resume deleted successfully.", "success");

  } catch (error) {
    showStatus(error.message, "error");
  }
}

/* =========================================
   SAVE RESUME EDITS
========================================= */

$("saveChanges").addEventListener("click", saveResumeChanges);

async function saveResumeChanges() {
  if (!currentResumeId || !currentResumeContent) {
    showStatus(
      "Generate or open a saved resume before saving edits.",
      "error"
    );
    return;
  }

  try {
    const result = await apiRequest(
      "/resumes/" + encodeURIComponent(currentResumeId),
      {
        method: "PUT",
        body: JSON.stringify({
          title: $("resumeTitle").value.trim() || "My Resume",
          template: $("template").value,
          content: currentResumeContent
        })
      }
    );

    currentResumeContent = result.resume.content;

    await loadSavedResumes();

    showStatus("Your resume changes have been saved.", "success");

  } catch (error) {
    showStatus(error.message, "error");
  }
}

/* =========================================
   DOWNLOAD RESUME AS PDF
========================================= */

$("downloadPdf").addEventListener("click", () => {
  if (!currentResumeContent) {
    showStatus(
      "Generate or open a resume before downloading.",
      "error"
    );
    return;
  }

  window.print();
});

/* =========================================
   INITIAL PAGE LOAD
========================================= */

/* =========================================
   START FROM A RESUME (profile resume or a new upload)
========================================= */

let profileResume = null;

function startNote(message, type = "") {
  const note = $("startNote");
  note.textContent = message;
  note.className = "helper " + type;
}

function markStartOption(id) {
  ["startProfileResume", "startUpload", "startManual"].forEach(key => {
    $(key).classList.toggle("is-on", key === id);
  });
}

function setStartBusy(busy) {
  ["startProfileResume", "startUpload", "startManual"].forEach(key => {
    $(key).disabled = busy;
  });
}

function setValue(id, value) {
  if (value) $(id).value = value;
}

function fillEntries(containerId, addButtonId, items, toFields) {
  if (!items.length) return;
  $(containerId).replaceChildren();
  items.forEach(item => {
    $(addButtonId).click();
    const card = $(containerId).lastElementChild;
    const values = toFields(item);
    card.querySelectorAll("[data-field]").forEach(input => {
      input.value = values[input.dataset.field] || "";
    });
  });
}

function fillBuilder(content) {
  const info = content.personalInfo || {};
  setValue("fullName", info.fullName);
  setValue("email", info.email);
  setValue("phone", info.phone);
  setValue("location", info.location);
  setValue("linkedin", info.linkedin);
  setValue("github", info.github);
  setValue("portfolio", info.portfolio);
  if (!$("targetRole").value.trim()) setValue("targetRole", content.targetRole);
  if (content.skills?.length) $("skills").value = content.skills.join(", ");
  if (content.certifications?.length) $("certifications").value = content.certifications.join("\n");
  if (content.achievements?.length) $("achievements").value = content.achievements.join("\n");

  fillEntries("educationEntries", "addEducation", content.education || [], item => item);
  fillEntries("projectEntries", "addProject", content.projects || [], item => ({
    ...item,
    technologies: (item.technologies || []).join(", "),
    description: (item.description || []).join("\n")
  }));
  fillEntries("experienceEntries", "addExperience", content.experience || [], item => ({
    ...item,
    description: (item.description || []).join("\n")
  }));
}

async function startFromResume(formData, optionId) {
  if (!requireLogin()) return;
  markStartOption(optionId);
  setStartBusy(true);
  startNote("Reading your resume…");
  try {
    const result = await apiRequest("/resumes/extract", { method: "POST", body: formData });
    fillBuilder(result.content || {});
    startNote(result.message || "We filled in the form from your resume.", result.partial ? "" : "success");
  } catch (error) {
    startNote(error.message, "error");
  } finally {
    setStartBusy(false);
  }
}

$("startProfileResume").addEventListener("click", () => {
  const formData = new FormData();
  formData.append("useProfileResume", "true");
  startFromResume(formData, "startProfileResume");
});

$("startUpload").addEventListener("click", () => $("startUploadFile").click());

$("startUploadFile").addEventListener("change", () => {
  const file = $("startUploadFile").files[0];
  $("startUploadFile").value = "";
  if (!file) return;
  if (!/\.(pdf|docx)$/i.test(file.name)) {
    startNote("Please choose a PDF or DOCX file.", "error");
    return;
  }
  if (file.size > 5 * 1024 * 1024) {
    startNote("Your resume file must be smaller than 5 MB.", "error");
    return;
  }
  const formData = new FormData();
  formData.append("resumeFile", file);
  startFromResume(formData, "startUpload");
});

$("startManual").addEventListener("click", () => {
  markStartOption("startManual");
  startNote("Fill in the form below. Fields marked * are needed.");
  $("targetRole").focus();
});

function toggleAnalyzerSource() {
  const useProfile = $("analyzerUseProfile").checked;
  $("analyzerUploadZone").hidden = useProfile;
  $("analyzerPasteField").hidden = useProfile;
}

$("analyzerUseProfile").addEventListener("change", toggleAnalyzerSource);

async function loadProfileResume() {
  try {
    const result = await apiRequest("/profile/me");
    profileResume = result.profile?.resume || null;
  } catch {
    profileResume = null;
  }
  if (!profileResume) return;
  $("startProfileResume").hidden = false;
  $("startProfileName").textContent = profileResume.fileName;
  $("analyzerProfileOption").hidden = false;
  $("analyzerProfileName").textContent = profileResume.fileName;
  $("analyzerUseProfile").checked = true;
  toggleAnalyzerSource();
}

async function initializePage() {
  if (getToken()) loadProfileResume();

  if (!getToken()) {
    $("savedResumes").innerHTML =
      '<p class="helper">Log in to view your saved resumes.</p>';
    return;
  }

  await loadSavedResumes();
}

initializePage();

/* =========================================
   END OF RESUME WORKSPACE
========================================= */

}
