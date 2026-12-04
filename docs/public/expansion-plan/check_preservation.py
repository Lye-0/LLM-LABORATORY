"""Validate the Phase 1 inventories and unchanged educational assets.

Read-only. Run from any directory after the normal subpath build.
"""
from pathlib import Path
from html.parser import HTMLParser
import hashlib
import json
import re
from urllib.parse import unquote

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]


def read(name):
    return json.loads((HERE / name).read_text(encoding="utf-8"))


class Anchors(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = set()

    def handle_starttag(self, tag, attrs):
        attr = dict(attrs)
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

checked = set()
for group in ["animation_files", "shell_files", "lessons", "public_examples"]:
    for entry in snapshot[group]:
        source = ROOT / entry["path"]
        assert hashlib.sha256(source.read_bytes().replace(b'\r\n', b'\n')).hexdigest() == entry["sha256"], entry["path"]
        checked.add(entry["path"])

built = {}
for page in (ROOT / "dist").rglob("*.html"):
    rel = page.relative_to(ROOT / "dist").as_posix()
    url = "/" + (rel.removesuffix("index.html") if rel.endswith("index.html") else rel)
    parsed = Anchors()
    parsed.feed(page.read_text(encoding="utf-8"))
    built[url] = parsed.ids
assert set(built) == {p["current_url"] for p in pages}, "Built URL inventory changed"
for page in pages:
    assert set(page["anchors"]) <= built[page["current_url"]], page["current_url"]

for file in HERE.glob("*.md"):
    for target in re.findall(r"\]\(([^)]+)\)", file.read_text(encoding="utf-8")):
        if target.startswith(("https:", "http:", "/", "#")):
            continue
        assert (file.parent / unquote(target.split("#")[0])).is_file(), (file.name, target)
print(f"Phase 1 inventories passed: {len(pages)} pages, {len(lessons)} lessons, "
      f"{len(data)} data items; {len(checked)} protected files unchanged.")
