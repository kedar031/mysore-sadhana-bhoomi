const { isAdminRequest, json } = require("./_util");

module.exports = async function handler(req, res) {
  if (req.method !== "GET") {
    json(res, 405, { error: "Method not allowed" });
    return;
  }
  const configured = Boolean(process.env.ADMIN_PASSWORD_HASH && process.env.ADMIN_SESSION_SECRET);
  json(res, 200, { configured, authenticated: isAdminRequest(req) });
};