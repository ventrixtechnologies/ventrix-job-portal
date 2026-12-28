"use strict";
// Checks the profile fields people type in. Returns { field: message } for
// every invalid field; an empty object means everything is valid.
// Empty optional fields are allowed. Keep the frontend and backend copies the same.
const LETTER = /\p{L}/gu;

function letterShare(value) {
  const compact = value.replace(/\s+/g, "");
  if (!compact) return 0;
  return (value.match(LETTER) || []).length / compact.length;
}

function hasEnoughLetters(value, min = 2) {
  return (value.match(LETTER) || []).length >= min && letterShare(value) >= 0.4;
}

function isValidPhone(value) {
  if (!/^\+?[0-9\s\-()]+$/.test(value)) return false;
  const digits = value.replace(/\D/g, "");
  if (value.trim().startsWith("+")) {
    if (digits.startsWith("91")) return digits.length === 12 && /^91[6-9]/.test(digits);
    return digits.length >= 8 && digits.length <= 15;
  }
  if (digits.length === 10) return /^[6-9]/.test(digits);
  if (digits.length === 11) return /^0[6-9]/.test(digits);
  if (digits.length === 12) return /^91[6-9]/.test(digits);
  return false;
}

function isValidUrl(value, hostSuffix) {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" && url.protocol !== "http:") return false;
    if (!url.hostname.includes(".")) return false;
    if (hostSuffix) {
      const host = url.hostname.toLowerCase();
      return host === hostSuffix || host.endsWith("." + hostSuffix);
    }
    return true;
  } catch {
    return false;
  }
}

// Links are optional. Treats "-", "NA", "none" and similar as empty, and adds
// https:// when someone types "linkedin.com/in/name" without it.
const EMPTY_LINK = /^(-+|n\/?a|nil+|none|no|null|not available|nothing)$/i;
function normalizeLink(value) {
  if (typeof value !== "string") return value;
  const link = value.trim();
  if (!link || EMPTY_LINK.test(link)) return "";
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(link)) return link;
  return "https://" + link.replace(/^\/+/, "");
}

function validateProfileFields(data) {
  const errors = {};
  const text = (key) => (typeof data[key] === "string" ? data[key].trim() : "");
  const has = (key) => Object.prototype.hasOwnProperty.call(data, key);

  if (has("fullName")) {
    const name = text("fullName");
    if (!name) errors.fullName = "Please enter your full name.";
    else if (name.length < 2 || name.length > 60) errors.fullName = "Full name must be 2 to 60 characters.";
    else if (!/^[\p{L}\p{M}][\p{L}\p{M} .'-]*$/u.test(name) || (name.match(LETTER) || []).length < 2)
      errors.fullName = "Full name can contain only letters, spaces, dots, hyphens and apostrophes.";
  }

  const phone = text("phone");
  if (phone && !isValidPhone(phone))
    errors.phone = "Enter a valid phone number, e.g. 9876543210 or +91 98765 43210.";

  for (const key of ["location", "preferredLocation"]) {
    const value = text(key);
    if (!value) continue;
    if (value.length > 100) errors[key] = "Location must be 100 characters or fewer.";
    else if (!/^[\p{L}\p{M}0-9 ,.'()/-]+$/u.test(value) || !hasEnoughLetters(value))
      errors[key] = "Enter a real place, e.g. Hyderabad, Telangana.";
  }

  for (const [key, label, max] of [["headline", "Headline", 100], ["preferredRole", "Preferred role", 100]]) {
    const value = text(key);
    if (!value) continue;
    if (value.length < 2 || value.length > max) errors[key] = `${label} must be 2 to ${max} characters.`;
    else if (!hasEnoughLetters(value)) errors[key] = `${label} must be words, not only numbers or symbols.`;
  }

  const bio = text("bio");
  if (bio) {
    if (bio.length > 2000) errors.bio = "About me must be 2000 characters or fewer.";
    else if (!hasEnoughLetters(bio, 3)) errors.bio = "About me must be written in words, not only numbers or symbols.";
  }

  const urls = [
    ["portfolioUrl", "", "Enter a full website address starting with https://"],
    ["linkedinUrl", "linkedin.com", "Enter your LinkedIn profile link, e.g. https://www.linkedin.com/in/your-name"],
    ["githubUrl", "github.com", "Enter your GitHub link, e.g. https://github.com/your-name"],
  ];
  for (const [key, host, message] of urls) {
    const value = normalizeLink(text(key));
    if (value && !isValidUrl(value, host)) errors[key] = message;
  }

  return errors;
}

module.exports = { validateProfileFields, normalizeLink };
