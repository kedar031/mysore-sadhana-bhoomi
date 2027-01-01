const { isAdminRequest, json } = require("./_util");
const { repoParts, gitBranch, gh, readCatalog, writeCatalog } = require("./_github");

const SLUG = /^[a-z0-9][a-z0-9-]{0,62}$/;

function catalogItem(fields) {
  const id = fields.id;
  return {
    id,
    titleKn: fields.titleKn,
    titleEn: fields.titleEn,
    granthaKn: fields.granthaKn || "ಪಾಠ ಚರ್ಚೆ",
    granthaEn: fields.granthaEn || "Patha discussion",
    summaryKn: fields.summaryKn,
    summaryEn: fields.summaryEn,
    compiledByKn: fields.compiledByKn || "",
    compiledByEn: fields.compiledByEn || "",
    topics: (fields.topics || "")
      .split(/[;,]/)
      .map((t) => t.trim())
      .filter(Boolean),
    status: "published",
    pageUrl: `chintana/read.html?id=${id}`,
    transcriptUrl: `documents/chintana/${id}.pdf`,
    videoUrl: "",
  };
}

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
    json(res, 400, { error: "Invalid id (lowercase letters, numbers, hyphens)" });
    return;
  }
  const required = ["titleKn", "titleEn", "summaryKn", "summaryEn", "pdfBase64"];
  for (const key of required) {
    if (!body[key]) {
      json(res, 400, { error: `Missing ${key}` });
      return;
    }
  }

  const pdfPath = `documents/chintana/${id}.pdf`;
  const branch = gitBranch();

  try {
    const { catalog, sha: catalogSha } = await readCatalog();

    const item = catalogItem({ ...body, id });
    const items = (catalog.items || []).filter((row) => row.id !== id);
    items.push(item);
    items.sort((a, b) => (a.titleEn || "").localeCompare(b.titleEn || "", "en", { sensitivity: "base" }));
    catalog.items = items;
    catalog.updated = new Date().toISOString().slice(0, 10);

    const pdfBody = {
      message: `admin: add chintana PDF ${id}`,
      content: String(body.pdfBase64).replace(/\s/g, ""),
      branch,
    };
    let pdfSha;
    try {
      const prev = await gh(pdfPath);
      pdfSha = prev.sha;
    } catch (e) {
      if (!String(e.message).includes("Not Found")) throw e;
    }
    if (pdfSha) pdfBody.sha = pdfSha;
    await gh(pdfPath, { method: "PUT", body: pdfBody });

    await writeCatalog(catalog, catalogSha, `admin: catalog entry ${id}`);

    json(res, 200, {
      ok: true,
      id,
      pageUrl: `chintana/read.html?id=${id}`,
    });
  } catch (e) {
    json(res, 500, { error: e.message || "Publish failed" });
  }
};