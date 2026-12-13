# Vasishtatapovana

A bilingual static site for [vasishtatapovana.in](https://www.vasishtatapovana.in) — the tapovana project at K. Shettihalli, Srirangapatna. Kannada is the default. English is available from the language button.

## Run locally

No build step and no npm dependencies.

```bash
python3 -m http.server 8000
```

Then visit http://localhost:8000.

## Chintana-Manthana (adding a transcript)

Public catalog: `chintana-manthana.html` loads `data/chintana-catalog.json`.

1. Add a PDF (or other file) under `documents/chintana/`.
2. Optionally copy `chintana/daana-moola.html` as a new reader page under `chintana/` and point its embed/download paths at your file.
3. Append an object to the `items` array in `data/chintana-catalog.json` with at least `id`, `titleKn` / `titleEn`, `granthaKn` / `granthaEn`, `summaryKn` / `summaryEn`, and links:
   - `pageUrl` — reader page (e.g. `chintana/your-topic.html`)
   - `transcriptUrl` — direct file (e.g. `documents/chintana/your-topic.pdf`)
   - `videoUrl` — optional YouTube or other recording
4. Set top-level `updated` in the JSON to the publish date (shown on the catalog page).

Preview with `python3 -m http.server` so the catalog JSON can be fetched.

## Deploy to Vercel

Import this repository as a static site. The project root is the repository root. No build command is required. The entry page is `index.html`.