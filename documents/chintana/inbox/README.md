# Chintana inbox (self-service)

Contributors who cannot edit GitHub directly can still prepare uploads here.

## Steps

1. Save the PDF with a **short English slug** name, e.g. `my-topic.pdf` (lowercase, hyphens only).
2. Copy it into this folder: `documents/chintana/inbox/`.
3. Add one line to `manifest.csv` (UTF-8) using the header row as a guide.
4. Ask a repo collaborator to run from the project root:

   ```bash
   python3 scripts/sync-chintana-inbox.py
   ```

   That copies PDFs into `documents/chintana/`, appends catalog rows, and uses the shared reader page `chintana/read.html?id=…`.

5. Open a pull request with the changed files (or send the manifest + PDF in the WhatsApp group).

## manifest.csv columns

`id,titleKn,titleEn,summaryKn,summaryEn,compiledByKn,compiledByEn,topics,filename`

- **id** — same as filename without `.pdf` (e.g. `my-topic`).
- **topics** — optional, semicolon-separated (e.g. `dharma;karma`).
- **filename** — must match the PDF in this inbox folder.

Kannada and English titles and summaries are required for the public catalog.