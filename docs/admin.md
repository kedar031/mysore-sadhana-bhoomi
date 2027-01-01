# Admin upload (no database)

You can run a small **password-protected admin** on Vercel without Firestore or any database.

- **Password check** happens in **`api/admin-login.js`** (server-side).
- Store only a **SHA-256 hash** of the password in Vercel environment variables — not the plain password, and **never** put the hash in the public repo.
- After login, an **HttpOnly cookie** (HMAC-signed) gates **`api/admin-chintana.js`**, which commits the PDF and updated catalog to GitHub via API.

Public URL (after deploy): **`/admin/`** — not linked from the site menu. `noindex` is set on the page.

After **publish** or **delete**, the browser goes to **`/admin/done.html`** so the form is not left filled (avoids accidental republish).

**Delete:** on the admin page, use the red **Delete entry** section — enter the catalog `id`, check the box, confirm. Removes the JSON row and the PDF under `documents/chintana/` (uses `transcriptUrl` from the catalog).

## What does *not* work

| Approach | Problem |
|----------|---------|
| SHA-256 hash **in JavaScript / HTML** | Anyone can read source, crack offline, or fake “logged in” |
| Login with only `python3 -m http.server` | No `/api/*` unless you use **`vercel dev`** |

## One-time Vercel setup

In the Vercel project → **Settings → Environment Variables** (Production):

| Variable | Example | Notes |
|----------|---------|--------|
| `ADMIN_PASSWORD_HASH` | 64-char hex | `echo -n 'YourSecretPassword' \| shasum -a 256` |
| `ADMIN_SESSION_SECRET` | long random string | e.g. `openssl rand -hex 32` |
| `GITHUB_TOKEN` | `github_pat_…` | Fine-scoped PAT: **contents read/write** on this repo only |
| `GITHUB_REPO` | `kedar031/mysore-sadhana-bhoomi` | `owner/repo` |
| `ADMIN_GIT_BRANCH` | `main` | Optional; default `main`. Use a branch name if you prefer PR workflow later |

Redeploy after setting variables.

**GitHub token:** create under GitHub → Settings → Developer settings → Fine-grained token → this repository → Contents: Read and write.

## Local test with APIs

```bash
npx vercel dev
```

Open http://localhost:3000/admin/

## Security notes

- Use a **strong** password; SHA-256 alone is weak if the password is guessable.
- Rotate password by changing `ADMIN_PASSWORD_HASH` and redeploying.
- Publishing goes **straight to the branch** (`main` by default). For review-first workflow, set `ADMIN_GIT_BRANCH` to a dedicated branch and merge via PR, or extend the API to open a PR.
- Limit who receives the password; prefer **inbox + PR** for most contributors and reserve admin for trusted editors.

## Alternatives (no server code)

- **`documents/chintana/inbox/`** + **`scripts/sync-chintana-inbox.py`** + pull request
- WhatsApp: PDF + KN/EN metadata → someone commits