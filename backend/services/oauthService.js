const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const { prisma } = require("../config/db");

const OAUTH_STATE_COOKIE = "ventrix_oauth_state";
const OAUTH_HANDOFF_COOKIE = "ventrix_oauth_handoff";

function hasRealValue(value) {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  return !/^(your[-_]|replace[-_]|placeholder|<.+>)/i.test(trimmed);
}

function getFrontendUrl() {
  const raw = (process.env.FRONTEND_URL || "").split(",")[0].trim();
  return (raw || "http://localhost:3000").replace(/\/+$/, "");
}

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET is not configured.");
  }
  return secret;
}

function getGoogleConfig() {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const redirectUri = process.env.GOOGLE_REDIRECT_URI;

  if (
    !hasRealValue(clientId) ||
    !hasRealValue(clientSecret) ||
    !hasRealValue(redirectUri)
  ) {
    return null;
  }

  return {
    clientId: clientId.trim(),
    clientSecret: clientSecret.trim(),
    redirectUri: redirectUri.trim()
  };
}

function getLinkedInConfig() {
  const clientId = process.env.LINKEDIN_CLIENT_ID;
  const clientSecret = process.env.LINKEDIN_CLIENT_SECRET;
  const redirectUri = process.env.LINKEDIN_REDIRECT_URI;

  if (
    !hasRealValue(clientId) ||
    !hasRealValue(clientSecret) ||
    !hasRealValue(redirectUri)
  ) {
    return null;
  }

  return {
    clientId: clientId.trim(),
    clientSecret: clientSecret.trim(),
    redirectUri: redirectUri.trim()
  };
}

function parseCookies(cookieHeader) {
  const cookies = {};
  if (typeof cookieHeader !== "string" || !cookieHeader) {
    return cookies;
  }

  for (const part of cookieHeader.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const rawValue = part.slice(idx + 1).trim();
    if (!key) continue;
    try {
      cookies[key] = decodeURIComponent(rawValue);
    } catch {
      cookies[key] = rawValue;
    }
  }

  return cookies;
}

function getOAuthStateCookieOptions() {
  const isProduction = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: isProduction,
    path: "/api/v1/auth",
    maxAge: 10 * 60 * 1000
  };
}

function getHandoffCookieOptions() {
  const isProduction = process.env.NODE_ENV === "production";
  const frontendIsHttps = getFrontendUrl().startsWith("https://");
  return {
    httpOnly: true,
    sameSite: isProduction && frontendIsHttps ? "none" : "lax",
    secure: isProduction && frontendIsHttps,
    path: "/api/v1/auth",
    maxAge: 2 * 60 * 1000
  };
}

function createSignedCookieValue(payload, expiresIn) {
  return jwt.sign(payload, getJwtSecret(), { expiresIn });
}

function verifySignedCookieValue(token) {
  if (typeof token !== "string" || !token) return null;
  try {
    return jwt.verify(token, getJwtSecret());
  } catch {
    return null;
  }
}

function timingSafeMatch(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  return bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB);
}

function generatePkcePair() {
  const codeVerifier = crypto.randomBytes(32).toString("base64url");
  const codeChallenge = crypto
    .createHash("sha256")
    .update(codeVerifier)
    .digest("base64url");
  return { codeVerifier, codeChallenge };
}

function buildGoogleAuthUrl(config, state, codeChallenge) {
  const params = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: config.redirectUri,
    response_type: "code",
    scope: "openid email profile",
    state,
    code_challenge: codeChallenge,
    code_challenge_method: "S256",
    prompt: "select_account"
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

function buildLinkedInAuthUrl(config, state) {
  const params = new URLSearchParams({
    response_type: "code",
    client_id: config.clientId,
    redirect_uri: config.redirectUri,
    scope: "openid profile email",
    state
  });
  return `https://www.linkedin.com/oauth/v2/authorization?${params.toString()}`;
}

async function fetchJson(url, options) {
  const response = await fetch(url, options);
  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok || !data) {
    const err = new Error(
      data?.error_description || data?.message || "OAuth provider request failed."
    );
    err.status = response.status;
    throw err;
  }

  return data;
}

async function exchangeGoogleCode(config, code, codeVerifier) {
  const tokenData = await fetchJson("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: config.clientId,
      client_secret: config.clientSecret,
      redirect_uri: config.redirectUri,
      grant_type: "authorization_code",
      code_verifier: codeVerifier
    })
  });

  if (!tokenData.access_token) {
    throw new Error("Google did not return an access token.");
  }

  const userinfo = await fetchJson(
    "https://openidconnect.googleapis.com/v1/userinfo",
    {
      headers: { Authorization: `Bearer ${tokenData.access_token}` }
    }
  );

  return {
    providerAccountId: String(userinfo.sub || "").trim(),
    email: String(userinfo.email || "").trim().toLowerCase(),
    emailVerified: userinfo.email_verified === true,
    name: String(userinfo.name || "").trim()
  };
}

async function exchangeLinkedInCode(config, code) {
  const tokenData = await fetchJson(
    "https://www.linkedin.com/oauth/v2/accessToken",
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code,
        redirect_uri: config.redirectUri,
        client_id: config.clientId,
        client_secret: config.clientSecret
      })
    }
  );

  if (!tokenData.access_token) {
    throw new Error("LinkedIn did not return an access token.");
  }

  const userinfo = await fetchJson("https://api.linkedin.com/v2/userinfo", {
    headers: { Authorization: `Bearer ${tokenData.access_token}` }
  });

  return {
    providerAccountId: String(userinfo.sub || "").trim(),
    email: String(userinfo.email || "").trim().toLowerCase(),
    emailVerified: userinfo.email_verified === true,
    name: String(
      userinfo.name ||
        [userinfo.given_name, userinfo.family_name].filter(Boolean).join(" ") ||
        ""
    ).trim()
  };
}

async function resolveOAuthUser({ provider, providerAccountId, email, name }) {
  const existingLink = await prisma.oAuthAccount.findUnique({
    where: {
      provider_providerAccountId: {
        provider,
        providerAccountId
      }
    },
    include: { user: true }
  });

  if (existingLink) {
    if (!existingLink.user || !existingLink.user.isActive) {
      const err = new Error("This account is disabled. Please contact support.");
      err.status = 403;
      throw err;
    }
    return existingLink.user;
  }

  const existingUser = await prisma.user.findUnique({
    where: { email }
  });

  if (existingUser) {
    if (!existingUser.isActive) {
      const err = new Error("This account is disabled. Please contact support.");
      err.status = 403;
      throw err;
    }

    return prisma.$transaction(async (tx) => {
      await tx.oAuthAccount.create({
        data: {
          userId: existingUser.id,
          provider,
          providerAccountId
        }
      });

      if (!existingUser.emailVerified) {
        return tx.user.update({
          where: { id: existingUser.id },
          data: { emailVerified: true }
        });
      }

      return existingUser;
    });
  }

  const displayName = name || email.split("@")[0] || "VentrixCarros User";

  return prisma.user.create({
    data: {
      name: displayName,
      email,
      passwordHash: null,
      role: "JOB_SEEKER",
      emailVerified: true,
      // The job portal is for job seekers only. Companies sign up on Ventrix Hire.
      needsRoleSelection: false,
      isActive: true,
      oauthAccounts: {
        create: {
          provider,
          providerAccountId
        }
      }
    }
  });
}

module.exports = {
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
};
