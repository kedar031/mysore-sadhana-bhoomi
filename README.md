# Vasishtatapovana

A bilingual static site for [vasishtatapovana.in](https://www.vasishtatapovana.in) — the tapovana project at K. Shettihalli, Srirangapatna. Kannada is the default. English is available from the language button.

## Run locally

No build step and no npm dependencies.

```bash
python3 -m http.server 8000
```

Then visit http://localhost:8000.

## Chintana-Manthana

English instructions for adding transcripts and notes: **[docs/chintana-manthana.md](docs/chintana-manthana.md)**.

## Home page — recent update strip

Edit **`data/site-updates.json`**. The first visible item is shown under the header on `index.html` only. Each item needs `textKn` / `textEn` and optional `showUntil` (`YYYY-MM-DD`) to hide automatically. Set `"contactLink": true` to append a link to `#contact`.

## Deploy to Vercel

Import this repository as a static site. The project root is the repository root. No build command is required. The entry page is `index.html`.

Serverless routes in `api/` power optional **Chintana admin** (`/admin/`). Configure env vars per **[docs/admin.md](docs/admin.md)**.