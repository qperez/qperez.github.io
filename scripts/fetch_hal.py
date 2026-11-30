#!/usr/bin/env python3
"""Fetch Quentin Perez's publications from the HAL API into _data/publications.json."""
import json
import sys
import urllib.parse
import urllib.request
from pathlib import Path

HAL_ID = "quentin-perez"
FIELDS = ",".join([
    "halId_s", "title_s", "authFullName_s", "producedDateY_i", "docType_s",
    "journalTitle_s", "conferenceTitle_s", "bookTitle_s", "uri_s", "doiId_s",
    "fileMain_s", "keyword_s", "openAccess_bool",
])
TYPES = {
    "ART": "Journal article", "COMM": "Conference paper", "POSTER": "Poster",
    "PROCEEDINGS": "Proceedings", "OUV": "Book", "COUV": "Book chapter",
    "THESE": "PhD thesis", "HDR": "HDR", "MEM": "Master's thesis",
    "REPORT": "Report", "DOUV": "Edited book", "UNDEFINED": "Preprint",
    "SOFTWARE": "Software", "PRESCONF": "Presentation", "OTHER": "Other",
}
OUT = Path(__file__).resolve().parent.parent / "_data" / "publications.json"


def first(value):
    return value[0] if isinstance(value, list) else (value or "")


def main():
    params = urllib.parse.urlencode({
        "q": f"authIdHal_s:{HAL_ID}", "rows": 500, "wt": "json",
        "fl": FIELDS, "sort": "producedDateY_i desc",
    })
    with urllib.request.urlopen(f"https://api.archives-ouvertes.fr/search/?{params}", timeout=60) as r:
        docs = json.load(r)["response"]["docs"]
    if not docs:
        sys.exit("HAL returned no documents; refusing to overwrite the data file.")

    pubs = []
    for d in docs:
        code = d.get("docType_s", "OTHER")
        pubs.append({
            "id": d.get("halId_s", ""),
            "title": first(d.get("title_s")),
            "authors": d.get("authFullName_s", []),
            "year": d.get("producedDateY_i"),
            "type": TYPES.get(code, code.title()),
            "venue": d.get("journalTitle_s") or d.get("conferenceTitle_s") or d.get("bookTitle_s") or "",
            "url": d.get("uri_s", ""),
            "pdf": d.get("fileMain_s", ""),
            "doi": d.get("doiId_s", ""),
            "keywords": d.get("keyword_s", []),
        })
    pubs.sort(key=lambda p: (-(p["year"] or 0), p["title"].lower()))
    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text(json.dumps(pubs, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {len(pubs)} publications to {OUT}")


if __name__ == "__main__":
    main()
