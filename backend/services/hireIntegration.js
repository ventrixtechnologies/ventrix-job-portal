// Connects the job portal to Ventrix Hire (the recruiter app).
//
// - Jobs that companies post in Hire are copied into the portal's Job table,
//   so search, saved jobs and digest emails keep working unchanged.
// - When a job seeker applies to a Hire job, the application (and resume) is
//   sent to Hire, where the company's HR team reviews it.
// - Application status changes made by HR in Hire are copied back, and the
//   job seeker gets a notification.
//
// Turned on by setting HIRE_API_URL and HIRE_INTEGRATION_KEY.

const emailService = require("./emailService");

const SOURCE = "hire";
// Long enough for a free Render instance to wake up (about 50 seconds).
const REQUEST_TIMEOUT_MS = 60000;

const JOB_TYPES = {
  full_time: "FULL_TIME",
  part_time: "PART_TIME",
  contract: "CONTRACT",
  internship: "INTERNSHIP",
};

// Hire status -> portal status
const STATUSES = {
  submitted: "APPLIED",
  reviewing: "UNDER_REVIEW",
  shortlisted: "SHORTLISTED",
  hired: "OFFERED",
  rejected: "REJECTED",
  withdrawn: "WITHDRAWN",
};

const STATUS_MESSAGES = {
  UNDER_REVIEW: "is now being reviewed",
  SHORTLISTED: "has been shortlisted",
  OFFERED: "was successful. The company will contact you",
  REJECTED: "was not taken forward this time",
};

// Portal status -> the email type Hire uses when it emails the candidate itself.
const HIRE_EMAIL_TYPES = {
  SHORTLISTED: "shortlisted",
  OFFERED: "selected",
  REJECTED: "rejected",
};

const INTERVIEW_MODES = {
  online: "Online",
  in_person: "In person",
  phone: "Phone",
};

function interviewKey(interview) {
  if (!interview?.id) return null;
  return [interview.id, interview.status, interview.date, interview.time].join(":").slice(0, 100);
}

function interviewIsUpcoming(interview) {
  const day = new Date(`${interview.date}T23:59:59+05:30`);
  return !Number.isNaN(day.getTime()) && day.getTime() >= Date.now();
}

// What to tell the job seeker about an interview, or null when there is nothing new.
function interviewNotice(interview, jobTitle) {
  if (interview.status === "scheduled" && interviewIsUpcoming(interview)) {
    const when = [interview.date, interview.time].filter(Boolean).join(" at ");
    const mode = INTERVIEW_MODES[interview.mode] || "";
    return {
      kind: "interview",
      title: "Interview scheduled",
      message: `Your interview for ${jobTitle} is scheduled on ${when}${mode ? ` (${mode.toLowerCase()})` : ""}.`,
      details: {
        when,
        mode,
        meetingLink: /^https:\/\//i.test(interview.meetingLink || "") ? interview.meetingLink : null,
      },
    };
  }
  if (interview.status === "cancelled") {
    return {
      kind: "interview_cancelled",
      title: "Interview cancelled",
      message: `Your interview for ${jobTitle} was cancelled. The company may contact you with a new time.`,
      details: {},
    };
  }
  return null;
}

async function notifyJobSeeker(prisma, application, notice) {
  await prisma.notification
    .create({
      data: {
        userId: application.userId,
        title: notice.title,
        message: notice.message,
        type: notice.kind === "status" ? "APPLICATION" : "INTERVIEW",
      },
    })
    .catch((error) => console.error("Could not save application notification:", error.message));

  if (!notice.email || !application.user?.email) return;
  try {
    await emailService.sendApplicationUpdateEmail({
      email: application.user.email,
      name: application.user.name,
      jobTitle: application.job.title,
      companyName: application.job.company?.name,
      title: notice.title,
      message: notice.message,
      details: notice.details,
    });
  } catch (error) {
    console.error("Could not email application update:", error.message);
  }
}

function getConfig() {
  const url = (process.env.HIRE_API_URL || "").trim().replace(/\/+$/, "");
  const key = (process.env.HIRE_INTEGRATION_KEY || "").trim();
  return url && key.length >= 32 ? { url, key } : null;
}

// Full https URL of the company's logo on Ventrix Hire, or null.
function companyLogoUrl(company) {
  const path = company?.logoPath;
  const config = getConfig();
  if (!config || typeof path !== "string" || !path.startsWith("/api/public/")) return null;
  try {
    const url = new URL(path, new URL(config.url).origin);
    return url.protocol === "https:" || url.hostname === "localhost" ? url.toString().slice(0, 500) : null;
  } catch {
    return null;
  }
}

function isEnabled() {
  return getConfig() !== null;
}

function isHireJob(job) {
  return job?.externalSource === SOURCE && Boolean(job.externalId);
}

async function hireRequest(path, options = {}) {
  const config = getConfig();
  if (!config) {
    const error = new Error("Ventrix Hire integration is not configured.");
    error.status = 503;
    throw error;
  }

  const response = await fetch(`${config.url}/integrations/portal${path}`, {
    ...options,
    headers: { "x-portal-key": config.key, ...(options.headers || {}) },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });

  let body = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  if (!response.ok) {
    const error = new Error(
      body?.message || `Ventrix Hire request failed (${response.status}).`
    );
    error.status = response.status;
    throw error;
  }

  return body;
}

function buildRequirements(job) {
  const lines = [];
  if (job.department) lines.push(`Department: ${job.department}`);
  if (job.experienceRequired) lines.push(`Experience: ${job.experienceRequired}`);
  if (job.qualification) lines.push(`Qualification: ${job.qualification}`);
  if (job.skills?.length) lines.push(`Skills: ${job.skills.join(", ")}`);
  if (job.salaryRange) lines.push(`Salary: ${job.salaryRange}`);
  if (job.numberOfVacancies > 1) lines.push(`Openings: ${job.numberOfVacancies}`);
  return lines.length ? lines.join("\n") : null;
}

// Each Hire company is represented by a portal COMPANY user that cannot log in.
async function ensureCompanyUser(prisma, company) {
  const companyId = company?.id ?? "unknown";
  const email = `hire-company-${companyId}@hire.invalid`;
  const name = (company?.name || "Company").slice(0, 191);

  const user = await prisma.user.upsert({
    where: { email },
    update: { name },
    create: {
      email,
      name,
      role: "COMPANY",
      passwordHash: null,
      isActive: false,
      emailVerified: false,
    },
    select: { id: true },
  });

  return user.id;
}

let jobSyncRunning = false;
let lastJobSyncAt = 0;

async function syncJobs(prisma) {
  if (!isEnabled() || jobSyncRunning) return null;
  jobSyncRunning = true;

  try {
    const { jobs = [] } = await hireRequest("/jobs");
    const companyUserIds = new Map();
    const seenIds = [];
    let upserted = 0;

    for (const job of jobs) {
      const externalId = String(job.id);
      seenIds.push(externalId);

      const companyKey = String(job.company?.id ?? "unknown");
      if (!companyUserIds.has(companyKey)) {
        companyUserIds.set(companyKey, await ensureCompanyUser(prisma, job.company));
      }

      const data = {
        companyId: companyUserIds.get(companyKey),
        title: String(job.title || "Untitled role").slice(0, 191),
        description: job.description || "",
        requirements: buildRequirements(job),
        location: job.location ? String(job.location).slice(0, 191) : null,
        jobType: JOB_TYPES[job.jobType] || "FULL_TIME",
        isActive: job.status === "active",
        companyLogoUrl: companyLogoUrl(job.company),
      };

      await prisma.job.upsert({
        where: {
          externalSource_externalId: { externalSource: SOURCE, externalId },
        },
        update: data,
        create: {
          ...data,
          externalSource: SOURCE,
          externalId,
          ...(job.createdAt ? { createdAt: new Date(job.createdAt) } : {}),
        },
      });
      upserted += 1;
    }

    // Jobs deleted in Hire are hidden on the portal.
    const hidden = await prisma.job.updateMany({
      where: {
        externalSource: SOURCE,
        isActive: true,
        ...(seenIds.length ? { externalId: { notIn: seenIds } } : {}),
      },
      data: { isActive: false },
    });

    lastJobSyncAt = Date.now();
    return { upserted, hidden: hidden.count };
  } finally {
    jobSyncRunning = false;
  }
}

// Used by the jobs list: refreshes in the background when the copy is old.
function refreshJobsIfStale(prisma, maxAgeMs = 60 * 1000) {
  if (!isEnabled() || Date.now() - lastJobSyncAt < maxAgeMs) return;
  syncJobs(prisma).catch((error) =>
    console.error("Hire job sync failed:", error.message)
  );
}

async function submitApplication({ job, user, profile, resumeFile, consent }) {
  const form = new FormData();
  form.append("jobId", job.externalId);
  form.append("email", user.email);
  form.append("name", user.name || "");
  if (profile?.phone) form.append("phone", profile.phone);
  if (profile?.location) form.append("location", profile.location);
  if (profile?.headline) form.append("currentRole", profile.headline);
  // Skills and experience let HR see the candidate's profile on Ventrix Hire.
  const skills = Array.isArray(profile?.skills)
    ? profile.skills.filter((skill) => typeof skill === "string" && skill.trim())
    : [];
  if (skills.length) form.append("skills", JSON.stringify(skills.slice(0, 50)));
  if (profile?.experience) form.append("experience", String(profile.experience).slice(0, 100));
  form.append("communicationConsent", consent ? "true" : "false");

  if (resumeFile) {
    form.append(
      "resume",
      new Blob([resumeFile.buffer], { type: resumeFile.mimetype }),
      resumeFile.originalname
    );
  }

  const body = await hireRequest("/applications", { method: "POST", body: form });
  return {
    externalId: String(body.application.id),
    status: STATUSES[body.application.status] || "APPLIED",
  };
}

async function withdrawApplication(application, email) {
  if (!application.externalId) return;
  await hireRequest(
    `/applications/${encodeURIComponent(application.externalId)}/withdraw`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    }
  );
}

let statusSyncRunning = false;

// Copies HR decisions from Hire. Pass userId to refresh one person's applications.
async function syncApplicationStatuses(prisma, { userId } = {}) {
  if (!isEnabled() || statusSyncRunning) return null;
  statusSyncRunning = true;

  try {
    const applications = await prisma.application.findMany({
      where: {
        externalId: { not: null },
        status: { notIn: ["WITHDRAWN", "REJECTED", "OFFERED"] },
        ...(userId ? { userId } : {}),
      },
      select: {
        id: true,
        userId: true,
        status: true,
        externalId: true,
        hireInterviewKey: true,
        user: { select: { email: true, name: true } },
        job: { select: { title: true, company: { select: { name: true } } } },
      },
      take: 1000,
    });

    let changed = 0;

    for (let i = 0; i < applications.length; i += 200) {
      const batch = applications.slice(i, i + 200);
      const ids = batch.map((application) => application.externalId).join(",");
      const { applications: remote = [] } = await hireRequest(
        `/applications/status?ids=${encodeURIComponent(ids)}`
      );
      const remoteById = new Map(remote.map((item) => [String(item.id), item]));

      for (const application of batch) {
        const remoteApplication = remoteById.get(application.externalId);
        if (!remoteApplication) continue;
        const hireEmails = Array.isArray(remoteApplication.hireEmails)
          ? remoteApplication.hireEmails
          : [];

        const next = STATUSES[remoteApplication.status];
        if (next && next !== application.status) {
          await prisma.application.update({
            where: { id: application.id },
            data: { status: next },
          });
          changed += 1;

          const phrase = STATUS_MESSAGES[next];
          if (phrase) {
            await notifyJobSeeker(prisma, application, {
              kind: "status",
              title: "Application update",
              message: `Your application for ${application.job.title} ${phrase}.`,
              // Skip the email when Hire has already emailed the candidate about it.
              email: !hireEmails.includes(HIRE_EMAIL_TYPES[next]),
              details: {},
            });
          }
        }

        const interview = remoteApplication.interview;
        const key = interviewKey(interview);
        if (key && key !== application.hireInterviewKey) {
          await prisma.application.update({
            where: { id: application.id },
            data: { hireInterviewKey: key },
          });
          const notice = interviewNotice(interview, application.job.title);
          if (notice) await notifyJobSeeker(prisma, application, { ...notice, email: true });
        }
      }
    }

    return { checked: applications.length, changed };
  } finally {
    statusSyncRunning = false;
  }
}

// Runs the sync on a timer: jobs every minute, statuses every 2 minutes.
function startHireSync(prisma) {
  if (!isEnabled()) {
    console.log("Ventrix Hire integration is off (set HIRE_API_URL and HIRE_INTEGRATION_KEY).");
    return null;
  }

  const runJobs = () =>
    syncJobs(prisma).catch((error) => console.error("Hire job sync failed:", error.message));
  const runStatuses = () =>
    syncApplicationStatuses(prisma).catch((error) =>
      console.error("Hire status sync failed:", error.message)
    );

  runJobs();
  const jobTimer = setInterval(runJobs, 60 * 1000);
  const statusTimer = setInterval(runStatuses, 2 * 60 * 1000);
  jobTimer.unref();
  statusTimer.unref();

  console.log("Ventrix Hire integration is on.");
  return {
    stop() {
      clearInterval(jobTimer);
      clearInterval(statusTimer);
    },
  };
}

module.exports = {
  isEnabled,
  isHireJob,
  syncJobs,
  refreshJobsIfStale,
  submitApplication,
  withdrawApplication,
  syncApplicationStatuses,
  startHireSync,
};
