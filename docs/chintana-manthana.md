# Adding content to Chintana-Manthana

Chintana-Manthana is the public catalog of transcripts, notes, and recordings from patha. The live page is `chintana-manthana.html`. It loads entries from `data/chintana-catalog.json`.

Every public entry needs **both Kannada and English** text in the catalog (titles and summaries). The main document can be Kannada-only (for example a PDF).

## Quick checklist

1. Add the file (usually a PDF) under `documents/chintana/`.
2. (Recommended) Add a reader page under `chintana/` by copying `chintana/daana-moola.html`.
3. Add one object to the `items` array in `data/chintana-catalog.json`.
4. Set the top-level `updated` date in that JSON file.
5. Preview locally, then open a pull request (do not push straight to `main`).

## Step 1 — Store the document

- Put PDFs in `documents/chintana/`.
- Use a short, URL-friendly name: `documents/chintana/your-topic.pdf`.

Other formats are possible if you link to them from `transcriptUrl`, but PDF + embedded reader is what we use today.

## Step 2 — Reader page (optional but recommended)

A reader page gives a nice on-site experience (embedded PDF, download button, bilingual chrome).

1. Copy `chintana/daana-moola.html` to `chintana/your-topic.html`.
2. Update in that file:
   - `data-title-kn` / `data-title-en` on `<html>`
   - `<title>` and `<meta name="description">`
   - Brand subtitle (`<small>` under the header)
   - Section heading and `transcript-meta` (source, compiler, date)
   - All paths to the PDF (`../documents/chintana/your-topic.pdf`)
   - Kannada/English strings in `<span class="kn">` and `<span class="en">` pairs (same pattern as the rest of the site)

You can skip the reader page and only set `transcriptUrl` in the catalog; the catalog will still show a PDF link.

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
  "pageUrl": "chintana/daana-moola.html",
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
- http://localhost:8000/chintana/your-topic.html — reader page

Toggle **English** / **ಕನ್ನಡ** and check both languages on the reader page.

## Step 5 — Publish

Follow the usual workflow in [onboarding.md](./onboarding.md): branch, commit, pull request. In the PR, say you added or updated a Chintana-Manthana entry and which files changed.

## Sending content without GitHub

You can send the PDF, titles, summaries (Kannada + English), and optional video link in the group. Someone with repo access can add the files and JSON entry for you.