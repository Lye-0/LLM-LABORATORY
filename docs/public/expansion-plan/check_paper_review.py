"""Compare the per-paper educational review with the frozen Phase 3.2 catalog."""
import csv
from collections import Counter
from pathlib import Path

HERE = Path(__file__).resolve().parent
with (HERE / "PHASE3_2_CATALOG.tsv").open(encoding="utf-8-sig") as handle:
    catalog = {
        row["恒久ID"]: row["サイト内URL"].strip("/").split("/")[-1]
        for row in csv.DictReader(handle, delimiter="\t") if row["事典"] == "論文"
    }
assert len(catalog) == 200
by_slug = {slug: uid for uid, slug in catalog.items()}
seen = {}
for path in sorted(HERE.glob("AUDIT33_*.tsv")):
    statuses = Counter()
    with path.open(encoding="utf-8-sig") as handle:
        rows = csv.reader(handle, delimiter="\t")
        next(rows)
        for row in rows:
            key, decision, *notes = row
            uid = key if key in catalog else by_slug.get(key)
            if not uid or uid in seen or not decision.strip() or not any(n.strip() for n in notes):
                raise ValueError(f"{path.name}: invalid or duplicate review: {key}")
            seen[uid] = decision
            statuses[decision] += 1
    print(path.name, dict(statuses))
missing = sorted(catalog.keys() - seen.keys())
print(f"Reviewed {len(seen)} / {len(catalog)} published papers")
if missing:
    raise SystemExit("Missing reviews: " + ", ".join(missing))
