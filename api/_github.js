function repoParts() {
  const slug = process.env.GITHUB_REPO || "";
  const [owner, repo] = slug.split("/");
  if (!owner || !repo) return null;
  return { owner, repo, token: process.env.GITHUB_TOKEN || "" };
}

function gitBranch() {
  return process.env.ADMIN_GIT_BRANCH || "main";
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

async function readCatalog() {
  const catalogPath = "data/chintana-catalog.json";
  try {
    const existing = await gh(catalogPath);
    return {
      catalog: JSON.parse(Buffer.from(existing.content, "base64").toString("utf8")),
      sha: existing.sha,
    };
  } catch (e) {
    if (String(e.message).includes("Not Found")) {
      return { catalog: { updated: new Date().toISOString().slice(0, 10), items: [] }, sha: null };
    }
    throw e;
  }
}

async function writeCatalog(catalog, catalogSha, message) {
  const catalogPath = "data/chintana-catalog.json";
  const catBody = {
    message,
    content: Buffer.from(JSON.stringify(catalog, null, 2) + "\n", "utf8").toString("base64"),
    branch: gitBranch(),
  };
  if (catalogSha) catBody.sha = catalogSha;
  await gh(catalogPath, { method: "PUT", body: catBody });
}

async function deleteRepoFile(path, message) {
  const file = await gh(path);
  await gh(path, {
    method: "DELETE",
    body: { message, sha: file.sha, branch: gitBranch() },
  });
}

module.exports = {
  repoParts,
  gitBranch,
  gh,
  readCatalog,
  writeCatalog,
  deleteRepoFile,
};