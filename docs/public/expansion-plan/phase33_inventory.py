"""Write the Phase 3.3 content inventory from a production build."""
import csv
import json
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit

HERE = Path(__file__).resolve().parent
DIST = HERE.parents[2] / 'dist'


class Bibliography(HTMLParser):
    def __init__(self):
        super().__init__()
        self.source = ''
        self.title = ''
        self.reading_title = False

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'a' and not self.source and 'original' in attrs.get('class', '').split():
            self.source = attrs['href']
            self.reading_title = True

    def handle_data(self, data):
        if self.reading_title:
            self.title += data

    def handle_endtag(self, tag):
        if tag == 'a':
            self.reading_title = False


entries = json.loads((DIST / 'search-index.json').read_text(encoding='utf-8'))
groups = Counter()
distribution = Counter()
coverage = Counter()
with (HERE / 'PHASE3_3_CATALOG.tsv').open('w', encoding='utf-8', newline='') as handle:
    table = csv.writer(handle, delimiter='\t', lineterminator='\n')
    table.writerow(['分類', '形式', '主分野', '初出年', '恒久ID', '教材', 'URL', '原典', '正式論文名', '副分野'])
    for entry in sorted(entries, key=lambda item: item['id']):
        kind = entry['kind']
        reused = entry.get('alsoTechnology', False)
        if reused:
            kind = '技術事典'
        if kind not in ('技術事典', '論文', '技術横断比較', '研究関係図'):
            continue
        url = entry['url'].removeprefix('/LLM-LABORATORY')
        mode = '既存教材参照' if reused else '専用'
        domain = (entry.get('domains') or ['foundations'])[0]
        year = entry.get('year', '—')
        source = '—'
        original_title = '—'
        if kind == '論文':
            parser = Bibliography()
            parser.feed((DIST / urlsplit(url).path.strip('/') / 'index.html').read_text('utf-8'))
            original_title = ' '.join(parser.title.split())
            assert parser.source and original_title, url
            source = parser.source
        secondary = ', '.join(entry.get('domains', [])[1:]) or '—'
        table.writerow([kind, mode, domain, year, entry['id'], entry['title'], url, source,
                        original_title, secondary])
        groups[(kind, mode)] += 1
        distribution[(kind, domain, year)] += 1
        if kind in ('論文', '技術事典'):
            for position, tag in enumerate(dict.fromkeys(entry.get('domains', []))):
                column = ('主分野の論文' if position == 0 else '副分野の論文') if kind == '論文' else mode
                coverage[(tag, column)] += 1

with (HERE / 'PHASE3_3_DISTRIBUTION.tsv').open('w', encoding='utf-8', newline='') as handle:
    table = csv.writer(handle, delimiter='\t', lineterminator='\n')
    table.writerow(['分類', '主分野', '初出年', '件数'])
    for key, count in sorted(distribution.items(), key=lambda pair: tuple(map(str, pair[0]))):
        table.writerow([*key, count])
with (HERE / 'PHASE3_3_COVERAGE.tsv').open('w', encoding='utf-8', newline='') as handle:
    table = csv.writer(handle, delimiter='\t', lineterminator='\n')
    columns = ['主分野の論文', '副分野の論文', '専用', '既存教材参照']
    table.writerow(['分野', *columns[:2], '専用技術', '参照技術'])
    for tag in sorted({tag for tag, _ in coverage}):
        table.writerow([tag, *(coverage[tag, column] for column in columns)])
for group, count in sorted(groups.items()):
    print(*group, count)
