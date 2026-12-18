# Working on the vasishtatapovan.in website

The public address being prepared is [www.vasishtatapovan.in](https://www.vasishtatapovan.in). The project is a small static website: Kannada is the default, and English is available from the language button.

Repository: [github.com/kedar031/mysore-sadhana-bhoomi](https://github.com/kedar031/mysore-sadhana-bhoomi)

Pages:

- `index.html` — Vasishtatapovana, the home page
- `about.html` — About me
- `patha.html` — Current activities, including the patha timetable
- `chintana-manthana.html` — Chintana-Manthana catalog (patha transcripts and notes)

There is no build step and no npm install.

## Two ways to help

**Sending content.** Dhyana text, transcripts and YouTube links can be sent in the group or as a file. A GitHub account is not required for this. Open work is on the [activity tracker](https://docs.google.com/spreadsheets/d/1VCSCNYuHwxVuNR7t_vSaqURGg_doG5ARdLRGtUG2trU/edit?gid=0#gid=0) (Google Sheet).

**Editing the site.** This needs a GitHub account. Send your GitHub username, the short name such as `kedar031`, not an email address. You will be added as a collaborator with permission to write. Admin access is not needed.

The live site changes only after a pull request is reviewed. Please do not commit directly to `main`.

## A small text change, from the GitHub website

1. Accept the collaborator invite from email.
2. Open the file you need to change.
3. Use the pencil icon.
4. Make the change.
5. Choose **Create a new branch** and open a pull request. Do not commit straight to `main`.
6. In the pull request, say which page changed, and that you read it in Kannada and in English.

## A larger change, on your own computer

```bash
git clone git@github.com:kedar031/mysore-sadhana-bhoomi.git
cd mysore-sadhana-bhoomi
git checkout -b a-short-name-for-the-change
python3 -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000). Also open [http://localhost:8000/about.html](http://localhost:8000/about.html) and [http://localhost:8000/patha.html](http://localhost:8000/patha.html). Use the language button and read both languages.

When the change is ready:

```bash
git add patha.html
git commit -m "Add the dhyana sessions to current activities"
git push -u origin HEAD
```

Then open a pull request on GitHub. Say which page changed and that both languages were checked. 

## While editing

- New text needs both languages. In the HTML, Kannada is inside `class="kn"` and English is inside `class="en"`.
- About me and Current activities stay on their own pages. Do not add them to the Vasishtatapovana home page.
- Do not change the bank account, the UPI QR, or the phone number unless that was asked for.
- The activity tracker and this note are for the group. They do not belong on the public website.
- **Chintana-Manthana:** see **[chintana-manthana.md](./chintana-manthana.md)** (English) for how to add PDFs, catalog JSON, and reader pages.
- **Home recent update:** edit `data/site-updates.json` (Kannada + English text; optional `showUntil` date). Home page only.
