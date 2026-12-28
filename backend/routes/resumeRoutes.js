const express = require("express");
const { checkMeaningfulText } = require("../services/inputQuality");
const OpenAI = require("openai");
const multer = require("multer");
const pdfParse = require("pdf-parse");
const mammoth = require("mammoth");

const { authenticateToken } = require("../middleware/authMiddleware");
const { extractSkillsFromText } = require("../services/resumeSkills");

const router = express.Router();

// All resume endpoints require authentication.
router.use(authenticateToken);

// Groq AI configuration.
const groq = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1"
});

const GROQ_MODEL =
  process.env.GROQ_MODEL || "openai/gpt-oss-20b";

const MAX_RESUME_TEXT = 30000;
const MAX_UPLOAD_SIZE = 5 * 1024 * 1024;

const allowedTemplates = [
  "professional",
  "modern",
  "minimal",
  "fresher"
];

// Multer configuration.
const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: MAX_UPLOAD_SIZE,
    files: 1
  },

  fileFilter(req, file, callback) {
    const name = (file.originalname || "").toLowerCase();

    const validPdf = name.endsWith(".pdf");

    const validDocx = name.endsWith(".docx");

    if (!validPdf && !validDocx) {
      return callback(
        new Error("Only PDF and DOCX resume files are supported.")
      );
    }

    callback(null, true);
  }
});

// Helper functions.

function isPlainObject(value) {
  return (
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value)
  );
}

function getPrisma(req) {
  return req.app.locals.prisma;
}

function requireGroq(res) {
  if (process.env.GROQ_API_KEY) {
    return false;
  }

  res.status(503).json({
    success: false,
    message: "AI resume services are not configured."
  });

  return true;
}

function handleAiError(error, res, action) {
  console.error(`${action} failed:`, error.message);

  if (error.status === 401) {
    return res.status(502).json({
      success: false,
      message: "The AI provider rejected the configured API key."
    });
  }

  if (error.status === 429) {
    return res.status(503).json({
      success: false,
      message: "AI service is busy or its usage limit has been reached. Please try again later."
    });
  }

  return res.status(500).json({
    success: false,
    message: `Unable to ${action.toLowerCase()} right now.`
  });
}

// Handle uploaded resume files.
function uploadSingleResume(req, res, next) {
  upload.single("resumeFile")(req, res, (error) => {
    if (!error) {
      return next();
    }

    const status =
      error instanceof multer.MulterError
        ? error.code === "LIMIT_FILE_SIZE"
          ? 413
          : 400
        : 400;

    return res.status(status).json({
      success: false,
      message: error.message || "Unable to process uploaded file."
    });
  });
}

// Extract text from PDF, DOCX or pasted resume text.
// "useProfileResume" uses the resume saved on My profile instead of an upload.
async function attachProfileResume(req) {
  if (req.file || String(req.body?.useProfileResume) !== "true") return;
  const saved = await getPrisma(req).profileResume.findUnique({
    where: { userId: req.auth.userId }
  });
  if (!saved) {
    throw new Error("No resume is saved on your profile yet. Please upload one.");
  }
  req.file = {
    originalname: saved.fileName,
    mimetype: saved.mimeType,
    size: saved.size,
    buffer: Buffer.from(saved.data)
  };
}

async function extractResumeText(req) {
  await attachProfileResume(req);

  if (!req.file) {
    return typeof req.body.resumeText === "string"
      ? req.body.resumeText.trim()
      : "";
  }

  const fileName =
    (req.file.originalname || "").toLowerCase();

  if (fileName.endsWith(".pdf")) {
    if (
      req.file.buffer.subarray(0, 5).toString() !== "%PDF-"
    ) {
      throw new Error("The uploaded file is not a valid PDF.");
    }

    const result = await pdfParse(req.file.buffer);

    return (result.text || "").trim();
  }

  if (fileName.endsWith(".docx")) {
    if (
      req.file.buffer.subarray(0, 2).toString() !== "PK"
    ) {
      throw new Error("The uploaded file is not a valid DOCX document.");
    }

    const result = await mammoth.extractRawText({
      buffer: req.file.buffer
    });

    return (result.value || "").trim();
  }

  throw new Error("Only PDF and DOCX files are supported.");
}

// Validate extracted resume text.
function validateResumeText(text) {
  if (!text) {
    return "Please upload a PDF/DOCX resume or paste your resume text.";
  }

  if (text.length > MAX_RESUME_TEXT) {
    return "Resume text is too long. Maximum allowed length is 30,000 characters.";
  }

  if (text.length < 80) {
    return "Not enough resume text could be extracted. Please check your file or paste your resume text.";
  }

  return null;
}

// Standard AI-generated resume structure.
function resumeJsonInstructions() {
  return `
Return ONLY valid JSON with this structure:

{
  "personalInfo": {
    "fullName": "",
    "email": "",
    "phone": "",
    "location": "",
    "linkedin": "",
    "portfolio": "",
    "github": ""
  },
  "targetRole": "",
  "professionalSummary": "",
  "skills": [],
  "education": [
    {
      "qualification": "",
      "institution": "",
      "location": "",
      "startDate": "",
      "endDate": "",
      "grade": ""
    }
  ],
  "experience": [
    {
      "jobTitle": "",
      "company": "",
      "location": "",
      "startDate": "",
      "endDate": "",
      "description": []
    }
  ],
  "projects": [
    {
      "name": "",
      "technologies": [],
      "description": [],
      "link": ""
    }
  ],
  "certifications": [],
  "achievements": []
}

Use empty arrays when information is unavailable.
Use empty strings for unavailable scalar values.
Do not return Markdown fences or explanatory text.
`;
}

function validResumeContent(content) {
  return (
    isPlainObject(content) &&
    isPlainObject(content.personalInfo) &&
    typeof content.professionalSummary === "string" &&
    Array.isArray(content.skills) &&
    Array.isArray(content.education) &&
    Array.isArray(content.experience) &&
    Array.isArray(content.projects) &&
    Array.isArray(content.certifications) &&
    Array.isArray(content.achievements)
  );
}

// ======================================================
// 1. GENERATE RESUME
// POST /api/v1/resumes/generate
// Existing structured resume builder.
// ======================================================

router.post("/generate", async (req, res) => {
  try {
    if (requireGroq(res)) return;

    const {
      title,
      targetRole,
      targetIndustry,
      template,
      resumeData
    } = req.body;

    if (
      typeof targetRole !== "string" ||
      !targetRole.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a target job role."
      });
    }

    if (!isPlainObject(resumeData)) {
      return res.status(400).json({
        success: false,
        message: "Please provide your resume information."
      });
    }

    if (
      JSON.stringify(resumeData).length >
      MAX_RESUME_TEXT
    ) {
      return res.status(400).json({
        success: false,
        message: "Resume information is too long."
      });
    }

    const selectedTemplate =
      allowedTemplates.includes(template)
        ? template
        : "professional";

    const selectedTitle =
      typeof title === "string" && title.trim()
        ? title.trim().slice(0, 120)
        : "My Resume";

    const selectedIndustry =
      typeof targetIndustry === "string"
        ? targetIndustry.trim().slice(0, 120)
        : "";

    const completion =
      await groq.chat.completions.create({
        model: GROQ_MODEL,
        temperature: 0.3,

        response_format: {
          type: "json_object"
        },

        messages: [
          {
            role: "system",
            content: `
You are a professional ATS-friendly resume writer.

Use ONLY information supplied by the student.

STRICT RULES:
1. Never invent degrees, institutions, employers, job titles, dates, skills, certifications, achievements, metrics or experience.
2. Never turn an unfinished project into a completed project.
3. Never claim a skill that is not supported by the supplied information.
4. Improve grammar, clarity, structure and professional wording.
5. Use empty fields when information is unavailable.
6. Write a professional summary based only on actual information.
7. Use an honest fresher-level summary for students without employment experience.

${resumeJsonInstructions()}
`
          },

          {
            role: "user",
            content: JSON.stringify({
              targetRole: targetRole.trim(),
              targetIndustry: selectedIndustry,
              resumeInformation: resumeData
            })
          }
        ]
      });

    const aiContent =
      completion.choices?.[0]?.message?.content;

    if (!aiContent) {
      throw new Error("The AI returned an empty response.");
    }

    let resumeContent;

    try {
      resumeContent = JSON.parse(aiContent);
    } catch {
      return res.status(502).json({
        success: false,
        message: "AI returned an invalid resume format."
      });
    }

    if (!validResumeContent(resumeContent)) {
      return res.status(502).json({
        success: false,
        message: "AI returned an incomplete resume."
      });
    }

    const savedResume =
      await getPrisma(req).resume.create({
        data: {
          userId: req.auth.userId,
          title: selectedTitle,
          targetRole: targetRole.trim().slice(0, 120),
          targetIndustry: selectedIndustry || null,
          template: selectedTemplate,
          content: resumeContent
        }
      });

    return res.status(201).json({
      success: true,
      message: "Your AI resume was generated and saved successfully.",
      resume: savedResume
    });

  } catch (error) {
    return handleAiError(
      error,
      res,
      "Generate resume"
    );
  }
});

// ======================================================
// 2. AI RESUME ANALYZER
// POST /api/v1/resumes/analyze
// Supports PDF, DOCX and pasted resume text.
// ======================================================

router.post(
  "/analyze",
  uploadSingleResume,
  async (req, res) => {
    try {
      if (requireGroq(res)) return;

      const targetRole =
        typeof req.body.targetRole === "string"
          ? req.body.targetRole.trim()
          : "";

      const jobDescription =
        typeof req.body.jobDescription === "string"
          ? req.body.jobDescription.trim()
          : "";

      const textError = checkMeaningfulText({ targetRole, jobDescription });
      if (textError) {
        return res.status(400).json({ success: false, message: textError });
      }

      if (
        !targetRole ||
        targetRole.length > 120
      ) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid target job role."
        });
      }

      if (jobDescription.length > 12000) {
        return res.status(400).json({
          success: false,
          message: "The job description is too long."
        });
      }

      let resumeText;

      try {
        resumeText = await extractResumeText(req);
      } catch (error) {
        return res.status(400).json({
          success: false,
          message: error.message
        });
      }

      const validationError =
        validateResumeText(resumeText);

      if (validationError) {
        return res.status(400).json({
          success: false,
          message: validationError
        });
      }

      const completion =
        await groq.chat.completions.create({
          model: GROQ_MODEL,
          temperature: 0.2,

          response_format: {
            type: "json_object"
          },

          messages: [
            {
              role: "system",
              content: `
You are an experienced recruiter and ATS resume analyst.

Compare the supplied resume with the target role and optional job description.

Be fair and evidence-based.
Do not assume skills or experience that are not stated.
Do not penalize a fresher merely for lacking professional employment.
Assess relevant education, projects, internships and demonstrable skills.

The match score is an estimate, not a guarantee of ATS performance or hiring.

Return ONLY valid JSON:

{
  "matchScore": 0,
  "scoreLabel": "",
  "summary": "",
  "strengths": [
    {
      "title": "",
      "detail": ""
    }
  ],
  "weaknesses": [
    {
      "title": "",
      "detail": ""
    }
  ],
  "matchedSkills": [],
  "missingSkills": [],
  "matchedKeywords": [],
  "missingKeywords": [],
  "recommendations": [
    {
      "priority": "High",
      "title": "",
      "detail": ""
    }
  ],
  "roleFit": "",
  "experienceFit": ""
}

RULES:
- matchScore must be an integer from 0 to 100.
- scoreLabel should describe the score.
- Strengths and weaknesses must refer to evidence or gaps.
- Missing skills must be relevant to the target role.
- Distinguish a missing skill from a skill that is simply not mentioned.
- Never tell the student to claim a skill they do not have.
- Recommend learning missing skills where appropriate.
- Keep recommendations specific and actionable.
- Use empty arrays when no items apply.
- No Markdown fences or text outside JSON.
`
            },

            {
              role: "user",
              content: JSON.stringify({
                targetRole,
                jobDescription,
                resumeText
              })
            }
          ]
        });

      const aiContent =
        completion.choices?.[0]?.message?.content;

      if (!aiContent) {
        throw new Error("The AI returned an empty analysis.");
      }

      let analysis;

      try {
        analysis = JSON.parse(aiContent);
      } catch {
        return res.status(502).json({
          success: false,
          message: "AI returned an invalid analysis format."
        });
      }

      const score = Number(analysis.matchScore);

      if (
        !isPlainObject(analysis) ||
        !Number.isFinite(score) ||
        score < 0 ||
        score > 100 ||
        !Array.isArray(analysis.strengths) ||
        !Array.isArray(analysis.weaknesses) ||
        !Array.isArray(analysis.recommendations)
      ) {
        return res.status(502).json({
          success: false,
          message: "AI returned an incomplete analysis."
        });
      }

      // Keep the score so the dashboard can show the latest real result.
      // A failure here must not lose the analysis the student just received.
      try {
        await getPrisma(req).resumeAnalysis.create({
          data: {
            userId: req.auth.userId,
            targetRole,
            matchScore: Math.round(score),
            scoreLabel:
              typeof analysis.scoreLabel === "string"
                ? analysis.scoreLabel.slice(0, 120)
                : null,
            fileName: req.file?.originalname
              ? req.file.originalname.slice(0, 191)
              : null
          }
        });
      } catch (saveError) {
        console.error("Save resume analysis failed:", saveError.message);
      }

      return res.json({
        success: true,
        message: "Resume analysis completed.",

        targetRole,

        analysis: {
          ...analysis,
          matchScore: Math.round(score)
        },

        source: {
          fileName: req.file?.originalname || null,
          extractedCharacters: resumeText.length
        },

        resumeText
      });

    } catch (error) {
      return handleAiError(
        error,
        res,
        "Analyze resume"
      );
    }
  }
);

// ======================================================
// READ DETAILS FROM AN EXISTING RESUME
// POST /api/v1/resumes/extract
// Fills the resume builder from an uploaded resume or the profile resume.
// Nothing is saved.
// ======================================================

function text(value, max = 300) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function list(value, max = 40) {
  return Array.isArray(value)
    ? value.map((item) => text(item, 500)).filter(Boolean).slice(0, max)
    : [];
}

function tidyExtractedResume(raw) {
  const info = isPlainObject(raw?.personalInfo) ? raw.personalInfo : {};
  const entries = (value, map) =>
    Array.isArray(value) ? value.filter(isPlainObject).slice(0, 15).map(map) : [];
  return {
    personalInfo: {
      fullName: text(info.fullName, 150),
      email: text(info.email, 200),
      phone: text(info.phone, 40),
      location: text(info.location, 150),
      linkedin: text(info.linkedin, 300),
      github: text(info.github, 300),
      portfolio: text(info.portfolio, 300)
    },
    targetRole: text(raw?.targetRole, 120),
    skills: list(raw?.skills, 60),
    education: entries(raw?.education, (item) => ({
      qualification: text(item.qualification),
      institution: text(item.institution),
      location: text(item.location),
      startDate: text(item.startDate, 40),
      endDate: text(item.endDate, 40),
      grade: text(item.grade, 60)
    })),
    experience: entries(raw?.experience, (item) => ({
      jobTitle: text(item.jobTitle),
      company: text(item.company),
      location: text(item.location),
      startDate: text(item.startDate, 40),
      endDate: text(item.endDate, 40),
      description: list(item.description, 12)
    })),
    projects: entries(raw?.projects, (item) => ({
      name: text(item.name),
      technologies: list(item.technologies, 20),
      description: list(item.description, 12),
      link: text(item.link, 300)
    })),
    certifications: list(raw?.certifications),
    achievements: list(raw?.achievements)
  };
}

// Without AI: contact details, links and skills only.
function basicResumeDetails(resumeText) {
  const find = (pattern) => (resumeText.match(pattern) || [""])[0];
  const firstLine = resumeText.split(/\r?\n/).map((line) => line.trim()).find(Boolean) || "";
  return tidyExtractedResume({
    personalInfo: {
      fullName: /^[A-Za-z][A-Za-z .'-]{1,60}$/.test(firstLine) ? firstLine : "",
      email: find(/[\w.+-]+@[\w-]+(\.[\w-]+)+/),
      phone: find(/(\+?\d[\d\s-]{8,14}\d)/),
      linkedin: find(/(https?:\/\/)?(www\.)?linkedin\.com\/[^\s,)]+/i),
      github: find(/(https?:\/\/)?(www\.)?github\.com\/[^\s,)]+/i)
    },
    skills: extractSkillsFromText(resumeText)
  });
}

router.post("/extract", uploadSingleResume, async (req, res) => {
  let resumeText;
  try {
    resumeText = await extractResumeText(req);
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }

  if (!resumeText || resumeText.length < 40) {
    return res.status(400).json({
      success: false,
      message:
        "We could not read the text in this resume (it may be a scanned image). Please type your details instead."
    });
  }
  resumeText = resumeText.slice(0, MAX_RESUME_TEXT);

  if (!process.env.GROQ_API_KEY) {
    return res.status(200).json({
      success: true,
      partial: true,
      message: "We filled in your contact details and skills. Please add the rest.",
      content: basicResumeDetails(resumeText)
    });
  }

  try {
    const completion = await groq.chat.completions.create({
      model: GROQ_MODEL,
      temperature: 0,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: `
You copy details out of a resume so a person can edit them in a form.

Copy only what the resume says. Do not add, improve, guess or reword anything.
Keep the person's own wording for descriptions, one bullet point per array item.
Use the resume's headline or most recent role as targetRole, or leave it empty.
${resumeJsonInstructions()}`
        },
        { role: "user", content: resumeText }
      ]
    });

    const aiContent = completion.choices?.[0]?.message?.content;
    const content = tidyExtractedResume(JSON.parse(aiContent || "{}"));
    if (!content.skills.length) content.skills = extractSkillsFromText(resumeText);

    return res.status(200).json({
      success: true,
      message: "We filled in the form from your resume. Please check each section.",
      content
    });
  } catch (error) {
    console.error("Resume extract failed:", error.message);
    // Still help: fill what can be read without AI.
    return res.status(200).json({
      success: true,
      partial: true,
      message: "We filled in your contact details and skills. Please add the rest.",
      content: basicResumeDetails(resumeText)
    });
  }
});

// ======================================================
// 3. AI RESUME IMPROVEMENT
// POST /api/v1/resumes/improve
// Generates and saves an improved resume.
// ======================================================

router.post(
  "/improve",
  uploadSingleResume,
  async (req, res) => {
    try {
      if (requireGroq(res)) return;

      const targetRole =
        typeof req.body.targetRole === "string"
          ? req.body.targetRole.trim()
          : "";

      const jobDescription =
        typeof req.body.jobDescription === "string"
          ? req.body.jobDescription.trim()
          : "";

      const targetIndustry =
        typeof req.body.targetIndustry === "string"
          ? req.body.targetIndustry.trim().slice(0, 120)
          : "";

      const title =
        typeof req.body.title === "string" &&
        req.body.title.trim()
          ? req.body.title.trim().slice(0, 120)
          : "AI Improved Resume";

      const template =
        allowedTemplates.includes(req.body.template)
          ? req.body.template
          : "professional";

      const textError = checkMeaningfulText({ targetRole, jobDescription });
      if (textError) {
        return res.status(400).json({ success: false, message: textError });
      }

      if (
        !targetRole ||
        targetRole.length > 120
      ) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid target job role."
        });
      }

      if (jobDescription.length > 12000) {
        return res.status(400).json({
          success: false,
          message: "The job description is too long."
        });
      }

      let resumeText;

      try {
        resumeText = await extractResumeText(req);
      } catch (error) {
        return res.status(400).json({
          success: false,
          message: error.message
        });
      }

      const validationError =
        validateResumeText(resumeText);

      if (validationError) {
        return res.status(400).json({
          success: false,
          message: validationError
        });
      }

      const completion =
        await groq.chat.completions.create({
          model: GROQ_MODEL,
          temperature: 0.25,

          response_format: {
            type: "json_object"
          },

          messages: [
            {
              role: "system",
              content: `
You are a careful professional resume writer.

Rewrite the student's resume for the target role and optional job description.

NON-NEGOTIABLE RULES:

1. Use ONLY facts in the original resume.
2. Never invent skills, degrees, institutions, employers, job titles, dates, certifications, achievements, metrics, links or responsibilities.
3. Do not turn coursework, personal projects or academic work into employment.
4. Include a skill only when the original resume supports it.
5. Improve grammar, clarity, ATS-friendly wording and section order only.
6. Preserve the original meaning and level of responsibility.
7. Do not add fabricated numbers or measurable outcomes.
8. Use empty values when information is unavailable.
9. Keep the resume suitable for a student or fresher when appropriate.
10. The job description is a targeting reference, NOT a source of student facts.

${resumeJsonInstructions()}
`
            },

            {
              role: "user",
              content: JSON.stringify({
                targetRole,
                targetIndustry,
                jobDescription,
                originalResumeText: resumeText
              })
            }
          ]
        });

      const aiContent =
        completion.choices?.[0]?.message?.content;

      if (!aiContent) {
        throw new Error("The AI returned an empty improved resume.");
      }

      let resumeContent;

      try {
        resumeContent = JSON.parse(aiContent);
      } catch {
        return res.status(502).json({
          success: false,
          message: "AI returned an invalid resume format."
        });
      }

      if (!validResumeContent(resumeContent)) {
        return res.status(502).json({
          success: false,
          message: "AI returned an incomplete resume."
        });
      }

      const savedResume =
        await getPrisma(req).resume.create({
          data: {
            userId: req.auth.userId,
            title,
            targetRole,
            targetIndustry: targetIndustry || null,
            template,
            content: resumeContent
          }
        });

      return res.status(201).json({
        success: true,
        message: "Your improved resume was generated and saved successfully.",
        resume: savedResume
      });

    } catch (error) {
      return handleAiError(
        error,
        res,
        "Improve resume"
      );
    }
  }
);

// ======================================================
// 4. GET ALL SAVED RESUMES
// GET /api/v1/resumes/me
// ======================================================

// GET /api/v1/resumes/analysis/latest
// The student's two most recent resume scores (for the dashboard).
router.get("/analysis/latest", async (req, res) => {
  try {
    const analyses =
      await getPrisma(req).resumeAnalysis.findMany({
        where: { userId: req.auth.userId },
        orderBy: { createdAt: "desc" },
        take: 2
      });

    return res.json({
      success: true,
      latest: analyses[0] || null,
      previous: analyses[1] || null
    });
  } catch (error) {
    console.error("Fetch resume analysis failed:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve your resume score."
    });
  }
});

router.get("/me", async (req, res) => {
  try {
    const resumes =
      await getPrisma(req).resume.findMany({
        where: {
          userId: req.auth.userId
        },

        orderBy: {
          updatedAt: "desc"
        }
      });

    return res.json({
      success: true,
      count: resumes.length,
      resumes
    });

  } catch (error) {
    console.error("Fetch resumes failed:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve your resumes."
    });
  }
});

// ======================================================
// 5. GET ONE RESUME
// GET /api/v1/resumes/:id
// ======================================================

router.get("/:id", async (req, res) => {
  try {
    const resume =
      await getPrisma(req).resume.findFirst({
        where: {
          id: req.params.id,
          userId: req.auth.userId
        }
      });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Resume not found."
      });
    }

    return res.json({
      success: true,
      resume
    });

  } catch (error) {
    console.error("Fetch resume failed:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve this resume."
    });
  }
});

// ======================================================
// 6. UPDATE SAVED RESUME
// PUT /api/v1/resumes/:id
// ======================================================

router.put("/:id", async (req, res) => {
  try {
    const {
      title,
      content,
      template
    } = req.body;

    if (!isPlainObject(content)) {
      return res.status(400).json({
        success: false,
        message: "Valid resume content is required."
      });
    }

    if (
      JSON.stringify(content).length >
      MAX_RESUME_TEXT
    ) {
      return res.status(400).json({
        success: false,
        message: "Resume content is too large."
      });
    }

    const prisma = getPrisma(req);

    const existing =
      await prisma.resume.findFirst({
        where: {
          id: req.params.id,
          userId: req.auth.userId
        }
      });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Resume not found."
      });
    }

    const updatedResume =
      await prisma.resume.update({
        where: {
          id: existing.id
        },

        data: {
          content,

          ...(typeof title === "string" && title.trim()
            ? {
                title: title.trim().slice(0, 120)
              }
            : {}),

          ...(allowedTemplates.includes(template)
            ? { template }
            : {})
        }
      });

    return res.json({
      success: true,
      message: "Resume updated successfully.",
      resume: updatedResume
    });

  } catch (error) {
    console.error("Update resume failed:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update your resume."
    });
  }
});

// ======================================================
// 7. DELETE SAVED RESUME
// DELETE /api/v1/resumes/:id
// ======================================================

router.delete("/:id", async (req, res) => {
  try {
    const prisma = getPrisma(req);

    const existing =
      await prisma.resume.findFirst({
        where: {
          id: req.params.id,
          userId: req.auth.userId
        }
      });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Resume not found."
      });
    }

    await prisma.resume.delete({
      where: {
        id: existing.id
      }
    });

    return res.json({
      success: true,
      message: "Resume deleted successfully."
    });

  } catch (error) {
    console.error("Delete resume failed:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to delete this resume."
    });
  }
});

// Export routes.
module.exports = router;