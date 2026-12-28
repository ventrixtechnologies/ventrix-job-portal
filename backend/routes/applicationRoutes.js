const express = require("express");
const path = require("path");
const multer = require("multer");
const hireIntegration = require("../services/hireIntegration");
const {
  authenticateToken,
  authorizeRoles
} = require("../middleware/authMiddleware");

const router = express.Router();

const RESUME_TYPES = {
  ".pdf": ["application/pdf"],
  ".doc": ["application/msword"],
  ".docx": ["application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
  ".txt": ["text/plain"],
};

// When no file is attached, send the resume saved on My profile, if there is one.
async function savedProfileResume(prisma, userId) {
  const resume = await prisma.profileResume.findUnique({ where: { userId } });
  return resume
    ? { buffer: Buffer.from(resume.data), mimetype: resume.mimeType, originalname: resume.fileName, size: resume.size }
    : undefined;
}

// Optional resume file for applications. Kept in memory and passed straight
// to Ventrix Hire; the portal does not store it.
const resumeUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, callback) => {
    const extension = path.extname(file.originalname || "").toLowerCase();
    const allowed = RESUME_TYPES[extension];
    if (!allowed || !allowed.includes(file.mimetype)) {
      const error = new Error("Resume must be a PDF, DOC, DOCX or TXT file.");
      error.status = 400;
      return callback(error);
    }
    callback(null, true);
  },
});

function optionalResume(req, res, next) {
  resumeUpload.single("resume")(req, res, (error) => {
    if (!error) return next();
    const status = error.code === "LIMIT_FILE_SIZE" ? 413 : error.status || 400;
    const message =
      error.code === "LIMIT_FILE_SIZE"
        ? "Resume files must be 5 MB or smaller."
        : error.message;
    return res.status(status).json({ success: false, message });
  });
}

function activeJobFilter() {
  return {
    isActive: true,
    OR: [
      { expiresAt: null },
      { expiresAt: { gt: new Date() } }
    ]
  };
}

const jobInclude = {
  company: {
    select: {
      id: true,
      name: true
    }
  }
};

/* =========================================
   JOB SEEKER: APPLY FOR A JOB
   POST /api/v1/applications
========================================= */

router.post(
  "/",
  authenticateToken,
  authorizeRoles("JOB_SEEKER"),
  optionalResume,
  async (req, res, next) => {
    try {
      const prisma = req.app.locals.prisma;

      const { jobId, coverLetter, resumeUrl } = req.body || {};

      if (typeof jobId !== "string" || !jobId.trim()) {
        return res.status(400).json({
          success: false,
          message: "A valid jobId is required."
        });
      }

      if (
        coverLetter !== undefined &&
        coverLetter !== null &&
        typeof coverLetter !== "string"
      ) {
        return res.status(400).json({
          success: false,
          message: "Cover letter must be text."
        });
      }

      if (
        resumeUrl !== undefined &&
        resumeUrl !== null &&
        typeof resumeUrl !== "string"
      ) {
        return res.status(400).json({
          success: false,
          message: "resumeUrl must be a string."
        });
      }

      const job = await prisma.job.findFirst({
        where: {
          id: jobId.trim(),
          ...activeJobFilter()
        },
        select: {
          id: true,
          externalSource: true,
          externalId: true
        }
      });

      if (!job) {
        return res.status(404).json({
          success: false,
          message: "Job not found or is no longer available."
        });
      }

      const existingApplication = await prisma.application.findUnique({
        where: {
          userId_jobId: {
            userId: req.auth.userId,
            jobId: job.id
          }
        }
      });

      // One active application per job. To apply again, the job seeker must
      // withdraw the earlier application first.
      if (existingApplication && existingApplication.status !== "WITHDRAWN") {
        return res.status(409).json({
          success: false,
          code: "ALREADY_APPLIED",
          message:
            "You have already applied for this job. Withdraw that application from My Applications if you want to apply again.",
          application: existingApplication
        });
      }

      // Jobs from Ventrix Hire: send the application to the company's HR team first.
      let hireApplication = null;
      if (hireIntegration.isHireJob(job)) {
        const user = await prisma.user.findUnique({
          where: { id: req.auth.userId },
          select: { email: true, name: true, profile: true }
        });

        try {
          hireApplication = await hireIntegration.submitApplication({
            job,
            user,
            profile: user?.profile,
            resumeFile:
              req.file ||
              (req.body?.useProfileResume === "false"
                ? undefined
                : await savedProfileResume(prisma, req.auth.userId)),
            consent: ["true", "on", true].includes(req.body?.communicationConsent)
          });
        } catch (error) {
          console.error("Could not send application to Ventrix Hire:", error.message);
          const status = [400, 404, 409, 413].includes(error.status) ? error.status : 502;
          return res.status(status).json({
            success: false,
            message:
              status === 502
                ? "We could not send your application to the company right now. Please try again in a few minutes."
                : error.message
          });
        }
      }

      const applicationData = {
        coverLetter: coverLetter?.trim() || null,
        resumeUrl: resumeUrl?.trim() || null,
        ...(hireApplication
          ? { externalId: hireApplication.externalId, status: hireApplication.status }
          : {})
      };

      // Applying again after a withdrawal reuses the same row (user and job are unique together).
      const application = existingApplication
        ? await prisma.application.update({
            where: { id: existingApplication.id },
            data: {
              ...applicationData,
              status: applicationData.status || "APPLIED",
              appliedAt: new Date()
            },
            include: { job: { include: jobInclude } }
          })
        : await prisma.application.create({
            data: {
              userId: req.auth.userId,
              jobId: job.id,
              ...applicationData
            },
            include: {
              job: {
                include: jobInclude
              }
            }
          });

      return res.status(existingApplication ? 200 : 201).json({
        success: true,
        message: existingApplication
          ? "You have applied for this job again."
          : "Application submitted successfully.",
        application
      });
    } catch (error) {
      // Handle two simultaneous attempts to apply for the same job.
      if (error.code === "P2002") {
        return res.status(409).json({
          success: false,
          message: "You have already applied for this job."
        });
      }

      return next(error);
    }
  }
);

/* =========================================
   JOB SEEKER: VIEW MY APPLICATIONS
   GET /api/v1/applications/me
========================================= */

router.get(
  "/me",
  authenticateToken,
  authorizeRoles("JOB_SEEKER"),
  async (req, res, next) => {
    try {
      const prisma = req.app.locals.prisma;

      // Pick up the latest HR decisions from Ventrix Hire (waits at most 4 seconds).
      if (hireIntegration.isEnabled()) {
        await Promise.race([
          hireIntegration
            .syncApplicationStatuses(prisma, { userId: req.auth.userId })
            .catch((error) => console.error("Hire status sync failed:", error.message)),
          new Promise((resolve) => setTimeout(resolve, 4000))
        ]);
      }

      const applications = await prisma.application.findMany({
        where: {
          userId: req.auth.userId
        },
        include: {
          job: {
            include: jobInclude
          }
        },
        orderBy: {
          appliedAt: "desc"
        }
      });

      return res.json({
        success: true,
        message: "Your applications were retrieved successfully.",
        applications,
        total: applications.length
      });
    } catch (error) {
      return next(error);
    }
  }
);

/* =========================================
   JOB SEEKER: WITHDRAW AN APPLICATION
   PATCH /api/v1/applications/:id/withdraw
========================================= */

router.patch(
  "/:id/withdraw",
  authenticateToken,
  authorizeRoles("JOB_SEEKER"),
  async (req, res, next) => {
    try {
      const prisma = req.app.locals.prisma;

      const application = await prisma.application.findFirst({
        where: {
          id: req.params.id,
          userId: req.auth.userId
        }
      });

      if (!application) {
        return res.status(404).json({
          success: false,
          message: "Application not found."
        });
      }

      if (application.status === "WITHDRAWN") {
        return res.status(409).json({
          success: false,
          message: "This application has already been withdrawn."
        });
      }

      if (
        application.status === "REJECTED" ||
        application.status === "OFFERED"
      ) {
        return res.status(400).json({
          success: false,
          message: "This application cannot be withdrawn in its current status."
        });
      }

      // Tell Ventrix Hire as well, so HR sees the withdrawal.
      if (application.externalId && hireIntegration.isEnabled()) {
        const user = await prisma.user.findUnique({
          where: { id: req.auth.userId },
          select: { email: true }
        });
        try {
          await hireIntegration.withdrawApplication(application, user.email);
        } catch (error) {
          console.error("Could not withdraw application in Ventrix Hire:", error.message);
          if (error.status === 400) {
            return res.status(400).json({ success: false, message: error.message });
          }
          if (error.status !== 404) {
            return res.status(502).json({
              success: false,
              message: "We could not reach the company right now. Please try again in a few minutes."
            });
          }
        }
      }

      const updatedApplication = await prisma.application.update({
        where: {
          id: application.id
        },
        data: {
          status: "WITHDRAWN"
        },
        include: {
          job: {
            include: jobInclude
          }
        }
      });

      return res.json({
        success: true,
        message: "Application withdrawn successfully.",
        application: updatedApplication
      });
    } catch (error) {
      return next(error);
    }
  }
);

module.exports = router;
