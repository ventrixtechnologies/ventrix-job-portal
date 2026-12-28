// Scores how well a job fits a job seeker's profile, from 0 to 100.
//   Skills   up to 60: the job's skills that appear in the profile
//   Role     up to 20: words of the wanted or current role found in the job title
//   Location up to 20: same city or state, or a remote job
// Matching ignores case, spaces and dots, and understands common short
// names, so "React.js", "ReactJS" and "React" count as the same skill.

const ALIASES = {
  js: "javascript",
  es6: "javascript",
  ts: "typescript",
  reactjs: "react",
  reactnative: "reactnative",
  node: "nodejs",
  nodejs: "nodejs",
  expressjs: "express",
  nextjs: "nextjs",
  vuejs: "vue",
  angularjs: "angular",
  py: "python",
  ml: "machinelearning",
  ai: "artificialintelligence",
  dl: "deeplearning",
  nlp: "naturallanguageprocessing",
  ui: "uidesign",
  ux: "uxdesign",
  uiux: "uiuxdesign",
  css3: "css",
  html5: "html",
  postgres: "postgresql",
  mongo: "mongodb",
  k8s: "kubernetes",
  gcp: "googlecloud",
  aws: "aws",
  msexcel: "excel",
  microsoftexcel: "excel",
  powerbi: "powerbi",
  seo: "seo",
  hr: "humanresources",
  qa: "qualityassurance",
};

// Words that say nothing about the role.
const ROLE_STOP = new Set([
  "a", "an", "and", "the", "of", "for", "in", "at", "to", "with",
  "junior", "senior", "sr", "jr", "lead", "intern", "trainee", "fresher", "i", "ii", "iii",
]);

const PLACE_STOP = new Set(["india", "in", "remote", "hybrid", "onsite", "on-site", "office"]);

export function skillKey(value) {
  const key = String(value || "")
    .toLowerCase()
    .replace(/\+/g, "plus")
    .replace(/#/g, "sharp")
    .replace(/[^a-z0-9]/g, "");
  if (!key) return "";
  if (ALIASES[key]) return ALIASES[key];
  // "reactjs" -> "react", "vuejs" -> "vue"; keep "nodejs" and "nextjs" whole.
  if (key.endsWith("js") && key.length > 4 && !["nodejs", "nextjs"].includes(key)) {
    const base = key.slice(0, -2);
    return ALIASES[base] || base;
  }
  return key;
}

function words(value) {
  return String(value || "")
    .toLowerCase()
    .split(/[^a-z0-9+#.]+/)
    .map((word) => word.replace(/^\.+|\.+$/g, ""))
    .filter(Boolean);
}

// Every single word and every pair of neighbouring words, as skill keys,
// so "machine learning" and "power bi" in a job text are found too.
function textKeys(text) {
  const list = words(text);
  const keys = new Set();
  list.forEach((word, i) => {
    keys.add(skillKey(word));
    if (i + 1 < list.length) keys.add(skillKey(word + list[i + 1]));
    if (i + 2 < list.length) keys.add(skillKey(word + list[i + 1] + list[i + 2]));
  });
  keys.delete("");
  return keys;
}

// The job's own skill list: the "Skills:" line jobs from Ventrix Hire carry.
function jobSkillList(job) {
  const line = String(job.requirements || "")
    .split(/\n/)
    .find((row) => /^\s*skills\s*:/i.test(row));
  if (!line) return [];
  return line
    .replace(/^\s*skills\s*:/i, "")
    .split(/[,;|/]/)
    .map((skill) => skill.trim())
    .filter(Boolean);
}

function placeWords(value) {
  return words(String(value || "").replace(/[()]/g, " ")).filter(
    (word) => word.length > 2 && !PLACE_STOP.has(word)
  );
}

export function calculateJobMatch(job, profile = {}) {
  const skills = (Array.isArray(profile.skills) ? profile.skills : [])
    .filter((skill) => typeof skill === "string" && skill.trim());
  const profileKeys = new Map();
  skills.forEach((skill) => {
    const key = skillKey(skill);
    if (key && !profileKeys.has(key)) profileKeys.set(key, skill.trim());
  });

  const jobText = [job.title, job.description, job.requirements].filter(Boolean).join(" ");
  const keysInJob = textKeys(jobText);
  const listed = jobSkillList(job);

  // Skills
  let skillScore = 0;
  let matchedSkills = [];
  if (profileKeys.size) {
    matchedSkills = [...profileKeys]
      .filter(([key]) => keysInJob.has(key))
      .map(([, label]) => label);
    if (matchedSkills.length) {
      // Measure against what the job asks for when it lists its skills,
      // otherwise against a typical job's handful of skills.
      const wanted = listed.length
        ? new Set(listed.map(skillKey).filter(Boolean)).size
        : Math.min(profileKeys.size, 5);
      skillScore = Math.round(60 * Math.min(1, matchedSkills.length / Math.max(1, wanted)));
    }
  }

  // Role
  let roleScore = 0;
  const titleWords = new Set(words(job.title).map(skillKey));
  for (const role of [profile.preferredRole, profile.headline]) {
    const roleWords = words(role).filter((word) => !ROLE_STOP.has(word)).map(skillKey).filter(Boolean);
    if (!roleWords.length) continue;
    const hits = roleWords.filter((word) => titleWords.has(word)).length;
    roleScore = Math.max(roleScore, Math.round(20 * (hits / roleWords.length)));
  }

  // Location
  let locationScore = 0;
  const isRemote = /remote/i.test(`${job.workMode || ""} ${job.location || ""} ${job.jobType || ""}`);
  const jobPlaces = new Set(placeWords(job.location));
  for (const place of [profile.preferredLocation, profile.location]) {
    const mine = placeWords(place);
    if (!mine.length) continue;
    if (mine.some((word) => jobPlaces.has(word))) {
      // The first word is usually the city; a state-only match counts less.
      locationScore = Math.max(locationScore, jobPlaces.has(mine[0]) ? 20 : 12);
    } else if (/remote/i.test(place)) {
      locationScore = Math.max(locationScore, isRemote ? 20 : 0);
    }
  }
  if (isRemote) locationScore = Math.max(locationScore, 15);

  return {
    score: Math.min(100, skillScore + roleScore + locationScore),
    matchedSkills,
    hasSkills: profileKeys.size > 0,
  };
}
