# Adding content to Chintana-Manthana

Chintana-Manthana is the public catalog of transcripts, notes, and recordings from patha. The live page is `chintana-manthana.html`. It loads entries from `data/chintana-catalog.json`.

Every public entry needs **both Kannada and English** text in the catalog (titles and summaries). The main document can be Kannada-only (for example a PDF).

## Quick checklist

1. Add the file (usually a PDF) under `documents/chintana/`.
2. Set `"pageUrl": "chintana/read.html?id=your-id"` — one shared reader loads the PDF from the catalog (no new HTML per article).
3. Add one object to the `items` array in `data/chintana-catalog.json`.
4. Set the top-level `updated` date in that JSON file.
5. Preview locally, then open a pull request (do not push straight to `main`).

## Step 1 — Store the document

- Put PDFs in `documents/chintana/`.
- Use a short, URL-friendly name: `documents/chintana/your-topic.pdf`.

Other formats are possible if you link to them from `transcriptUrl`, but PDF + embedded reader is what we use today.

## Step 2 — Reader page

Use the shared reader: **`chintana/read.html?id=your-id`** (must match the catalog `id` and `transcriptUrl` PDF).

Legacy per-article pages (e.g. `chintana/daana-moola.html`) still work but new entries should use `read.html`.

You can omit `pageUrl` and only set `transcriptUrl`; the catalog will still show a PDF link.

## Step 3 — Catalog entry

Edit `data/chintana-catalog.json`. Append an object to the `items` array.

| Field | Required | Notes |
|--------|----------|--------|
| `id` | Yes | Unique slug for anchors/search, e.g. `"dana"`. Lowercase, no spaces. |
| `titleKn` / `titleEn` | Yes | Card title in both languages. |
| `granthaKn` / `granthaEn` | Yes | Short line for text or topic, e.g. which grantha or “Patha discussion”. |
| `summaryKn` / `summaryEn` | Yes | One or two sentences for the catalog card. |
| `compiledByKn` / `compiledByEn` | No | Who compiled the notes, if known. |
| `topics` | No | Array of lowercase tags for search, e.g. `["dana", "ethics"]`. |
| `status` | No | e.g. `"published"`, `"draft"`, or `"sample"`. |
| `pageUrl` | No | Reader page, e.g. `"chintana/daana-moola.html"`. |
| `transcriptUrl` | No | Direct file, e.g. `"documents/chintana/daana-moola.pdf"`. |
| `videoUrl` | No | YouTube or other recording URL. |

Example (abbreviated):

```json
{
  "id": "dana",
  "titleKn": "…",
  "titleEn": "…",
  "granthaKn": "…",
  "granthaEn": "…",
  "summaryKn": "…",
  "summaryEn": "…",
  "compiledByKn": "…",
  "compiledByEn": "…",
  "topics": ["dana"],
  "status": "published",
  "pageUrl": "chintana/read.html?id=dana",
  "transcriptUrl": "documents/chintana/daana-moola.pdf",
  "videoUrl": ""
}
```

Set `"updated": "YYYY-MM-DD"` at the top level of the JSON file.

Cards are sorted by English title on the page. **Read** uses `pageUrl`; **PDF** uses `transcriptUrl`.

## Step 4 — Preview locally

The catalog is loaded with `fetch`, so open the site through a local server (not `file://`):

```bash
python3 -m http.server 8000
```

Visit:

- http://localhost:8000/chintana-manthana.html — catalog and search
- http://localhost:8000/chintana/read.html?id=your-id — reader page

Toggle **English** / **ಕನ್ನಡ** and check both languages on the reader page.

## Step 5 — Publish

Follow the usual workflow in [onboarding.md](./onboarding.md): branch, commit, pull request. In the PR, say you added or updated a Chintana-Manthana entry and which files changed.

## Sending content without GitHub

You can send the PDF, titles, summaries (Kannada + English), and optional video link in the group. Someone with repo access can add the files and JSON entry for you.

## Self-service (inbox + script)

For contributors who can use git but should not hand-edit JSON:

1. Put the PDF in **`documents/chintana/inbox/`** with a slug filename (`my-topic.pdf`).
2. Add a row to **`documents/chintana/inbox/manifest.csv`** (titles and summaries in KN + EN). See **`documents/chintana/inbox/README.md`**.
3. Run **`python3 scripts/sync-chintana-inbox.py`** — copies PDFs and updates `data/chintana-catalog.json`.
4. Open a pull request.

### Fully non-technical upload (options)

The site is static on GitHub, so there is no “upload button” on the live website without adding a backend. Practical options:

| Approach | Who uploads | You approve |
|----------|-------------|-------------|
| **Inbox + PR** (above) | Collaborator with GitHub | Review PR |
| **WhatsApp / group** | Anyone sends PDF + KN/EN text | You or a peer runs inbox/JSON |
| **Google Form → Sheet** | Anyone fills form + Drive link | Weekly: copy into inbox/JSON |
| **GitHub issue template** | Collaborator attaches PDF | You merge via script |

A future step could be a small **GitHub Action** that builds the catalog when a PR only touches `inbox/` + `manifest.csv`.

### Password admin (Vercel, no database)

Trusted editors can use **`/admin/`** after **[admin.md](./admin.md)** env setup. Password is verified with a **SHA-256 hash in Vercel env**, not in the repo.