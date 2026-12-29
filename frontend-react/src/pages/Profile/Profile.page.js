// Page behaviour ported from frontend/profile.html.
// It runs once after the page mounts. listen() and timers are cleaned up on unmount.
import { API_ORIGIN } from "../../config.js";
import { validateProfileFields, normalizeLink } from "./profileValidation.js";
import { attachSuggest } from "../../suggest/attachSuggest.js";
import {
  LOCATION_SUGGESTIONS,
  JOB_TITLE_SUGGESTIONS,
  SKILL_SUGGESTIONS
} from "../../suggest/suggestions.js";

export default function setupPage({ navigate, listen, unlisten, timers }) {

(() => {


  const API = API_ORIGIN + "/api/v1";

  const profileAvatar = document.getElementById("profileAvatar");
  const avatarEdit = document.getElementById("avatarEdit");
  const avatarInput = document.getElementById("avatarInput");
  const profileForm = document.getElementById("profileForm");
  const messageBox = document.getElementById("messageBox");
  const saveButton = document.getElementById("saveButton");
  const cancelButton = document.getElementById("cancelButton");
  const skillInput = document.getElementById("skillInput");
  const addSkillButton = document.getElementById("addSkillButton");
  const skillsList = document.getElementById("skillsList");

  let skills = [];
  let originalData = {};
  let savedPhotoUrl = "";
  let avatarDataUrl = "";

  const fieldIds = [
    "fullName",
    "email",
    "phone",
    "location",
    "currentRole",
    "experience",
    "about",
    "preferredRole",
    "preferredLocation",
    "jobType",
    "portfolio",
    "linkedin",
    "github"
  ];

  function getStored(key) {
    try {
      return localStorage.getItem(key) ||
        sessionStorage.getItem(key) || "";
    } catch {
      return "";
    }
  }

  function getToken() {
    return getStored("ventrixToken");
  }

  function readStoredUser() {
    try {
      return JSON.parse(getStored("ventrixUser") || "{}");
    } catch {
      return {};
    }
  }

  function getField(id) {
    return document.getElementById(id)?.value.trim() || "";
  }

  function setField(id, value) {
    const element = document.getElementById(id);
    if (element) element.value = value ?? "";
  }

  function showMessage(message, type = "success") {
    messageBox.textContent = message;
    messageBox.className = "message show " + type;
  }

  // Validation field name -> input id on this page.
  const FIELD_INPUTS = {
    fullName: "fullName",
    phone: "phone",
    location: "location",
    headline: "currentRole",
    bio: "about",
    preferredRole: "preferredRole",
    preferredLocation: "preferredLocation",
    portfolioUrl: "portfolio",
    linkedinUrl: "linkedin",
    githubUrl: "github"
  };

  function showFieldError(inputId, message) {
    const input = document.getElementById(inputId);
    if (!input) return;
    input.classList.add("input-invalid");
    input.setAttribute("aria-invalid", "true");
    let note = document.getElementById(inputId + "Error");
    if (!note) {
      note = document.createElement("p");
      note.id = inputId + "Error";
      note.className = "field-error";
      input.insertAdjacentElement("afterend", note);
      input.setAttribute("aria-describedby", note.id);
    }
    note.textContent = message;
  }

  function clearFieldError(inputId) {
    const input = document.getElementById(inputId);
    input?.classList.remove("input-invalid");
    input?.removeAttribute("aria-invalid");
    document.getElementById(inputId + "Error")?.remove();
  }

  function clearFieldErrors() {
    Object.values(FIELD_INPUTS).forEach(clearFieldError);
  }

  Object.values(FIELD_INPUTS).forEach((inputId) => {
    document.getElementById(inputId)?.addEventListener("input", () => clearFieldError(inputId));
  });

  function clearMessage() {
    messageBox.textContent = "";
    messageBox.className = "message";
  }

  function getPhotoUrl(path) {
  if (!path) return "";

  if (/^https?:\/\//i.test(path)) {
    return path;
  }

  return API_ORIGIN + "" +
    (path.startsWith("/") ? path : "/" + path);
}

  function initials(name) {
    return String(name || "User")
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(part => part.charAt(0).toUpperCase())
      .join("") || "U";
  }

  function renderAvatar(name) {
    profileAvatar.replaceChildren();
    const removeButton = document.getElementById("avatarRemove");
    if (removeButton) removeButton.hidden = !savedPhotoUrl;

    const photo = avatarDataUrl || getPhotoUrl(savedPhotoUrl);

    if (photo) {
      const image = document.createElement("img");
      image.src = photo;
      image.alt = "Profile photo";

      image.onerror = () => {
        avatarDataUrl = "";
        profileAvatar.textContent = initials(name);
      };

      profileAvatar.appendChild(image);
    } else {
      profileAvatar.textContent = initials(name);
    }
  }

  function updateSummary() {
    const name = getField("fullName") || "Your Name";
    const role = getField("currentRole") || "Role not added";
    const location = getField("location") || "Location not added";

    document.getElementById("summaryName").textContent = name;
    document.getElementById("summaryRole").textContent = role;
    document.getElementById("summaryLocation").textContent = location;

    renderAvatar(name);
  }

  function setSkills(items) {
    skills = Array.isArray(items)
      ? items.map(item => String(item).trim()).filter(Boolean)
      : [];

    renderSkills();
  }

  // Skills just added from the resume, shown with a ring until the next change.
  let newSkillKeys = new Set();

  function renderSkills() {
    skillsList.replaceChildren();

    skills.forEach((skill, index) => {
      const tag = document.createElement("span");
      tag.className = newSkillKeys.has(skill.toLowerCase()) ? "skill-tag is-new" : "skill-tag";

      const text = document.createElement("span");
      text.textContent = skill;

      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "skill-remove";
      remove.textContent = "×";
      remove.setAttribute("aria-label", "Remove " + skill);

      remove.addEventListener("click", () => {
        skills.splice(index, 1);
        renderSkills();
      });

      tag.append(text, remove);
      skillsList.appendChild(tag);
    });
  }

  function addSkill() {
    const skill = skillInput.value.trim();

    if (!skill) return;

    if (skills.some(item =>
      item.toLowerCase() === skill.toLowerCase()
    )) {
      showMessage("This skill is already added.", "error");
      return;
    }

    skills.push(skill);
    skillInput.value = "";
    renderSkills();
    clearMessage();
  }

  function readFormData() {
    return {
      fullName: getField("fullName"),
      email: getField("email"),
      phone: getField("phone"),
      location: getField("location"),
      currentRole: getField("currentRole"),
      experience: getField("experience"),
      about: getField("about"),
      skills: [...skills],
      preferredRole: getField("preferredRole"),
      preferredLocation: getField("preferredLocation"),
      jobType: getField("jobType"),
      portfolio: getField("portfolio"),
      linkedin: getField("linkedin"),
      github: getField("github")
    };
  }

  function populateForm(data = {}) {
    const profile = data.profile || data.user || data;

    savedPhotoUrl = profile.profilePicture || "";
    avatarDataUrl = "";

    setField(
      "fullName",
      profile.fullName ||
      profile.name ||
      profile.displayName ||
      ""
    );

    const storedUser = readStoredUser();

    setField(
      "email",
      profile.email || storedUser.email || ""
    );

    setField(
      "phone",
      profile.phone || profile.phoneNumber || ""
    );

    setField("location", profile.location || "");

    setField(
      "currentRole",
      profile.headline ||
      profile.currentRole ||
      profile.roleTitle ||
      ""
    );

    setField("experience", profile.experience || "");

    setField(
      "about",
      profile.about || profile.bio || ""
    );

    setField("preferredRole", profile.preferredRole || "");
    setField("preferredLocation", profile.preferredLocation || "");
    setField("jobType", profile.jobType || "");

    setField(
      "portfolio",
      profile.portfolioUrl || profile.portfolio || ""
    );

    setField(
      "linkedin",
      profile.linkedinUrl || profile.linkedin || ""
    );

    setField(
      "github",
      profile.githubUrl || profile.github || ""
    );

    setSkills(profile.skills || []);
    if ("resume" in profile) showResume(profile.resume || null);

    updateSummary();
    originalData = readFormData();
  }

  function saveLocalFields(data) {
    const updatedUser = {
      ...readStoredUser(),
      name: data.fullName,
      fullName: data.fullName,
      email: data.email
    };

    try {
      localStorage.setItem(
        "profileFullName",
        data.fullName
      );

      localStorage.setItem(
        "ventrixUser",
        JSON.stringify(updatedUser)
      );

      if (sessionStorage.getItem("ventrixUser")) {
        sessionStorage.setItem(
          "ventrixUser",
          JSON.stringify(updatedUser)
        );
      }
    } catch (error) {
      console.warn(
        "Unable to update local profile information.",
        error
      );
    }
  }

  async function requestProfile(method = "GET", body = null) {
    const token = getToken();

    if (!token) {
      throw new Error(
        "Your login session was not found. Please log in again."
      );
    }

    const options = {
      method,
      headers: {
        Accept: "application/json",
        Authorization: "Bearer " + token
      }
    };

    if (body !== null) {
      options.headers["Content-Type"] = "application/json";
      options.body = JSON.stringify(body);
    }

    const response = await fetch(API + "/profile/me", options);

    let result;

    try {
      result = await response.json();
    } catch {
      throw new Error("The server returned an invalid response.");
    }

    if (!response.ok || result.success === false) {
      const error = new Error(
        result.message || "Unable to process your profile request."
      );
      if (result.errors && typeof result.errors === "object") error.fieldErrors = result.errors;
      throw error;
    }

    return result;
  }

  async function loadProfile() {
    try {
      const result = await requestProfile("GET");

      populateForm(result.profile || result);

      // Shown once, right after a new account is created.
      if (new URLSearchParams(window.location.search).get("welcome") === "1") {
        showMessage(
          "Welcome to VentrixCarros! Complete your profile so we can match you with the right jobs.",
          "success"
        );
        window.history.replaceState(null, "", window.location.pathname);
      }

    } catch (error) {
      console.error("Profile loading error:", error);

      showMessage(
        error.message || "Unable to load your profile.",
        "error"
      );

      const storedUser = readStoredUser();

      setField(
        "fullName",
        storedUser.name || storedUser.fullName || ""
      );

      setField("email", storedUser.email || "");
      updateSummary();
    }
  }

  async function saveProfile(event) {
    event.preventDefault();
    clearMessage();

    const data = readFormData();

    // Links are optional; tidy what was typed (adds https:// when missing).
    for (const key of ["portfolio", "linkedin", "github"]) {
      data[key] = normalizeLink(data[key] || "");
      const input = document.getElementById(key);
      if (input) input.value = data[key];
    }

    // A resume is required before the profile can be saved.
    if (!currentResume) {
      clearFieldErrors();
      const card = document.getElementById("resumeCard");
      card?.classList.add("needs-resume");
      resumeNote("Please upload your resume. It is required to save your profile.", "error");
      showMessage("Please upload your resume before saving your profile.", "error");
      card?.scrollIntoView({ behavior: "smooth", block: "center" });
      document.getElementById("resumeUploadButton")?.focus({ preventScroll: true });
      return;
    }

    // Check every typed field before saving and show each problem under its field.
    const fieldErrors = validateProfileFields({
      fullName: data.fullName,
      phone: data.phone,
      location: data.location,
      headline: data.currentRole,
      bio: data.about,
      preferredRole: data.preferredRole,
      preferredLocation: data.preferredLocation,
      portfolioUrl: data.portfolio,
      linkedinUrl: data.linkedin,
      githubUrl: data.github
    });
    clearFieldErrors();
    const invalid = Object.keys(fieldErrors);
    if (invalid.length) {
      invalid.forEach((key) => showFieldError(FIELD_INPUTS[key], fieldErrors[key]));
      showMessage(
        invalid.length === 1
          ? fieldErrors[invalid[0]]
          : `Please fix the ${invalid.length} highlighted fields.`,
        "error"
      );
      document.getElementById(FIELD_INPUTS[invalid[0]])?.focus();
      return;
    }

    saveButton.disabled = true;
    saveButton.textContent = "Saving...";

    const payload = {
  fullName: data.fullName,
  phone: data.phone,
  location: data.location,
  headline: data.currentRole,
  bio: data.about,
  skills: data.skills,
  experience: data.experience,
  preferredRole: data.preferredRole,
  preferredLocation: data.preferredLocation,
  jobType: data.jobType,
  portfolioUrl: data.portfolio,
  linkedinUrl: data.linkedin,
  githubUrl: data.github
};

    try {
      const result = await requestProfile("PUT", payload);

      if (result.profile) {
        populateForm(result.profile);
      } else {
        originalData = readFormData();
        updateSummary();
      }

      saveLocalFields(data);

      showMessage(
        result.message || "Profile saved successfully.",
        "success"
      );

    } catch (error) {
      console.error("Profile save error:", error);

      if (error.fieldErrors) {
        Object.entries(error.fieldErrors).forEach(([key, message]) =>
          showFieldError(FIELD_INPUTS[key], message)
        );
      }
      showMessage(
        error.message || "Unable to save your profile.",
        "error"
      );

    } finally {
      saveButton.disabled = false;
      saveButton.textContent = "Save Profile";
    }
  }

  async function uploadProfilePhoto(file) {
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {
      throw new Error(
        "Please select a JPG, PNG, or WEBP image."
      );
    }

    if (file.size > 5 * 1024 * 1024) {
      throw new Error(
        "Please choose an image smaller than 5 MB."
      );
    }

    const token = getToken();

    if (!token) {
      throw new Error(
        "Your login session was not found. Please log in again."
      );
    }

    const formData = new FormData();
    formData.append("profilePhoto", file);

    const response = await fetch(API + "/profile/photo", {
      method: "POST",
      headers: {
        Accept: "application/json",
        Authorization: "Bearer " + token
      },
      body: formData
    });

    let result;

    try {
      result = await response.json();
    } catch {
      throw new Error("The server returned an invalid response.");
    }

    if (!response.ok || result.success === false) {
      throw new Error(
        result.message || "Unable to upload profile photo."
      );
    }

    const photoPath =
      result.profilePicture ||
      result.profile?.profilePicture;

    if (!photoPath) {
      throw new Error(
        "The server did not return the saved photo URL."
      );
    }

    savedPhotoUrl = photoPath;
    avatarDataUrl = "";

    renderAvatar(getField("fullName"));
    window.dispatchEvent(new CustomEvent("ventrix:profile-photo", { detail: photoPath }));

    showMessage(
      "Profile photo uploaded and saved successfully.",
      "success"
    );
  }

  avatarEdit.addEventListener("click", () => {
    avatarInput.click();
  });

  avatarInput.addEventListener("change", async () => {
    const file = avatarInput.files?.[0];

    if (!file) return;

    avatarEdit.disabled = true;

    showMessage("Uploading profile photo...", "success");

    try {
      await uploadProfilePhoto(file);
    } catch (error) {
      console.error("Profile photo upload error:", error);

      showMessage(
        error.message || "Unable to upload profile photo.",
        "error"
      );
    } finally {
      avatarEdit.disabled = false;
      avatarInput.value = "";
    }
  });

  // Remove the photo and go back to initials.
  const avatarRemove = document.getElementById("avatarRemove");
  let confirmRemove = false;

  avatarRemove.addEventListener("click", async () => {
    if (!confirmRemove) {
      confirmRemove = true;
      avatarRemove.textContent = "Click again to remove";
      setTimeout(() => {
        confirmRemove = false;
        avatarRemove.textContent = "Remove photo";
      }, 4000);
      return;
    }
    confirmRemove = false;
    avatarRemove.disabled = true;
    try {
      const token = getToken();
      if (!token) throw new Error("Your login session was not found. Please log in again.");
      const response = await fetch(API + "/profile/photo", {
        method: "DELETE",
        headers: { Accept: "application/json", Authorization: "Bearer " + token }
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result.success === false) {
        throw new Error(result.message || "Unable to remove profile photo.");
      }
      savedPhotoUrl = "";
      avatarDataUrl = "";
      renderAvatar(getField("fullName"));
      window.dispatchEvent(new CustomEvent("ventrix:profile-photo", { detail: "" }));
      showMessage("Profile photo removed.", "success");
    } catch (error) {
      showMessage(error.message, "error");
    } finally {
      avatarRemove.disabled = false;
      avatarRemove.textContent = "Remove photo";
    }
  });

  addSkillButton.addEventListener("click", addSkill);

  skillInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
      event.preventDefault();
      addSkill();
    }
  });

  fieldIds.forEach(id => {
    const element = document.getElementById(id);

    if (element) {
      element.addEventListener("input", updateSummary);
      element.addEventListener("change", updateSummary);
    }
  });

  // Resume: upload, download and remove. Skills found in it are added to the profile.
  const resumeFileInput = document.getElementById("resumeFileInput");
  const resumeUploadButton = document.getElementById("resumeUploadButton");
  const resumeDownloadButton = document.getElementById("resumeDownloadButton");
  const resumeRemoveButton = document.getElementById("resumeRemoveButton");
  const resumeName = document.getElementById("resumeName");
  const resumeMeta = document.getElementById("resumeMeta");
  const resumeStatus = document.getElementById("resumeStatus");
  let currentResume = null;

  function resumeNote(message, type = "success") {
    resumeStatus.textContent = message;
    resumeStatus.className = "resume-status " + (message ? type : "");
  }

  function fileSize(bytes) {
    return bytes >= 1024 * 1024
      ? (bytes / (1024 * 1024)).toFixed(1) + " MB"
      : Math.max(1, Math.round(bytes / 1024)) + " KB";
  }

  function showResume(resume) {
    currentResume = resume;
    if (resume) {
      resumeName.textContent = resume.fileName;
      const date = new Date(resume.uploadedAt);
      resumeMeta.textContent =
        fileSize(resume.size) +
        (isNaN(date) ? "" : " · Uploaded " + date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }));
      resumeUploadButton.textContent = "Replace resume";
    } else {
      resumeName.textContent = "No resume uploaded yet";
      resumeMeta.textContent = "PDF or Word (.docx), up to 5 MB";
      resumeUploadButton.textContent = "Upload resume";
    }
    resumeDownloadButton.hidden = !resume;
    resumeDownloadButton.style.display = resume ? "" : "none";
    // The resume is required, so it can be replaced but not removed.
    resumeRemoveButton.hidden = true;
    resumeRemoveButton.style.display = "none";
    if (resume) document.getElementById("resumeCard")?.classList.remove("needs-resume");
  }

  async function resumeRequest(method, body) {
    const token = getToken();
    if (!token) throw new Error("Your login session was not found. Please log in again.");
    const response = await fetch(API + "/profile/resume", {
      method,
      headers: { Accept: "application/json", Authorization: "Bearer " + token },
      body
    });
    if (method === "GET" && response.ok) return response;
    let result = {};
    try {
      result = await response.json();
    } catch {
      result = {};
    }
    if (!response.ok || result.success === false) {
      throw new Error(result.message || "Something went wrong. Please try again.");
    }
    return result;
  }

  async function uploadResume(file) {
    const lower = file.name.toLowerCase();
    const okType = ["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"].includes(file.type);
    // Phones sometimes give files no extension; the server checks the real type.
    const hasExtension = /\.[a-z0-9]{1,5}$/.test(lower);
    if (hasExtension && !lower.endsWith(".pdf") && !lower.endsWith(".docx") && !okType) {
      resumeNote("Please choose a PDF or Word (.docx) file.", "error");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      resumeNote("Resume must be smaller than 5 MB.", "error");
      return;
    }

    const formData = new FormData();
    formData.append("resumeFile", file);
    const result = await resumeRequest("POST", formData);

    // Keep skills typed here but not saved yet, then add the saved ones.
    const seen = new Set(skills.map(skill => skill.toLowerCase()));
    const merged = [...skills];
    for (const skill of result.skills || []) {
      if (!seen.has(skill.toLowerCase())) {
        seen.add(skill.toLowerCase());
        merged.push(skill);
      }
    }
    newSkillKeys = new Set((result.addedSkills || []).map(skill => skill.toLowerCase()));
    setSkills(merged);
    originalData = { ...originalData, skills: [...(result.skills || [])] };
    showResume(result.resume);
    const added = result.addedSkills || [];
    resumeNote(
      added.length
        ? result.message + " " + added.slice(0, 12).join(", ") + (added.length > 12 ? " and more." : ".")
        : result.message
    );
  }

  resumeUploadButton.addEventListener("click", () => resumeFileInput.click());

  resumeFileInput.addEventListener("change", async () => {
    const file = resumeFileInput.files?.[0];
    resumeFileInput.value = "";
    if (!file) return;
    resumeUploadButton.disabled = true;
    resumeUploadButton.textContent = "Reading resume…";
    resumeNote("");
    try {
      await uploadResume(file);
    } catch (error) {
      resumeNote(error.message, "error");
      showResume(currentResume);
    } finally {
      resumeUploadButton.disabled = false;
      if (resumeUploadButton.textContent === "Reading resume…") showResume(currentResume);
    }
  });

  resumeDownloadButton.addEventListener("click", async () => {
    resumeDownloadButton.disabled = true;
    try {
      const response = await resumeRequest("GET");
      const url = URL.createObjectURL(await response.blob());
      const link = document.createElement("a");
      link.href = url;
      link.download = currentResume?.fileName || "resume";
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
    } catch (error) {
      resumeNote(error.message, "error");
    } finally {
      resumeDownloadButton.disabled = false;
    }
  });

  resumeRemoveButton.addEventListener("click", async () => {
    resumeRemoveButton.disabled = true;
    try {
      await resumeRequest("DELETE");
      showResume(null);
      resumeNote("Resume removed. The skills on your profile stay as they are.");
    } catch (error) {
      resumeNote(error.message, "error");
    } finally {
      resumeRemoveButton.disabled = false;
    }
  });

  profileForm.addEventListener("submit", saveProfile);

  // Suggestions while typing, like the job posting form in Ventrix Hire.
  attachSuggest(document.getElementById("location"), LOCATION_SUGGESTIONS);
  attachSuggest(document.getElementById("preferredLocation"), LOCATION_SUGGESTIONS);
  attachSuggest(document.getElementById("currentRole"), JOB_TITLE_SUGGESTIONS);
  attachSuggest(document.getElementById("preferredRole"), JOB_TITLE_SUGGESTIONS);
  attachSuggest(skillInput, SKILL_SUGGESTIONS, {
    onPick: () => addSkill(),
    exclude: () => skills
  });

  cancelButton.addEventListener("click", () => {
    populateForm(originalData);
    clearMessage();
  });

  loadProfile();

})();

}
