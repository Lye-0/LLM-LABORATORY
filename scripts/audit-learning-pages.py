"""Inspect each built page's main content. Run after building the static site."""
import argparse
import json
import re
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path


class Content(HTMLParser):
    def __init__(self):
        super().__init__()
        self.main = False
        self.skip = 0
        self.heading = ""
        self.headings = []
        self.levels = []
        self.segments = []
        self.counts = Counter()

    def handle_starttag(self, tag, attrs):
        if tag == "main":
            self.main = True
        if not self.main:
            return
        if tag in {"script", "style", "template"}:
            self.skip += 1
        if self.skip:
            return
        self.counts[tag] += 1
        if tag in {"h1", "h2", "h3"}:
            self.heading = tag
            self.headings.append("")
            self.levels.append(int(tag[1]))
            self.segments.append([])
        elif tag in {"pre", "math", "svg", "img", "input", "canvas"} and self.segments:
            self.segments[-1].append("[" + tag + "]")

    def handle_endtag(self, tag):
        if tag == "main":
            self.main = False
        if self.main and tag in {"script", "style", "template"}:
            self.skip -= 1
        if tag == self.heading:
            self.heading = ""

    def handle_data(self, data):
        if not self.main or self.skip or not data.strip():
            return
        if self.heading:
            self.headings[-1] += data.strip()
        elif self.segments:
            self.segments[-1].append(data.strip())


def audit(dist):
    rows = []
    for file in sorted(dist.rglob("*.html")):
        doc = Content()
        html = file.read_text(encoding="utf-8")
        doc.feed(html)
        route = "/" + file.relative_to(dist).as_posix().removesuffix("index.html")
        rows.append(dict(url=route, headings=[re.sub(r"\s+", " ", h) for h in doc.headings],
                         empty_candidates=[
                             h for i, h in enumerate(doc.headings)
                             if doc.levels[i] > 1 and not doc.segments[i]
                             and (i + 1 == len(doc.levels) or doc.levels[i + 1] <= doc.levels[i])
                         ],
                         empty_lists=re.findall(r"<h[23]\b[^>]*>([^<>]+)</h[23]>\s*<(?:ol|ul)\b[^>]*>\s*</(?:ol|ul)>", html),
                         text_length=sum(len("".join(s)) for s in doc.segments),
                         code=doc.counts["pre"], tables=doc.counts["table"], links=doc.counts["a"]))
    return rows


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("dist", nargs="?", type=Path, default=Path("dist"))
    args = parser.parse_args()
    if not (args.dist / "index.html").is_file():
        parser.error("build the site first or pass the built site directory")
    print(json.dumps(audit(args.dist), ensure_ascii=False, indent=2))
