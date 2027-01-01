#!/usr/bin/env python3
"""Merge documents/chintana/inbox/*.pdf + manifest.csv into catalog JSON."""

from __future__ import annotations

import csv
import json
import re
import shutil
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
INBOX = ROOT / "documents" / "chintana" / "inbox"
OUT_DIR = ROOT / "documents" / "chintana"
CATALOG = ROOT / "data" / "chintana-catalog.json"
MANIFEST = INBOX / "manifest.csv"
SLUG = re.compile(r"^[a-z0-9][a-z0-9-]{0,62}$")


def load_catalog() -> dict:
    if CATALOG.exists():
        return json.loads(CATALOG.read_text(encoding="utf-8"))
    return {"updated": str(date.today()), "items": []}


def main() -> None:
    if not MANIFEST.exists():
        print("No manifest.csv in inbox.")
        return

    catalog = load_catalog()
    by_id = {item["id"]: item for item in catalog.get("items", [])}
    added = 0

    with MANIFEST.open(encoding="utf-8", newline="") as fh:
        for row in csv.DictReader(fh):
            row = {k: (v or "").strip() for k, v in row.items()}
            entry_id = row.get("id", "")
            filename = row.get("filename", "")
            if not entry_id or not filename:
                continue
            if not SLUG.match(entry_id):
                raise SystemExit(f"Invalid id: {entry_id!r}")
            src = INBOX / filename
            if not src.is_file():
                raise SystemExit(f"Missing inbox PDF: {src}")
            dest_name = f"{entry_id}.pdf"
            shutil.copy2(src, OUT_DIR / dest_name)
            item = {
                "id": entry_id,
                "titleKn": row["titleKn"],
                "titleEn": row["titleEn"],
                "granthaKn": row.get("granthaKn") or "ಪಾಠ ಚರ್ಚೆ",
                "granthaEn": row.get("granthaEn") or "Patha discussion",
                "summaryKn": row["summaryKn"],
                "summaryEn": row["summaryEn"],
                "compiledByKn": row.get("compiledByKn", ""),
                "compiledByEn": row.get("compiledByEn", ""),
                "topics": [t.strip() for t in row.get("topics", "").split(";") if t.strip()],
                "status": "published",
                "pageUrl": f"chintana/read.html?id={entry_id}",
                "transcriptUrl": f"documents/chintana/{dest_name}",
                "videoUrl": "",
            }
            by_id[entry_id] = item
            added += 1
            print(f"Synced {entry_id}")

    catalog["items"] = sorted(by_id.values(), key=lambda x: x["titleEn"].lower())
    catalog["updated"] = str(date.today())
    CATALOG.write_text(json.dumps(catalog, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Catalog updated ({added} inbox row(s) processed).")


if __name__ == "__main__":
    main()