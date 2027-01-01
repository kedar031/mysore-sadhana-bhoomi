const crypto = require("crypto");

const SESSION_MAX_AGE_MS = 12 * 60 * 60 * 1000;
const COOKIE_NAME = "vtp_admin";

function sha256Hex(value) {
  return crypto.createHash("sha256").update(value, "utf8").digest("hex");
}

function verifyPassword(password) {
  const expected = (process.env.ADMIN_PASSWORD_HASH || "").trim().toLowerCase();
  if (!expected || !password) return false;
  const got = sha256Hex(password).toLowerCase();
  if (got.length !== expected.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(got, "hex"), Buffer.from(expected, "hex"));
  } catch {
    return false;
  }
}

function signSession() {
  const secret = process.env.ADMIN_SESSION_SECRET || "";
  if (!secret) return null;
  const issued = String(Date.now());
  const sig = crypto.createHmac("sha256", secret).update(issued).digest("hex");
  return `${issued}.${sig}`;
}

function verifySessionToken(token) {
  const secret = process.env.ADMIN_SESSION_SECRET || "";
  if (!secret || !token) return false;
  const [issued, sig] = token.split(".");
  if (!issued || !sig) return false;
  const expected = crypto.createHmac("sha256", secret).update(issued).digest("hex");
  if (sig.length !== expected.length) return false;
  try {
    if (!crypto.timingSafeEqual(Buffer.from(sig, "hex"), Buffer.from(expected, "hex"))) return false;
  } catch {
    return false;
  }
  const age = Date.now() - Number(issued);
  return Number.isFinite(age) && age >= 0 && age <= SESSION_MAX_AGE_MS;
}

function parseCookies(header) {
  const out = {};
  if (!header) return out;
  header.split(";").forEach((part) => {
    const i = part.indexOf("=");
    if (i === -1) return;
    const key = part.slice(0, i).trim();
    const val = part.slice(i + 1).trim();
    out[key] = decodeURIComponent(val);
  });
  return out;
}

function sessionCookie(token) {
  const secure = process.env.VERCEL === "1" ? "; Secure" : "";
  return `${COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${SESSION_MAX_AGE_MS / 1000}${secure}`;
}

function clearSessionCookie() {
  const secure = process.env.VERCEL === "1" ? "; Secure" : "";
  return `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${secure}`;
}

function isAdminRequest(req) {
  const cookies = parseCookies(req.headers.cookie || "");
  return verifySessionToken(cookies[COOKIE_NAME]);
}

function json(res, status, body, extraHeaders = {}) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  Object.entries(extraHeaders).forEach(([k, v]) => res.setHeader(k, v));
  res.end(JSON.stringify(body));
}

module.exports = {
  COOKIE_NAME,
  verifyPassword,
  signSession,
  isAdminRequest,
  sessionCookie,
  clearSessionCookie,
  json,
  sha256Hex,
};