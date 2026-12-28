// Reads skills out of a resume's text, without AI, so it is quick and
// never makes skills up. Two sources:
// 1. the resume's own "Skills" section, item by item;
// 2. well-known skills mentioned anywhere in the resume.

// Same list as the skill suggestions on My profile
// (frontend-react/src/suggest/suggestions.js).
const KNOWN_SKILLS = ["JavaScript", "TypeScript", "HTML", "CSS", "React", "React Native", "Next.js", "Angular", "Vue.js", "Node.js", "Express", "Python", "Django", "Flask", "FastAPI", "Java", "Spring Boot", "C", "C++", "C#", ".NET", "PHP", "Laravel", "Ruby", "Go", "Kotlin", "Swift", "Dart", "Flutter", "Android", "iOS", "Tailwind CSS", "Bootstrap", "Redux", "jQuery", "REST APIs", "GraphQL", "WordPress", "SQL", "MySQL", "PostgreSQL", "MongoDB", "Firebase", "Redis", "Oracle", "Excel", "Power BI", "Tableau", "Data Analysis", "Data Visualization", "Statistics", "Machine Learning", "Deep Learning", "Natural Language Processing", "TensorFlow", "PyTorch", "Pandas", "NumPy", "Generative AI", "AWS", "Azure", "Google Cloud", "Docker", "Kubernetes", "Linux", "Git", "GitHub", "CI/CD", "Jenkins", "Cybersecurity", "Networking", "Testing", "Selenium", "Manual Testing", "Automation Testing", "Jest", "Figma", "Adobe XD", "Photoshop", "Illustrator", "Canva", "UI Design", "UX Design", "Video Editing", "Product Management", "Agile", "Scrum", "Jira", "Digital Marketing", "SEO", "Social Media Marketing", "Content Writing", "Copywriting", "Google Ads", "Email Marketing", "Sales", "Business Development", "Lead Generation", "Customer Service", "Communication", "Teamwork", "Leadership", "Problem Solving", "Time Management", "Presentation", "Recruitment", "HR Operations", "Payroll", "Tally", "Accounting", "GST", "Financial Analysis", "AutoCAD", "SolidWorks", "MATLAB", "Project Management", "MS Office"];

// Other ways people write the same skill.
const ALIASES = {
  js: "JavaScript", "java script": "JavaScript", es6: "JavaScript", ts: "TypeScript",
  reactjs: "React", "react.js": "React", "react js": "React",
  nodejs: "Node.js", node: "Node.js", "node js": "Node.js",
  expressjs: "Express", "express.js": "Express", nextjs: "Next.js", "next js": "Next.js",
  vuejs: "Vue.js", vue: "Vue.js", angularjs: "Angular", "angular js": "Angular",
  html5: "HTML", css3: "CSS", tailwind: "Tailwind CSS", tailwindcss: "Tailwind CSS",
  "rest api": "REST APIs", "restful apis": "REST APIs", "restful api": "REST APIs",
  mongo: "MongoDB", postgres: "PostgreSQL", "ms excel": "Excel", "microsoft excel": "Excel",
  "advanced excel": "Excel", powerbi: "Power BI", "power-bi": "Power BI",
  ml: "Machine Learning", dl: "Deep Learning", nlp: "Natural Language Processing",
  genai: "Generative AI", "gen ai": "Generative AI", gcp: "Google Cloud",
  "amazon web services": "AWS", "microsoft azure": "Azure", k8s: "Kubernetes",
  golang: "Go", "c plus plus": "C++", cpp: "C++", "c sharp": "C#", dotnet: ".NET", "asp.net": ".NET",
  "adobe photoshop": "Photoshop", "adobe illustrator": "Illustrator", "ui/ux": "UI Design",
  "ui ux": "UI Design", "ux research": "UX Design", "tally erp": "Tally", "tally prime": "Tally",
  "ms office": "MS Office", "microsoft office": "MS Office", "seo optimization": "SEO",
  "search engine optimization": "SEO", "smm": "Social Media Marketing", github: "GitHub"
};

// Short or everyday words that are only trusted inside a Skills section.
const SECTION_ONLY = new Set([
  "c", "go", "r", "swift", "dart", "ruby", "testing", "networking", "sales", "leadership",
  "communication", "teamwork", "presentation", "accounting", "statistics", "agile",
  "problem solving", "time management", "customer service", "recruitment", "payroll",
  "gst", "trainer", "android", "ios", "linux", "git"
]);

const SECTION_HEADINGS =
  /^(professional |work )?(experience|history)|^education|^academic|^projects?|^certifications?|^courses|^achievements?|^awards|^languages? known|^hobbies|^interests|^summary|^objective|^career objective|^profile|^about|^internships?|^declaration|^personal|^contact|^references|^strengths|^extra|^activities|^publications/i;

const MAX_ADDED = 30;

function keyOf(skill) {
  return String(skill)
    .toLowerCase()
    .replace(/[\s._-]+/g, "")
    .replace(/js$/, "");
}

const canonical = new Map();
for (const skill of KNOWN_SKILLS) canonical.set(skill.toLowerCase(), skill);
for (const [alias, skill] of Object.entries(ALIASES)) canonical.set(alias, skill);

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Matches a term on its own, so "Java" does not match inside "JavaScript"
// and "C" does not match "C++".
function termPattern(term) {
  return new RegExp(`(^|[^a-z0-9+#.])${escapeRegex(term)}(?![a-z0-9+#]|\\.[a-z0-9])`, "i");
}
const patterns = [...canonical.keys()]
  .filter((term) => !SECTION_ONLY.has(term) && term.length > 1)
  .map((term) => [term, termPattern(term)]);

function tidyItem(raw) {
  let item = raw
    .replace(/^[\s\-–—*•·▪●○◦►➢✓✔:]+/, "")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/[.;:]+$/, "");
  item = item.replace(/\s*\((basic|intermediate|advanced|beginner|expert)\)$/i, "");
  return item;
}

function looksLikeSkill(item) {
  if (item.length < 1 || item.length > 40) return false;
  if (item.split(" ").length > 4) return false;
  if (!/[a-z]/i.test(item)) return false;
  if (/\b(i|my|we|our|was|were|have|has|years?|responsible)\b/i.test(item)) return false;
  if (/@|https?:|www\./i.test(item)) return false;
  return true;
}

function niceCase(item) {
  return canonical.get(item.toLowerCase()) ||
    (item === item.toLowerCase() ? item.replace(/\b[a-z]/g, (c) => c.toUpperCase()) : item);
}

// Lines under a heading that says "skill", until the next heading.
function skillsSectionItems(text) {
  const lines = text.split(/\r?\n/);
  const items = [];
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i].trim();
    const inline = line.match(/^[A-Za-z &/]{0,30}skills?[A-Za-z &/]{0,20}\s*[:\-–]\s*(.+)$/i);
    let block = [];
    if (inline) {
      block = [inline[1]];
    } else if (/skill|technolog|tools/i.test(line) && line.length <= 40 && !/[,.;]/.test(line.replace(/[:.]$/, ""))) {
      for (let j = i + 1; j < lines.length && j <= i + 25; j += 1) {
        const next = lines[j].trim();
        if (!next) continue;
        if (SECTION_HEADINGS.test(next) && next.length <= 40) break;
        block.push(next);
      }
    } else {
      continue;
    }
    for (const blockLine of block) {
      // "Frontend: React, HTML" or "Languages - Java, C" keeps the part after the label.
      const line = blockLine.replace(/^[A-Za-z /&]{2,30}?\s*(:|\s[-–]\s)\s*(?=\S)/, "");
      for (const part of line.split(/[,|;•·▪●○◦►➢✓✔\t]+|\s{2,}|\s[-–&]\s|\sand\s/)) {
        const item = tidyItem(part);
        if (looksLikeSkill(item)) items.push(niceCase(item));
      }
    }
  }
  return items;
}

function mentionedSkills(text) {
  const found = [];
  for (const [term, pattern] of patterns) {
    if (pattern.test(text)) found.push(canonical.get(term));
  }
  return found;
}

function extractSkillsFromText(text) {
  const seen = new Set();
  const skills = [];
  for (const skill of [...skillsSectionItems(text), ...mentionedSkills(text)]) {
    const key = keyOf(skill);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    skills.push(skill);
    if (skills.length >= MAX_ADDED) break;
  }
  return skills;
}

// Adds new skills after the ones the person already has. Never removes any.
function mergeSkills(current, found, limit = 100) {
  const merged = Array.isArray(current) ? current.filter((s) => typeof s === "string" && s.trim()) : [];
  const keys = new Set(merged.map(keyOf));
  const added = [];
  for (const skill of found) {
    if (merged.length >= limit) break;
    const key = keyOf(skill);
    if (keys.has(key)) continue;
    keys.add(key);
    merged.push(skill);
    added.push(skill);
  }
  return { skills: merged, added };
}

module.exports = { extractSkillsFromText, mergeSkills };
