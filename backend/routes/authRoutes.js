
const express = require("express");
const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { prisma } = require("../config/db");
const {
  sendOtpEmail,
  sendLoginAlertEmail
} = require("../services/emailService");
const {
  authenticateToken
} = require("../middleware/authMiddleware");
const {
  emailSendLimiter,
  oauthStartLimiter
} = require("../middleware/rateLimiters");
const {
  OAUTH_STATE_COOKIE,
  OAUTH_HANDOFF_COOKIE,
  getFrontendUrl,
  getGoogleConfig,
  getLinkedInConfig,
  parseCookies,
  getOAuthStateCookieOptions,
  getHandoffCookieOptions,
  createSignedCookieValue,
  verifySignedCookieValue,
  timingSafeMatch,
  generatePkcePair,
  buildGoogleAuthUrl,
  buildLinkedInAuthUrl,
  exchangeGoogleCode,
  exchangeLinkedInCode,
  resolveOAuthUser
} = require("../services/oauthService");
const router = express.Router();

const OTP_EXPIRY_MS = 5 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;
const MAX_OTP_ATTEMPTS = 5;
const VERIFICATION_TOKEN_TTL_MS = 10 * 60 * 1000;
const consumedVerificationTokens = new Map();

function pruneConsumedVerificationTokens() {
  const now = Date.now();
  for (const [jti, expiresAt] of consumedVerificationTokens.entries()) {
    if (expiresAt <= now) {
      consumedVerificationTokens.delete(jti);
    }
  }
}

function normalizeEmail(email) {
  return typeof email === "string" ? email.trim().toLowerCase() : "";
}

function hashOtp(email, otp) {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is not configured.");
  }

  return crypto
    .createHmac("sha256", secret)
    .update(`${email}:${otp}`)
    .digest("hex");
}

// "Remember me" keeps people logged in for 30 days; otherwise one day.
function createToken(user, { remember = true } = {}) {
  return jwt.sign(
    { role: user.role },
    process.env.JWT_SECRET,
    {
      subject: String(user.id),
      expiresIn: remember ? "30d" : "1d",
    }
  );
}

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    emailVerified: user.emailVerified,
    needsRoleSelection: Boolean(user.needsRoleSelection),
  };
}

// Password-reset codes are stored under their own key so they can't be used
// as login or signup codes, and vice versa.
function otpKey(email, purpose) {
  return purpose === "reset" ? `reset:${email}` : email;
}

async function sendAndSaveOtp(email, purpose = "signup") {
  const key = otpKey(email, purpose);
  const now = new Date();
  const existing = await prisma.emailOtp.findUnique({
    where: { email: key },
  });

  if (
    existing &&
    now.getTime() - new Date(existing.createdAt).getTime() <
      RESEND_COOLDOWN_MS
  ) {
    const error = new Error("Please wait 60 seconds before requesting another OTP.");
    error.status = 429;
    throw error;
  }

  const otp = crypto.randomInt(100000, 1000000).toString();

  await sendOtpEmail(email, otp, purpose);

  await prisma.emailOtp.upsert({
    where: { email: key },
    create: {
      email: key,
      codeHash: hashOtp(key, otp),
      expiresAt: new Date(Date.now() + OTP_EXPIRY_MS),
      attempts: 0,
    },
    update: {
      codeHash: hashOtp(key, otp),
      expiresAt: new Date(Date.now() + OTP_EXPIRY_MS),
      attempts: 0,
      createdAt: new Date(),
    },
  });
}

async function checkOtp(email, otp, purpose = "signup") {
  const key = otpKey(email, purpose);
  const record = await prisma.emailOtp.findUnique({
    where: { email: key },
  });

  if (!record) {
    return { ok: false, message: "OTP not found. Please request a new OTP." };
  }

  if (new Date(record.expiresAt).getTime() < Date.now()) {
    await prisma.emailOtp.deleteMany({ where: { email: key } });
    return { ok: false, message: "OTP expired. Please request a new OTP." };
  }

  if (record.attempts >= MAX_OTP_ATTEMPTS) {
    await prisma.emailOtp.deleteMany({ where: { email: key } });
    return { ok: false, message: "Too many attempts. Please request a new OTP." };
  }

  const expected = hashOtp(key, otp);
  const actualBuffer = Buffer.from(record.codeHash, "hex");
  const expectedBuffer = Buffer.from(expected, "hex");

  const matches =
    actualBuffer.length === expectedBuffer.length &&
    crypto.timingSafeEqual(actualBuffer, expectedBuffer);

  if (!matches) {
    await prisma.emailOtp.update({
      where: { email: key },
      data: { attempts: { increment: 1 } },
    });

    return { ok: false, message: "Invalid OTP. Please try again." };
  }

  await prisma.emailOtp.deleteMany({ where: { email: key } });
  return { ok: true };
}

// SIGNUP: send verification OTP
router.post("/send-otp", emailSendLimiter, async (req, res) => {
  try {
    const email = normalizeEmail(req.body?.email);

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    await sendAndSaveOtp(email);

    return res.json({
      success: true,
      message: "Verification OTP sent to your email.",
      email,
    });
  } catch (error) {
    console.error("Send signup OTP failed:", error);
    return res.status(error.status || 500).json({
      success: false,
      message:
        error.status === 429
          ? error.message
          : "Unable to send the OTP. Please check the email configuration and try again.",
    });
  }
});

// SIGNUP: verify email OTP and issue temporary verification token
router.post("/verify-otp", async (req, res) => {
  try {
    const email = normalizeEmail(req.body?.email);
    const otp = String(req.body?.otp || "").trim();

    if (!email || !/^\d{6}$/.test(otp)) {
      return res.status(400).json({
        success: false,
        message: "Enter your email and the six-digit OTP.",
      });
    }

    const result = await checkOtp(email, otp);

    if (!result.ok) {
      return res.status(400).json({
        success: false,
        message: result.message,
      });
    }

    const verificationToken = jwt.sign(
      {
        email,
        purpose: "signup_email_verification",
        jti: crypto.randomUUID(),
      },
      process.env.JWT_SECRET,
      { expiresIn: "10m" }
    );

    return res.json({
      success: true,
      message: "Email verified successfully.",
      verificationToken,
    });
  } catch (error) {
    console.error("Verify signup OTP failed:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to verify the OTP right now.",
    });
  }
});

// SIGNUP: create user after email verification
router.post("/signup", async (req, res) => {
  try {
    const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
    const email = normalizeEmail(req.body?.email);
    const password = req.body?.password;
    const role = req.body?.role;
    const verificationToken = req.body?.verificationToken;

    if (!name || !email || typeof password !== "string") {
      return res.status(400).json({
        success: false,
        message: "Name, email, and password are required.",
      });
    }

    if (password.length < 8 || password.length > 72) {
      return res.status(400).json({
        success: false,
        message: "Password must be between 8 and 72 characters.",
      });
    }

    // Only job seeker accounts can be created here. Companies use Ventrix Hire.
    if (role !== "JOB_SEEKER") {
      return res.status(400).json({
        success: false,
        message: "This portal is for job seekers. Companies can sign up on Ventrix Hire.",
      });
    }

    if (!verificationToken) {
      return res.status(400).json({
        success: false,
        message: "Please verify your email first.",
      });
    }

    let decoded;

    try {
      decoded = jwt.verify(verificationToken, process.env.JWT_SECRET);
    } catch {
      return res.status(400).json({
        success: false,
        message: "Email verification expired. Please verify your email again.",
      });
    }

    if (
      decoded.purpose !== "signup_email_verification" ||
      decoded.email !== email ||
      typeof decoded.jti !== "string" ||
      !decoded.jti
    ) {
      return res.status(400).json({
        success: false,
        message: "Email verification does not match this email address.",
      });
    }

    pruneConsumedVerificationTokens();
    if (consumedVerificationTokens.has(decoded.jti)) {
      return res.status(400).json({
        success: false,
        message: "This email verification has already been used. Please verify your email again.",
      });
    }

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    consumedVerificationTokens.set(
      decoded.jti,
      typeof decoded.exp === "number"
        ? decoded.exp * 1000
        : Date.now() + VERIFICATION_TOKEN_TTL_MS
    );

    const passwordHash = await bcrypt.hash(password, 12);

    let user;
    try {
      user = await prisma.user.create({
        data: {
          name,
          email,
          passwordHash,
          role,
          emailVerified: true,
          isActive: true,
        },
      });
    } catch (createError) {
      if (createError.code !== "P2002") {
        consumedVerificationTokens.delete(decoded.jti);
      }
      throw createError;
    }

    return res.status(201).json({
      success: true,
      message: "Account created successfully.",
      token: createToken(user),
      user: publicUser(user),
    });
  } catch (error) {
    console.error("Signup failed:", error);

    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to create your account right now.",
    });
  }
});

// LOGIN: check password and send OTP
router.post("/login", emailSendLimiter, async (req, res) => {
  try {
    const email = normalizeEmail(req.body?.email);
    const password = req.body?.password;

    if (!email || typeof password !== "string" || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user || !user.passwordHash) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const passwordMatches = await bcrypt.compare(password, user.passwordHash);

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "This account is disabled. Please contact support.",
      });
    }

    if (!user.emailVerified) {
      return res.status(403).json({
        success: false,
        message: "Please verify your email before logging in.",
      });
    }

    await sendAndSaveOtp(email, "login");

    return res.json({
      success: true,
      otpRequired: true,
      email,
      message: "A login OTP has been sent to your email.",
    });
  } catch (error) {
    console.error("LOGIN ERROR DETAILS:", {
    message: error.message,
    code: error.code,
    name: error.name,
    meta: error.meta,
    stack: error.stack
});

    return res.status(error.status || 500).json({
      success: false,
      message:
        error.status === 429
          ? error.message
          : "Unable to log in right now. Please try again later.",
    });
  }
});

// LOGIN: verify OTP and return JWT
// LOGIN: verify OTP and complete login

// LOGIN: resend OTP
router.post("/resend-login-otp", emailSendLimiter, async (req, res) => {
  try {
    const email = normalizeEmail(req.body?.email);
    const password = req.body?.password;

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address."
      });
    }

    // A login code must only go out after the password has been checked,
    // otherwise inbox access alone would be enough to sign in.
    if (typeof password !== "string" || !password) {
      return res.status(400).json({
        success: false,
        message: "Your login details are missing. Go back and enter your password again."
      });
    }

    const user = await prisma.user.findUnique({
      where: { email }
    });

    const passwordMatches =
      user && user.passwordHash
        ? await bcrypt.compare(password, user.passwordHash)
        : false;

    if (!user || !passwordMatches) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password."
      });
    }

    if (!user.isActive || !user.emailVerified) {
      return res.status(403).json({
        success: false,
        message: "This account cannot sign in right now. Please contact support."
      });
    }

    await sendAndSaveOtp(email, "login");

    return res.json({
      success: true,
      otpRequired: true,
      email,
      message: "A new login OTP has been sent to your email."
    });

  } catch (error) {
    console.error("Resend login OTP failed:", error);

    return res.status(error.status || 500).json({
      success: false,
      message:
        error.status === 429
          ? error.message
          : "Unable to resend the login OTP. Please try again later."
    });
  }
});


// GET current authenticated user
router.get("/me", async (req, res) => {
  try {
    const authorization = req.headers.authorization || "";
    const token = authorization.startsWith("Bearer ")
      ? authorization.slice(7)
      : "";

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication token is required.",
      });
    }

    let decoded;

    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired authentication token.",
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: decoded.sub },
    });

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: "User account not found or disabled.",
      });
    }

    return res.json({
      success: true,
      user: publicUser(user),
    });
  } catch (error) {
    console.error("Get current user failed:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve your account right now.",
    });
  }
});


// LOGIN: verify OTP and complete login
router.post("/verify-login-otp", async (req, res) => {
  try {
    const email = normalizeEmail(req.body?.email);
    const otp = String(req.body?.otp || "").trim();

    if (!email || !/^\d{6}$/.test(otp)) {
      return res.status(400).json({
        success: false,
        message: "Enter your email and the six-digit OTP."
      });
    }

    const result = await checkOtp(email, otp);

    if (!result.ok) {
      return res.status(400).json({
        success: false,
        message: result.message
      });
    }

    const user = await prisma.user.findUnique({
      where: { email }
    });

    if (!user || !user.isActive || !user.emailVerified) {
      return res.status(401).json({
        success: false,
        message: "Unable to complete login. Please log in again."
      });
    }

    // Create login notification for student accounts.
    if (user.role === "JOB_SEEKER") {
      try {
        await prisma.notification.create({
          data: {
            userId: user.id,
            title: "New login to your account",
            message:
              "A successful login to your VentrixCarros account was detected.",
            type: "GENERAL"
          }
        });
      } catch (notificationError) {
        console.error(
          "Could not save login notification:",
          notificationError.message
        );
      }
    }

    // Send login alert without delaying login.
    sendLoginAlertEmail(user.email, user.name).catch((emailError) => {
      console.error(
        "Login alert email failed:",
        emailError.message
      );
    });

    return res.json({
      success: true,
      message: "Login successful.",
      token: createToken(user, { remember: req.body?.remember !== false }),
      user: publicUser(user)
    });

  } catch (error) {
    console.error("Verify login OTP failed:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to verify the login OTP right now."
    });
  }
});


// CHANGE PASSWORD: update the authenticated user's password in MySQL
router.put("/change-password", authenticateToken, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body || {};

    if (
      typeof currentPassword !== "string" ||
      typeof newPassword !== "string" ||
      !currentPassword ||
      !newPassword
    ) {
      return res.status(400).json({
        success: false,
        message: "Current password and new password are required."
      });
    }

    if (newPassword.length < 8 || newPassword.length > 72) {
      return res.status(400).json({
        success: false,
        message: "New password must contain between 8 and 72 characters."
      });
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({
        success: false,
        message: "Choose a new password different from your current password."
      });
    }

    // JWT user IDs are CUID strings, not numbers.
    const user = await prisma.user.findUnique({
      where: {
        id: req.auth.userId
      }
    });

    if (!user || !user.isActive) {
      return res.status(404).json({
        success: false,
        message: "User account not found or disabled."
      });
    }

    if (!user.passwordHash) {
      return res.status(400).json({
        success: false,
        message: "This account signs in with Google or LinkedIn and does not have a password set."
      });
    }

    const passwordMatches = await bcrypt.compare(
      currentPassword,
      user.passwordHash
    );

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: "Your current password is incorrect."
      });
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);

    await prisma.user.update({
      where: {
        id: user.id
      },
      data: {
        passwordHash
      }
    });

    return res.status(200).json({
      success: true,
      message: "Password changed successfully."
    });

  } catch (error) {
    console.error("Change password failed:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to change your password right now."
    });
  }
});

// ========================================
// OAUTH (GOOGLE & LINKEDIN)
// ========================================

function redirectWithOAuthError(res, message) {
  const frontendUrl = getFrontendUrl();
  return res.redirect(
    `${frontendUrl}/login?error=${encodeURIComponent(message)}`
  );
}

function clearCookie(res, name, options) {
  const { maxAge: _ignored, ...clearOptions } = options;
  res.clearCookie(name, clearOptions);
}

router.get("/google", oauthStartLimiter, (req, res) => {
  try {
    const config = getGoogleConfig();
    if (!config) {
      return redirectWithOAuthError(res, "Google login is not configured yet.");
    }

    const state = crypto.randomBytes(32).toString("hex");
    const { codeVerifier, codeChallenge } = generatePkcePair();
    const stateCookieValue = createSignedCookieValue(
      { provider: "google", state, codeVerifier },
      "10m"
    );

    res.cookie(OAUTH_STATE_COOKIE, stateCookieValue, getOAuthStateCookieOptions());
    return res.redirect(buildGoogleAuthUrl(config, state, codeChallenge));
  } catch (error) {
    console.error("Google OAuth start failed:", error.message);
    return redirectWithOAuthError(
      res,
      "Unable to start Google sign-in. Please try again."
    );
  }
});

router.get("/google/callback", async (req, res) => {
  const stateCookieOptions = getOAuthStateCookieOptions();
  const cookies = parseCookies(req.headers.cookie);
  clearCookie(res, OAUTH_STATE_COOKIE, stateCookieOptions);

  try {
    const config = getGoogleConfig();
    if (!config) {
      return redirectWithOAuthError(res, "Google login is not configured yet.");
    }

    if (req.query.error) {
      const message =
        req.query.error === "access_denied"
          ? "Google sign-in was cancelled."
          : "Google sign-in could not be completed. Please try again.";
      return redirectWithOAuthError(res, message);
    }

    const code = typeof req.query.code === "string" ? req.query.code : "";
    const state = typeof req.query.state === "string" ? req.query.state : "";
    const statePayload = verifySignedCookieValue(cookies[OAUTH_STATE_COOKIE]);

    if (
      !code ||
      !state ||
      !statePayload ||
      statePayload.provider !== "google" ||
      typeof statePayload.codeVerifier !== "string" ||
      !timingSafeMatch(statePayload.state, state)
    ) {
      return redirectWithOAuthError(
        res,
        "Your Google sign-in session expired or could not be verified. Please try again."
      );
    }

    const profile = await exchangeGoogleCode(
      config,
      code,
      statePayload.codeVerifier
    );

    if (!profile.providerAccountId || !profile.email) {
      return redirectWithOAuthError(
        res,
        "Google did not provide an email address for your account."
      );
    }

    if (profile.emailVerified !== true) {
      return redirectWithOAuthError(
        res,
        "Your Google email address is not verified."
      );
    }

    const user = await resolveOAuthUser({
      provider: "google",
      providerAccountId: profile.providerAccountId,
      email: profile.email,
      name: profile.name
    });

    const handoffCookieValue = createSignedCookieValue(
      { sub: user.id, purpose: "oauth_handoff", jti: crypto.randomUUID() },
      "2m"
    );

    res.cookie(OAUTH_HANDOFF_COOKIE, handoffCookieValue, getHandoffCookieOptions());
    // Also pass the code in the URL fragment: browsers that block third-party
    // cookies (the frontend and API are on different sites) never send the cookie.
    // The fragment is not sent to any server and the code works only once.
    return res.redirect(
      `${getFrontendUrl()}/auth/callback#code=${encodeURIComponent(handoffCookieValue)}`
    );
  } catch (error) {
    console.error("Google OAuth callback failed:", error.message);
    return redirectWithOAuthError(
      res,
      error.status === 403
        ? error.message
        : "Google sign-in failed. Please try again."
    );
  }
});

router.get("/linkedin", oauthStartLimiter, (req, res) => {
  try {
    const config = getLinkedInConfig();
    if (!config) {
      return redirectWithOAuthError(
        res,
        "LinkedIn login is not configured yet."
      );
    }

    const state = crypto.randomBytes(32).toString("hex");
    const stateCookieValue = createSignedCookieValue(
      { provider: "linkedin", state },
      "10m"
    );

    res.cookie(OAUTH_STATE_COOKIE, stateCookieValue, getOAuthStateCookieOptions());
    return res.redirect(buildLinkedInAuthUrl(config, state));
  } catch (error) {
    console.error("LinkedIn OAuth start failed:", error.message);
    return redirectWithOAuthError(
      res,
      "Unable to start LinkedIn sign-in. Please try again."
    );
  }
});

router.get("/linkedin/callback", async (req, res) => {
  const stateCookieOptions = getOAuthStateCookieOptions();
  const cookies = parseCookies(req.headers.cookie);
  clearCookie(res, OAUTH_STATE_COOKIE, stateCookieOptions);

  try {
    const config = getLinkedInConfig();
    if (!config) {
      return redirectWithOAuthError(
        res,
        "LinkedIn login is not configured yet."
      );
    }

    if (req.query.error) {
      const errCode = String(req.query.error);
      const message =
        errCode === "user_cancelled_login" ||
        errCode === "user_cancelled_authorize" ||
        errCode === "access_denied"
          ? "LinkedIn sign-in was cancelled."
          : "LinkedIn sign-in could not be completed. Please try again.";
      return redirectWithOAuthError(res, message);
    }

    const code = typeof req.query.code === "string" ? req.query.code : "";
    const state = typeof req.query.state === "string" ? req.query.state : "";
    const statePayload = verifySignedCookieValue(cookies[OAUTH_STATE_COOKIE]);

    if (
      !code ||
      !state ||
      !statePayload ||
      statePayload.provider !== "linkedin" ||
      !timingSafeMatch(statePayload.state, state)
    ) {
      return redirectWithOAuthError(
        res,
        "Your LinkedIn sign-in session expired or could not be verified. Please try again."
      );
    }

    const profile = await exchangeLinkedInCode(config, code);

    if (!profile.providerAccountId || !profile.email) {
      return redirectWithOAuthError(
        res,
        "LinkedIn did not provide an email address for your account."
      );
    }

    if (profile.emailVerified !== true) {
      return redirectWithOAuthError(
        res,
        "Your LinkedIn email address is not verified."
      );
    }

    const user = await resolveOAuthUser({
      provider: "linkedin",
      providerAccountId: profile.providerAccountId,
      email: profile.email,
      name: profile.name
    });

    const handoffCookieValue = createSignedCookieValue(
      { sub: user.id, purpose: "oauth_handoff", jti: crypto.randomUUID() },
      "2m"
    );

    res.cookie(OAUTH_HANDOFF_COOKIE, handoffCookieValue, getHandoffCookieOptions());
    // Also pass the code in the URL fragment: browsers that block third-party
    // cookies (the frontend and API are on different sites) never send the cookie.
    // The fragment is not sent to any server and the code works only once.
    return res.redirect(
      `${getFrontendUrl()}/auth/callback#code=${encodeURIComponent(handoffCookieValue)}`
    );
  } catch (error) {
    console.error("LinkedIn OAuth callback failed:", error.message);
    return redirectWithOAuthError(
      res,
      error.status === 403
        ? error.message
        : "LinkedIn sign-in failed. Please try again."
    );
  }
});

// Handoff codes already exchanged, so each one can be used only once.
const usedHandoffCodes = new Map();

function claimHandoffCode(payload) {
  const now = Date.now();
  for (const [id, expiresAt] of usedHandoffCodes) {
    if (expiresAt <= now) usedHandoffCodes.delete(id);
  }
  if (typeof payload.jti !== "string" || usedHandoffCodes.has(payload.jti)) {
    return false;
  }
  usedHandoffCodes.set(payload.jti, (payload.exp || 0) * 1000);
  return true;
}

router.post("/oauth/session", async (req, res) => {
  const cookies = parseCookies(req.headers.cookie);
  const bodyCode = typeof req.body?.code === "string" ? req.body.code : "";
  const handoffToken = cookies[OAUTH_HANDOFF_COOKIE] || bodyCode;
  clearCookie(res, OAUTH_HANDOFF_COOKIE, getHandoffCookieOptions());

  try {
    const payload = verifySignedCookieValue(handoffToken);
    if (
      !payload ||
      payload.purpose !== "oauth_handoff" ||
      typeof payload.sub !== "string" ||
      !payload.sub ||
      !claimHandoffCode(payload)
    ) {
      return res.status(401).json({
        success: false,
        message: "Your social sign-in session has expired. Please try again."
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.sub }
    });

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: "User account not found or disabled."
      });
    }

    // A brand-new social account (made in the last 15 minutes, no profile yet)
    // is sent to My profile first so the person can complete it.
    const profile = await prisma.profile.findUnique({
      where: { userId: user.id },
      select: { id: true }
    });
    const isNewUser =
      !profile &&
      Date.now() - new Date(user.createdAt).getTime() < 15 * 60 * 1000;

    return res.json({
      success: true,
      message: "Login successful.",
      token: createToken(user),
      user: publicUser(user),
      needsRoleSelection: Boolean(user.needsRoleSelection),
      isNewUser
    });
  } catch (error) {
    console.error("OAuth session handoff failed:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to complete social sign-in right now."
    });
  }
});

router.post("/select-role", authenticateToken, async (req, res) => {
  try {
    const role = req.body?.role;

    if (!["JOB_SEEKER", "COMPANY"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid account type."
      });
    }

    const existing = await prisma.user.findUnique({
      where: { id: req.auth.userId }
    });

    if (!existing || !existing.isActive) {
      return res.status(404).json({
        success: false,
        message: "User account not found or disabled."
      });
    }

    const updatedUser = await prisma.user.update({
      where: { id: existing.id },
      data: {
        role,
        needsRoleSelection: false
      }
    });

    return res.json({
      success: true,
      message: "Account role saved.",
      token: createToken(updatedUser),
      user: publicUser(updatedUser)
    });
  } catch (error) {
    console.error("Select role failed:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to save your account role right now."
    });
  }
});

// ========================================
// FORGOT PASSWORD
// ========================================

// Step 1: email a reset code. The reply is the same whether or not the
// email has an account, so this can't be used to find out who is registered.
router.post("/forgot-password", emailSendLimiter, async (req, res) => {
  const genericReply = {
    success: true,
    message: "If an account exists for this email, a reset code has been sent."
  };

  try {
    const email = normalizeEmail(req.body?.email);

    if (!email || email.length > 180 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address."
      });
    }

    const user = await prisma.user.findUnique({ where: { email } });

    if (!user || !user.isActive) {
      return res.json(genericReply);
    }

    await sendAndSaveOtp(email, "reset");

    return res.json(genericReply);
  } catch (error) {
    if (error.status === 429) {
      return res.status(429).json({ success: false, message: error.message });
    }

    console.error("Forgot password failed:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to send a reset code right now. Please try again later."
    });
  }
});

// Step 2: check the code and set the new password.
router.post("/reset-password", async (req, res) => {
  try {
    const email = normalizeEmail(req.body?.email);
    const otp = String(req.body?.otp || "").trim();
    const newPassword = req.body?.newPassword;

    if (!email || !/^\d{6}$/.test(otp)) {
      return res.status(400).json({
        success: false,
        message: "Enter your email and the six-digit code."
      });
    }

    if (
      typeof newPassword !== "string" ||
      newPassword.length < 8 ||
      newPassword.length > 72
    ) {
      return res.status(400).json({
        success: false,
        message: "New password must contain between 8 and 72 characters."
      });
    }

    const result = await checkOtp(email, otp, "reset");

    if (!result.ok) {
      return res.status(400).json({ success: false, message: result.message });
    }

    const user = await prisma.user.findUnique({ where: { email } });

    if (!user || !user.isActive) {
      return res.status(400).json({
        success: false,
        message: "Unable to reset the password for this account."
      });
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        // Receiving the code proves the person controls this inbox.
        emailVerified: true
      }
    });

    // Any pending login code is no longer needed.
    await prisma.emailOtp.deleteMany({ where: { email } });

    return res.json({
      success: true,
      message: "Your password has been reset. You can now log in."
    });
  } catch (error) {
    console.error("Reset password failed:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to reset your password right now."
    });
  }
});

module.exports = router;
