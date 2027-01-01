const {
  verifyPassword,
  signSession,
  sessionCookie,
  clearSessionCookie,
  json,
} = require("./_util");

module.exports = async function handler(req, res) {
  if (req.method === "DELETE" || req.method === "POST" && req.url?.includes("logout")) {
    json(res, 200, { ok: true }, { "Set-Cookie": clearSessionCookie() });
    return;
  }
  if (req.method !== "POST") {
    json(res, 405, { error: "Method not allowed" });
    return;
  }

  let body = {};
  try {
    body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
  } catch {
    json(res, 400, { error: "Invalid JSON" });
    return;
  }

  if (!process.env.ADMIN_PASSWORD_HASH || !process.env.ADMIN_SESSION_SECRET) {
    json(res, 503, { error: "Admin is not configured on this deployment" });
    return;
  }

  if (!verifyPassword(body.password || "")) {
    json(res, 401, { error: "Invalid password" });
    return;
  }

  const token = signSession();
  if (!token) {
    json(res, 503, { error: "Session secret missing" });
    return;
  }

  json(res, 200, { ok: true }, { "Set-Cookie": sessionCookie(token) });
};