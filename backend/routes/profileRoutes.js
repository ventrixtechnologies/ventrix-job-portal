
const express = require("express");
const { validateProfileFields, normalizeLink } = require("../services/profileValidation");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const pdfParse = require("pdf-parse");
const mammoth = require("mammoth");
const { extractSkillsFromText, mergeSkills } = require("../services/resumeSkills");

const {
  authenticateToken,
  authorizeRoles
} = require("../middleware/authMiddleware");

const router = express.Router();

router.use(
  authenticateToken,
  authorizeRoles("JOB_SEEKER")
);

// Old photos were saved on the server's disk, which is wiped whenever the
// server restarts. New photos are stored in the database instead.
const uploadDirectory = path.join(
  __dirname,
  "..",
  "uploads",
  "profile-photos"
);

const allowedMimeTypes = [
  "image/jpeg",
  "image/png",
  "image/webp"
];

const storage = multer.memoryStorage();

// Checks the file really is a JPG, PNG or WEBP image.
function imageTypeOf(buffer) {
  if (!buffer || buffer.length < 12) return null;
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return "image/jpeg";
  if (buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (buffer.subarray(0, 4).toString("latin1") === "RIFF" && buffer.subarray(8, 12).toString("latin1") === "WEBP") return "image/webp";
  return null;
}

const photoUpload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1
  },
  fileFilter: (req, file, callback) => {
    // Phones sometimes send a generic type; the real type is checked after upload.
    if (!allowedMimeTypes.includes(file.mimetype) && !/^(image\/|application\/octet-stream$)/.test(file.mimetype || "")) {
      return callback(
        new Error("Only JPG, PNG and WEBP images are allowed.")
      );
    }

    callback(null, true);
  }
});

function handlePhotoUpload(req, res, next) {
  photoUpload.single("profilePhoto")(req, res, (error) => {
    if (error) {
      const message =
        error.code === "LIMIT_FILE_SIZE"
          ? "Image must be smaller than 5 MB."
          : error.message;

      return res.status(400).json({
        success: false,
        message
      });
    }

    next();
  });
}

// Resume on My profile: PDF or DOCX, up to 5 MB, stored privately in the database.
const { normalizeResumeFile } = require("../services/resumeFile");
const RESUME_TYPES = {
  ".pdf": "application/pdf",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
};

const resumeUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
});

function handleResumeUpload(req, res, next) {
  resumeUpload.single("resumeFile")(req, res, (error) => {
    if (error) {
      return res.status(400).json({
        success: false,
        message:
          error.code === "LIMIT_FILE_SIZE"
            ? "Resume must be smaller than 5 MB."
            : error.message
      });
    }
    // Phones can send a generic file type or a name with no extension, so
    // the type is read from the file itself.
    if (req.file) {
      const file = normalizeResumeFile(req.file);
      const extension = file && path.extname(file.originalname).toLowerCase();
      if (!file || !RESUME_TYPES[extension]) {
        return res.status(400).json({
          success: false,
          message: "Please upload your resume as a PDF or Word (.docx) file."
        });
      }
      req.file = file;
    }
    next();
  });
}

async function readResumeText(file) {
  const extension = path.extname(file.originalname || "").toLowerCase();
  if (extension === ".pdf") {
    if (file.buffer.subarray(0, 5).toString() !== "%PDF-") {
      throw Object.assign(new Error("This file is not a valid PDF."), { status: 400 });
    }
  } else if (file.buffer.subarray(0, 2).toString() !== "PK") {
    throw Object.assign(new Error("This file is not a valid Word (.docx) document."), { status: 400 });
  }
  // Some files open fine but their text can't be read. The resume is still
  // saved; the person just adds their skills by hand.
  try {
    const text = extension === ".pdf"
      ? (await pdfParse(file.buffer)).text
      : (await mammoth.extractRawText({ buffer: file.buffer })).value;
    return (text || "").trim();
  } catch (error) {
    console.warn("Could not read resume text:", error.message);
    return "";
  }
}

function resumeInfo(resume) {
  return resume
    ? {
        fileName: resume.fileName,
        size: resume.size,
        uploadedAt: resume.uploadedAt
      }
    : null;
}

const RESUME_PATH = "/api/v1/profile/resume";

const editableFields = [
  "fullName",
  "phone",
  "location",
  "headline",
  "bio",
  "skills",
  "education",
  "experience",
  "resumeUrl",
  "linkedinUrl",
  "portfolioUrl",
  "profilePicture",
  "preferredRole",
  "preferredLocation",
  "jobType",
  "githubUrl"
];

const profileFields = editableFields.filter(
  (field) => field !== "fullName"
);

const stringLimits = {
  fullName: 150,
  phone: 30,
  location: 150,
  headline: 200,
  bio: 5000,
  education: 5000,
  experience: 10000,
  resumeUrl: 2048,
  linkedinUrl: 2048,
  portfolioUrl: 2048,
  profilePicture: 2048,
  preferredRole: 150,
  preferredLocation: 150,
  jobType: 30,
  githubUrl: 2048
};

// GET /api/v1/profile/visibility
// Whether companies on Ventrix Hire can find this job seeker's profile and resume.
router.get("/visibility", async (req, res) => {
  try {
    const prisma = req.app.locals.prisma;
    const profile = await prisma.profile.findUnique({
      where: { userId: req.auth.userId },
      select: { visibleToCompanies: true, visibleToCompaniesAt: true }
    });
    return res.json({
      success: true,
      // No profile row yet means the default, which is visible.
      visibleToCompanies: profile ? Boolean(profile.visibleToCompanies) : true,
      since: profile?.visibleToCompaniesAt || null
    });
  } catch (error) {
    console.error("Get profile visibility failed:", error);
    return res.status(500).json({ success: false, message: "Unable to load this setting right now." });
  }
});

// PUT /api/v1/profile/visibility  { visibleToCompanies: true | false }
router.put("/visibility", async (req, res) => {
  try {
    const prisma = req.app.locals.prisma;
    const value = req.body?.visibleToCompanies;
    if (typeof value !== "boolean") {
      return res.status(400).json({ success: false, message: "visibleToCompanies must be true or false." });
    }
    const data = { visibleToCompanies: value, visibleToCompaniesAt: value ? new Date() : null };
    const profile = await prisma.profile.upsert({
      where: { userId: req.auth.userId },
      create: { userId: req.auth.userId, ...data },
      update: data,
      select: { visibleToCompanies: true, visibleToCompaniesAt: true }
    });
    return res.json({
      success: true,
      message: value
        ? "Companies on Ventrix Hire can now find your profile and resume."
        : "Your profile is now hidden from companies on Ventrix Hire.",
      visibleToCompanies: profile.visibleToCompanies,
      since: profile.visibleToCompaniesAt
    });
  } catch (error) {
    console.error("Update profile visibility failed:", error);
    return res.status(500).json({ success: false, message: "Unable to save this setting right now." });
  }
});

// GET /api/v1/profile/me
router.get("/me", async (req, res) => {
  try {
    const prisma = req.app.locals.prisma;

    const [user, profile] = await Promise.all([
      prisma.user.findUnique({
        where: {
          id: req.auth.userId
        },
        select: {
          name: true
        }
      }),

      prisma.profile.findUnique({
        where: {
          userId: req.auth.userId
        }
      })
    ]);

    const resume = await prisma.profileResume.findUnique({
      where: { userId: req.auth.userId },
      select: { fileName: true, size: true, uploadedAt: true }
    });

    return res.status(200).json({
      success: true,
      message: "Profile retrieved successfully.",
      profile: {
        ...(profile || {}),
        fullName: user?.name || "",
        resume: resumeInfo(resume)
      }
    });

  } catch (error) {
    console.error("Get profile failed:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve your profile right now."
    });
  }
});

// POST /api/v1/profile/photo
router.post("/photo", handlePhotoUpload, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a profile photo."
      });
    }

    const mimeType = imageTypeOf(req.file.buffer);
    if (!mimeType) {
      return res.status(400).json({
        success: false,
        message: "Only JPG, PNG and WEBP images are allowed."
      });
    }

    const prisma = req.app.locals.prisma;
    const userId = req.auth.userId;

    await prisma.profilePhoto.upsert({
      where: { userId },
      create: { userId, mimeType, size: req.file.size, data: req.file.buffer },
      update: { mimeType, size: req.file.size, data: req.file.buffer }
    });

    // "v" changes with every upload so browsers show the new photo at once.
    const photoUrl = `/api/v1/profile-photos/${encodeURIComponent(userId)}?v=${Date.now()}`;

    const existingProfile = await prisma.profile.findUnique({ where: { userId } });
    const profile = await prisma.profile.upsert({
      where: { userId },
      create: { userId, profilePicture: photoUrl },
      update: { profilePicture: photoUrl }
    });

    // Remove an old photo file from disk, if one is still there.
    const oldPhoto = existingProfile?.profilePicture;
    if (oldPhoto && oldPhoto.startsWith("/uploads/profile-photos/")) {
      fs.unlink(path.join(uploadDirectory, path.basename(oldPhoto)), () => {});
    }

    return res.status(200).json({
      success: true,
      message: "Profile photo uploaded successfully.",
      profilePicture: profile.profilePicture,
      profile
    });
  } catch (error) {
    console.error("Profile photo upload failed:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to upload your profile photo right now."
    });
  }
});

// POST /api/v1/profile/resume
// Saves the resume and adds the skills found in it to the profile.
router.post("/resume", handleResumeUpload, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please choose your resume file."
      });
    }

    let text;
    try {
      text = await readResumeText(req.file);
    } catch (error) {
      return res.status(400).json({ success: false, message: error.message });
    }

    const prisma = req.app.locals.prisma;
    const userId = req.auth.userId;
    const extension = path.extname(req.file.originalname).toLowerCase();
    const fileName = path.basename(req.file.originalname).slice(-200);

    const resume = await prisma.profileResume.upsert({
      where: { userId },
      create: {
        userId,
        fileName,
        mimeType: RESUME_TYPES[extension],
        size: req.file.size,
        data: req.file.buffer
      },
      update: {
        fileName,
        mimeType: RESUME_TYPES[extension],
        size: req.file.size,
        data: req.file.buffer,
        uploadedAt: new Date()
      },
      select: { fileName: true, size: true, uploadedAt: true }
    });

    const existing = await prisma.profile.findUnique({ where: { userId } });
    const found = text ? extractSkillsFromText(text) : [];
    const { skills, added } = mergeSkills(existing?.skills, found);

    const profile = await prisma.profile.upsert({
      where: { userId },
      create: { userId, skills, resumeUrl: RESUME_PATH },
      update: { skills, resumeUrl: RESUME_PATH }
    });

    let message;
    if (!text) {
      message = "Resume saved. We could not read the text in this file (it may be a scanned image), so please add your skills by hand.";
    } else if (added.length) {
      message = `Resume saved. Added ${added.length} skill${added.length === 1 ? "" : "s"} from your resume.`;
    } else if (found.length) {
      message = "Resume saved. Your profile already has the skills we found in it.";
    } else {
      message = "Resume saved. We could not spot any skills in it, so please add them by hand.";
    }

    return res.status(200).json({
      success: true,
      message,
      resume: resumeInfo(resume),
      addedSkills: added,
      skills: profile.skills
    });
  } catch (error) {
    console.error("Profile resume upload failed:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to save your resume right now."
    });
  }
});

// GET /api/v1/profile/resume (download your own resume)
router.get("/resume", async (req, res) => {
  try {
    const resume = await req.app.locals.prisma.profileResume.findUnique({
      where: { userId: req.auth.userId }
    });
    if (!resume) {
      return res.status(404).json({ success: false, message: "You have not uploaded a resume yet." });
    }
    const safeName = resume.fileName.replace(/[^\w.\- ]+/g, "_");
    res.setHeader("Content-Type", resume.mimeType);
    res.setHeader("Content-Length", resume.size);
    res.setHeader("Content-Disposition", `attachment; filename="${safeName}"`);
    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");
    return res.end(Buffer.from(resume.data));
  } catch (error) {
    console.error("Profile resume download failed:", error);
    return res.status(500).json({ success: false, message: "Unable to download your resume right now." });
  }
});

// DELETE /api/v1/profile/resume
// The resume is required on the profile, so it can be replaced but not removed.
router.delete("/resume", (req, res) => {
  return res.status(400).json({
    success: false,
    message: "Your resume is required. Use Replace resume to upload a new one."
  });
});

// DELETE /api/v1/profile/photo (back to initials)
router.delete("/photo", async (req, res) => {
  try {
    const prisma = req.app.locals.prisma;
    const existing = await prisma.profile.findUnique({
      where: { userId: req.auth.userId },
      select: { profilePicture: true }
    });

    if (existing?.profilePicture) {
      await prisma.profile.update({
        where: { userId: req.auth.userId },
        data: { profilePicture: null }
      });

      await prisma.profilePhoto.deleteMany({ where: { userId: req.auth.userId } });

      const oldPhoto = existing.profilePicture;
      if (oldPhoto.startsWith("/uploads/profile-photos/")) {
        const oldPath = path.join(uploadDirectory, path.basename(oldPhoto));
        fs.unlink(oldPath, () => {});
      }
    }

    return res.status(200).json({
      success: true,
      message: "Profile photo removed.",
      profilePicture: null
    });
  } catch (error) {
    console.error("Profile photo removal failed:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to remove your profile photo right now."
    });
  }
});

// PUT /api/v1/profile/me
router.put("/me", async (req, res) => {
  try {
    const prisma = req.app.locals.prisma;
    const body = req.body;

    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide profile data."
      });
    }

    // A resume is required before the profile can be saved.
    const hasResume = await prisma.profileResume.findUnique({
      where: { userId: req.auth.userId },
      select: { id: true }
    });
    if (!hasResume) {
      return res.status(400).json({
        success: false,
        message: "Please upload your resume before saving your profile."
      });
    }

    const unknownFields = Object.keys(body).filter(
      (field) => !editableFields.includes(field)
    );

    if (unknownFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: "One or more profile fields are not editable.",
        fields: unknownFields
      });
    }

    for (const key of ["portfolioUrl", "linkedinUrl", "githubUrl"]) {
      if (typeof body[key] === "string") body[key] = normalizeLink(body[key]);
    }

    const fieldErrors = validateProfileFields(body);
    const invalidFields = Object.keys(fieldErrors);

    if (invalidFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: fieldErrors[invalidFields[0]],
        errors: fieldErrors
      });
    }

    const data = {};
    let fullName;

    if (Object.prototype.hasOwnProperty.call(body, "fullName")) {
      if (typeof body.fullName !== "string") {
        return res.status(400).json({
          success: false,
          message: "fullName must be a string."
        });
      }

      fullName = body.fullName.trim();

      if (
        fullName.length === 0 ||
        fullName.length > stringLimits.fullName
      ) {
        return res.status(400).json({
          success: false,
          message: "Name must contain between 1 and 150 characters."
        });
      }
    }

    for (const field of profileFields) {
      if (!Object.prototype.hasOwnProperty.call(body, field)) {
        continue;
      }

      const value = body[field];

      if (field === "skills") {
        if (
          value !== null &&
          (
            !Array.isArray(value) ||
            value.length > 100 ||
            !value.every(
              (skill) =>
                typeof skill === "string" &&
                skill.trim().length > 0 &&
                skill.trim().length <= 100
            )
          )
        ) {
          return res.status(400).json({
            success: false,
            message: "Skills must be an array of up to 100 non-empty strings."
          });
        }

        data.skills =
          value === null
            ? null
            : [...new Set(value.map((skill) => skill.trim()))];

        continue;
      }

      if (value !== null && typeof value !== "string") {
        return res.status(400).json({
          success: false,
          message: `${field} must be a string or null.`
        });
      }

      if (
        typeof value === "string" &&
        value.trim().length > stringLimits[field]
      ) {
        return res.status(400).json({
          success: false,
          message: `${field} exceeds its maximum length of ${stringLimits[field]} characters.`
        });
      }

      data[field] =
        typeof value === "string"
          ? value.trim()
          : null;
    }

    const userId = req.auth.userId;

    const existingProfile = await prisma.profile.findUnique({
      where: {
        userId
      }
    });

    const merged = {
      ...(existingProfile || {}),
      ...data
    };

    const completionFields = [
      "phone",
      "location",
      "headline",
      "bio",
      "skills",
      "education",
      "experience",
      "resumeUrl",
      "linkedinUrl",
      "portfolioUrl",
      "profilePicture"
    ];

    const completedCount = completionFields.filter((field) => {
      const value = merged[field];

      if (field === "skills") {
        return Array.isArray(value) && value.length > 0;
      }

      return (
        typeof value === "string" &&
        value.trim().length > 0
      );
    }).length;

    data.completion = Math.round(
      (completedCount / completionFields.length) * 100
    );

    // Save the User name and Profile details together.
    const result = await prisma.$transaction(async (tx) => {
      if (fullName !== undefined) {
        await tx.user.update({
          where: {
            id: userId
          },
          data: {
            name: fullName
          }
        });
      }

      const profile = await tx.profile.upsert({
        where: {
          userId
        },

        create: {
          userId,
          ...data
        },

        update: data
      });

      const user = await tx.user.findUnique({
        where: {
          id: userId
        },
        select: {
          name: true
        }
      });

      return {
        ...profile,
        fullName: user?.name || ""
      };
    });

    return res.status(200).json({
      success: true,
      message: "Profile saved successfully.",
      profile: result
    });

  } catch (error) {
    console.error("Save profile failed:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to save your profile right now."
    });
  }
});

module.exports = router;
