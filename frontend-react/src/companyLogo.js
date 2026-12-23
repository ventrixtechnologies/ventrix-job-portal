// Company logos on job cards. Jobs from Ventrix Hire carry companyLogoUrl;
// without one (or if the image fails to load) the first letter is shown.

export function companyLogoUrl(job) {
  const url = String(job?.companyLogoUrl || "");
  try {
    const parsed = new URL(url);
    if (parsed.protocol === "https:" || parsed.hostname === "localhost") return parsed.toString();
  } catch {
    // not a URL
  }
  return "";
}

// Puts the logo inside a badge element (e.g. .company-logo), or the fallback letter.
export function fillCompanyLogo(element, job, fallbackText) {
  if (!element) return;
  const url = companyLogoUrl(job);
  element.textContent = fallbackText;
  if (!url) return;

  const img = document.createElement("img");
  img.src = url;
  img.alt = "";
  img.decoding = "async";
  img.style.cssText = "width:100%;height:100%;object-fit:contain;display:block;padding:4px;box-sizing:border-box";
  img.addEventListener("load", () => {
    element.textContent = "";
    element.style.background = "#fff";
    element.style.border = "1px solid #e5e7eb";
    element.style.overflow = "hidden";
    element.appendChild(img);
  });
  // On error the letter simply stays.
}
