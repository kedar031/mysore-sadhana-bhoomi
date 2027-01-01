const { isAdminRequest, json } = require("./_util");

const SLUG = /^[a-z0-9][a-z0-9-]{0,62}$/;

function repoParts() {
  const slug = process.env.GITHUB_REPO || "";
  const [owner, repo] = slug.split("/");
  if (!owner || !repo) return null;
  return { owner, repo, token: process.env.GITHUB_TOKEN || "" };
}

async function gh(path, { method = "GET", body } = {}) {
  const parts = repoParts();
  if (!parts?.token) throw new Error("GitHub not configured");
  const url = `https://api.github.com/repos/${parts.owner}/${parts.repo}/contents/${path}`;
  const response = await fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${parts.token}`,
      Accept: "application/vnd.github+json",
      "Content-Type": "application/json",
      "User-Agent": "vasishtatapovana-admin",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const msg = data.message || response.statusText;
    throw new Error(msg);
  }
  return data;
}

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
  const catalogPath = "data/chintana-catalog.json";
  const branch = process.env.ADMIN_GIT_BRANCH || "main";

  try {
    let catalogSha;
    let catalog = { updated: new Date().toISOString().slice(0, 10), items: [] };
    try {
      const existing = await gh(catalogPath);
      catalogSha = existing.sha;
      catalog = JSON.parse(Buffer.from(existing.content, "base64").toString("utf8"));
    } catch (e) {
      if (!String(e.message).includes("Not Found")) throw e;
    }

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

    const catBody = {
      message: `admin: catalog entry ${id}`,
      content: Buffer.from(JSON.stringify(catalog, null, 2) + "\n", "utf8").toString("base64"),
      branch,
    };
    if (catalogSha) catBody.sha = catalogSha;
    await gh(catalogPath, { method: "PUT", body: catBody });

    json(res, 200, {
      ok: true,
      id,
      pageUrl: `chintana/read.html?id=${id}`,
    });
  } catch (e) {
    json(res, 500, { error: e.message || "Publish failed" });
  }
};