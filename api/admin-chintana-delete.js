const { isAdminRequest, json } = require("./_util");
const { repoParts, readCatalog, writeCatalog, deleteRepoFile } = require("./_github");

const SLUG = /^[a-z0-9][a-z0-9-]{0,62}$/;

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    json(res, 405, { error: "Method not allowed" });
    return;
  }
  if (!isAdminRequest(req)) {
    json(res, 401, { error: "Not authenticated" });
    return;
  }
  if (!repoParts()?.token) {
    json(res, 503, { error: "GITHUB_REPO and GITHUB_TOKEN must be set in Vercel" });
    return;
  }

  let body = {};
  try {
    body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
  } catch {
    json(res, 400, { error: "Invalid JSON" });
    return;
  }

  const id = String(body.id || "").trim().toLowerCase();
  if (!SLUG.test(id)) {
    json(res, 400, { error: "Invalid id" });
    return;
  }
  if (body.confirm !== true) {
    json(res, 400, { error: "Set confirm: true to delete" });
    return;
  }

  try {
    const { catalog, sha } = await readCatalog();
    const item = (catalog.items || []).find((row) => row.id === id);
    if (!item) {
      json(res, 404, { error: "Catalog entry not found" });
      return;
    }

    catalog.items = (catalog.items || []).filter((row) => row.id !== id);
    catalog.updated = new Date().toISOString().slice(0, 10);
    await writeCatalog(catalog, sha, `admin: remove catalog entry ${id}`);

    const pdfPath = String(item.transcriptUrl || `documents/chintana/${id}.pdf`)
      .replace(/^\//, "");
    if (pdfPath.startsWith("documents/chintana/") && pdfPath.endsWith(".pdf")) {
      try {
        await deleteRepoFile(pdfPath, `admin: remove chintana PDF ${id}`);
      } catch (e) {
        if (!String(e.message).includes("Not Found")) throw e;
      }
    }

    json(res, 200, { ok: true, id });
  } catch (e) {
    json(res, 500, { error: e.message || "Delete failed" });
  }
};