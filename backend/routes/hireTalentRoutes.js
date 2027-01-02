// Server-to-server endpoints used by Ventrix Hire to show job seekers to companies
// ("All candidates" in the Hire dashboard). Job seekers who hid their profile
// in Settings > Privacy are left out.
// Every request needs the shared X-Portal-Key header (HIRE_INTEGRATION_KEY).
const express = require("express");
const crypto = require("crypto");

const router = express.Router();

function requireHireKey(req, res, next) {
  const expected = String(process.env.HIRE_INTEGRATION_KEY || "");
  if (expected.length < 32) {
    return res.status(503).json({ success: false, message: "The Hire integration is not configured." });
  }
  const provided = Buffer.from(String(req.get("x-portal-key") || ""));
  const wanted = Buffer.from(expected);
  if (provided.length !== wanted.length || !crypto.timingSafeEqual(provided, wanted)) {
    return res.status(401).json({ success: false, message: "Invalid integration key." });
  }
  next();
}

router.use(requireHireKey);

const MAX_SCAN = 5000;

function skillList(value) {
  if (Array.isArray(value)) {
    return value
      .map((s) => (typeof s === "string" ? s : s?.name || s?.label || ""))
      .map((s) => String(s).trim())
      .filter(Boolean)
      .slice(0, 60);
  }
  if (typeof value === "string") {
    return value.split(/[,\n]/).map((s) => s.trim()).filter(Boolean).slice(0, 60);
  }
  return [];
}

function short(text, max) {
  const value = String(text || "").replace(/\s+/g, " ").trim();
  return value.length > max ? `${value.slice(0, max - 1)}…` : value;
}

// Visible unless the job seeker hid their profile. Job seekers who have not
// filled in a profile yet have no Profile row and are shown too.
const visibleWhere = {
  role: "JOB_SEEKER",
  isActive: true,
  OR: [{ profile: { is: null } }, { profile: { is: { visibleToCompanies: true } } }]
};

// GET /talent?search=&skill=&location=&page=1&limit=24
router.get("/talent", async (req, res) => {
  try {
    const prisma = req.app.locals.prisma;
    const search = String(req.query.search || "").trim().toLowerCase().slice(0, 100);
    const skill = String(req.query.skill || "").trim().toLowerCase().slice(0, 60);
    const location = String(req.query.location || "").trim().toLowerCase().slice(0, 100);
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(60, Math.max(1, parseInt(req.query.limit, 10) || 24));

    const users = await prisma.user.findMany({
      where: visibleWhere,
      orderBy: { updatedAt: "desc" },
      take: MAX_SCAN,
      select: {
        id: true,
        name: true,
        createdAt: true,
        profile: {
          select: {
            headline: true, location: true, skills: true, experience: true,
            preferredRole: true, preferredLocation: true, jobType: true,
            completion: true, updatedAt: true
          }
        },
        profileResume: { select: { id: true } },
        profilePhoto: { select: { id: true } }
      }
    });

    let rows = users.map((u) => ({
      id: u.id,
      name: u.name,
      headline: u.profile?.headline || "",
      location: u.profile?.location || "",
      skills: skillList(u.profile?.skills),
      experience: short(u.profile?.experience, 160),
      preferredRole: u.profile?.preferredRole || "",
      preferredLocation: u.profile?.preferredLocation || "",
      jobType: u.profile?.jobType || "",
      completion: u.profile?.completion || 0,
      hasResume: Boolean(u.profileResume),
      hasPhoto: Boolean(u.profilePhoto),
      joinedAt: u.createdAt,
      updatedAt: u.profile?.updatedAt || u.createdAt
    }));

    if (search) {
      rows = rows.filter((r) =>
        [r.name, r.headline, r.preferredRole, r.location, r.experience, ...r.skills]
          .join(" ").toLowerCase().includes(search));
    }
    if (skill) rows = rows.filter((r) => r.skills.some((s) => s.toLowerCase().includes(skill)));
    if (location) {
      rows = rows.filter((r) => `${r.location} ${r.preferredLocation}`.toLowerCase().includes(location));
    }

    const total = rows.length;
    const items = rows.slice((page - 1) * limit, page * limit);
    return res.json({ success: true, items, total, page, limit });
  } catch (error) {
    console.error("Hire talent list failed:", error);
    return res.status(500).json({ success: false, message: "Could not load candidates." });
  }
});

async function findVisible(prisma, id, select) {
  if (typeof id !== "string" || !/^[a-z0-9]{10,40}$/i.test(id)) return null;
  return prisma.user.findFirst({ where: { id, ...visibleWhere }, select });
}

// GET /talent/:id — full profile
router.get("/talent/:id", async (req, res) => {
  try {
    const prisma = req.app.locals.prisma;
    const u = await findVisible(prisma, req.params.id, {
      id: true, name: true, email: true, createdAt: true,
      profile: true,
      profileResume: { select: { fileName: true, mimeType: true, size: true, uploadedAt: true } },
      profilePhoto: { select: { id: true } }
    });
    if (!u) return res.status(404).json({ success: false, message: "This candidate is not available." });
    const p = u.profile || {};
    return res.json({
      success: true,
      candidate: {
        id: u.id,
        name: u.name,
        email: u.email,
        phone: p.phone || "",
        headline: p.headline || "",
        bio: p.bio || "",
        location: p.location || "",
        skills: skillList(p.skills),
        education: p.education || "",
        experience: p.experience || "",
        linkedinUrl: p.linkedinUrl || "",
        portfolioUrl: p.portfolioUrl || "",
        githubUrl: p.githubUrl || "",
        preferredRole: p.preferredRole || "",
        preferredLocation: p.preferredLocation || "",
        jobType: p.jobType || "",
        completion: p.completion || 0,
        hasPhoto: Boolean(u.profilePhoto),
        resume: u.profileResume
          ? { fileName: u.profileResume.fileName, size: u.profileResume.size, uploadedAt: u.profileResume.uploadedAt }
          : null,
        joinedAt: u.createdAt,
        updatedAt: p.updatedAt || u.createdAt
      }
    });
  } catch (error) {
    console.error("Hire talent profile failed:", error);
    return res.status(500).json({ success: false, message: "Could not load this candidate." });
  }
});

// GET /talent/:id/resume — the resume file
router.get("/talent/:id/resume", async (req, res) => {
  try {
    const prisma = req.app.locals.prisma;
    const u = await findVisible(prisma, req.params.id, {
      profileResume: { select: { fileName: true, mimeType: true, data: true } }
    });
    if (!u?.profileResume) return res.status(404).json({ success: false, message: "No resume found." });
    const r = u.profileResume;
    res.setHeader("Content-Type", r.mimeType || "application/octet-stream");
    res.setHeader("Content-Disposition", `attachment; filename="${String(r.fileName || "resume").replace(/[^\w.\- ]/g, "_")}"`);
    res.setHeader("Cache-Control", "no-store");
    return res.send(Buffer.from(r.data));
  } catch (error) {
    console.error("Hire talent resume failed:", error);
    return res.status(500).json({ success: false, message: "Could not load the resume." });
  }
});

// GET /talent/:id/photo — the profile photo
router.get("/talent/:id/photo", async (req, res) => {
  try {
    const prisma = req.app.locals.prisma;
    const u = await findVisible(prisma, req.params.id, {
      profilePhoto: { select: { mimeType: true, data: true } }
    });
    if (!u?.profilePhoto) return res.status(404).end();
    res.setHeader("Content-Type", u.profilePhoto.mimeType || "image/jpeg");
    res.setHeader("Cache-Control", "private, max-age=3600");
    return res.send(Buffer.from(u.profilePhoto.data));
  } catch (error) {
    console.error("Hire talent photo failed:", error);
    return res.status(500).end();
  }
});

module.exports = router;
