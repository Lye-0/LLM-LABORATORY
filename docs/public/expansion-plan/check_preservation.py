"""Validate the Phase 1 inventories and unchanged educational assets.

Read-only. Run from any directory after the normal subpath build.
"""
from pathlib import Path
from html.parser import HTMLParser
import argparse
import hashlib
import json
import re
from urllib.parse import unquote, urljoin, urlsplit

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]


def read(name):
    return json.loads((HERE / name).read_text(encoding="utf-8"))


class Anchors(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = set()
        self.links = []

    def handle_starttag(self, tag, attrs):
        attr = dict(attrs)
        if tag == "a" and attr.get("href"):
            self.links.append(attr["href"])
        if attr.get("id"):
            self.ids.add(attr["id"])


pages = read("page-inventory.json")
lessons = read("lesson-inventory.json")
data = read("data-inventory.json")
snapshot = read("preservation-baseline.json")
assert len(pages) == 280 and len(lessons) == 36 and len(data) == 459
assert len({p["current_url"] for p in pages}) == len(pages)
assert len({p["stable_id"] for p in lessons}) == len(lessons)
assert len({p["inventory_id"] for p in data}) == len(data)
for page in pages:
    for key in ["source", "title", "kind", "purpose", "protected_content",
                "issue", "proposed_action", "target", "risk", "verification"]:
        assert page.get(key), (page["current_url"], key)
    assert (ROOT / page["source"]).is_file(), page["source"]
    assert (ROOT / page["template"]).is_file(), page["template"]

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--phase2", action="store_true")
parser.add_argument("--previous-build", type=Path, help="照合する旧版の静的出力ディレクトリ")
options = parser.parse_args()
phase2 = options.phase2
reviews = read("preservation-reviews.json") if phase2 else {}
checked = set()
reviewed = set()
for group in ["animation_files", "shell_files", "lessons", "public_examples"]:
    for entry in snapshot[group]:
        source = ROOT / entry["path"]
        digest = hashlib.sha256(source.read_bytes().replace(b'\r\n', b'\n')).hexdigest()
        if digest != entry["sha256"]:
            record = reviews.get(entry["path"], {})
            assert group != "animation_files" and entry["path"] != "src/pages/motion/index.astro", entry["path"]
            assert record.get("baseline") == entry["sha256"] and record.get("reviewed") == digest, (
                entry["path"], "Document the change, retained educational content, and verification."
            )
            assert all(record.get(k, "").strip() for k in ("reason", "retained", "verification")), entry["path"]
            reviewed.add(entry["path"])
        checked.add(entry["path"])

assert reviewed == set(reviews), "Stale or unknown preservation review"

built = {}
links = {}
def page_url(page, directory):
    rel = page.relative_to(directory).as_posix()
    return "/" + (rel.removesuffix("index.html") if page.name == "index.html" else rel)


for page in (ROOT / "dist").rglob("*.html"):
    url = page_url(page, ROOT / "dist")
    parsed = Anchors()
    parsed.feed(page.read_text(encoding="utf-8"))
    built[url] = parsed.ids
    links[url] = parsed.links
original_urls = {p["current_url"] for p in pages}
assert original_urls <= set(built), sorted(original_urls - set(built))
if not phase2:
    assert set(built) == original_urls, "Built URL inventory changed"
for page in pages:
    assert set(page["anchors"]) <= built[page["current_url"]], page["current_url"]

if options.previous_build:
    previous_pages = sorted(options.previous_build.rglob("*.html"))
    if not previous_pages:
        raise SystemExit(f"No HTML pages found in {options.previous_build}")
    missing = []
    for page in previous_pages:
        url = page_url(page, options.previous_build)
        if url not in built:
            missing.append(url)
            continue
        previous = Anchors()
        previous.feed(page.read_text(encoding="utf-8"))
        missing.extend(f"{url}#{anchor}" for anchor in sorted(previous.ids - built[url]))
    if missing:
        raise SystemExit("Missing previous URLs or anchors:\n" + "\n".join(missing))
    print(f"Previous build passed: {len(previous_pages)} pages and their anchors.")

if phase2:
    entries = json.loads((ROOT / "dist/search-index.json").read_text(encoding="utf-8"))
    base = "/LLM-LABORATORY" if entries[0]["url"].startswith("/LLM-LABORATORY/") else ""
    for url, targets in links.items():
        for href in targets:
            target = urlsplit(urljoin("https://lye-0.github.io" + base + url, href))
            if target.scheme not in ("http", "https") or target.netloc != "lye-0.github.io":
                continue
            path = unquote(target.path).removeprefix(base)
            if path in built:
                assert not target.fragment or unquote(target.fragment) in built[path], (url, href)
            else:
                assert (ROOT / "dist" / path.lstrip("/")).is_file(), (url, href)
    urls = {e["url"].removeprefix("/LLM-LABORATORY") for e in entries}
    assert len(entries) == len({e["id"] for e in entries})
    for item in data:
        assert item["current_url"] in urls, item["current_url"]

for file in HERE.glob("*.md"):
    for target in re.findall(r"\]\(([^)]+)\)", file.read_text(encoding="utf-8")):
        if target.startswith(("https:", "http:", "/", "#")):
            continue
        assert (file.parent / unquote(target.split("#")[0])).is_file(), (file.name, target)
print(f"Protection inventories passed: {len(pages)} pages, {len(lessons)} lessons, "
      f"{len(data)} data items; {len(checked - reviewed)} protected files unchanged, {len(reviewed)} reviewed changes.")
