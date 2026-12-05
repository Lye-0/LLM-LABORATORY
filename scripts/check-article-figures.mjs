import { chromium } from '@playwright/test';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

// Run against a local production build. Pass the article paths for one review unit.
const [base, ...targets] = process.argv.slice(2);
if (!base || !targets.length)
  throw Error('Usage: node scripts/check-article-figures.mjs <base-url> <article-path> ... | --distinct-svg');
const root = base.endsWith('/') ? base : base + '/';
let paths = targets;
if (targets.length === 1 && targets[0] === '--distinct-svg') {
  paths = [];
  const basePath = new URL(root).pathname;
  const entries = JSON.parse(await readFile('dist/search-index.json', 'utf8'));
  const seen = new Set();
  for (const entry of entries) {
    if (!['技術事典', '論文', '技術横断比較'].includes(entry.kind)) continue;
    const pathname = new URL(entry.url, root).pathname;
    if (!pathname.startsWith(basePath)) throw Error('Build base differs from preview: ' + entry.url);
    const path = pathname.slice(basePath.length);
    const html = await readFile(join('dist', path, 'index.html'), 'utf8');
    let fresh = false;
    for (const [figure] of html.matchAll(/<figure\b[^>]*>[\s\S]*?<\/figure>/g)) {
      if (!/<svg\b/.test(figure)) continue;
      const key = createHash('sha256').update(figure).digest('hex');
      if (!seen.has(key)) fresh = true;
      seen.add(key);
    }
    if (fresh) paths.push(path);
  }
  if (!paths.length) throw Error('No article SVG figures found in the build.');
}
const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL });
const findings = [];
let inspected = 0;
try {
  for (const width of [320, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    for (const path of paths) {
      const url = new URL(path.replace(/^\/+/, ''), root);
      const response = await page.goto(url.href);
      if (!response?.ok()) throw Error('Could not load ' + url.href);
      await page.evaluate(() => document.fonts.ready);
      for (const theme of ['light', 'dark']) {
        await page.evaluate((value) => {
          document.documentElement.dataset.theme = value;
        }, theme);
        const result = await page.evaluate(() => {
          const issues = [];
          const figures = document.querySelectorAll('main figure');
          if (!figures.length) issues.push('missing article figure');
          if (document.documentElement.scrollWidth > innerWidth + 1) issues.push('page overflow');
          if (document.querySelector('main merror')) issues.push('math error');
          for (const svg of document.querySelectorAll('main figure svg[viewBox]')) {
            const bounds = svg.getBoundingClientRect();
            if (!bounds.width || !bounds.height) continue;
            const labels = Array.from(svg.querySelectorAll('text'))
              .map((node) => ({
                text: node.textContent.trim(),
                rect: node.getBoundingClientRect(),
              }))
              .filter(({ rect }) => rect.width && rect.height);
            for (const [index, label] of labels.entries()) {
              const r = label.rect;
              if (
                r.left < bounds.left - 1 ||
                r.right > bounds.right + 1 ||
                r.top < bounds.top - 1 ||
                r.bottom > bounds.bottom + 1
              )
                issues.push('label outside SVG: ' + label.text);
              for (const previous of labels.slice(0, index)) {
                const q = previous.rect;
                if (
                  Math.min(q.right, r.right) - Math.max(q.left, r.left) > 1.3 &&
                  Math.min(q.bottom, r.bottom) - Math.max(q.top, r.top) > 1.3
                )
                  issues.push('labels intersect: ' + previous.text + ' / ' + label.text);
              }
            }
          }
          return { count: figures.length, issues };
        });
        inspected += result.count;
        if (result.issues.length) findings.push({ path, width, theme, issues: result.issues });
      }
    }
    await page.close();
  }
} finally {
  await browser.close();
}
console.log(JSON.stringify({ pages: paths.length, figureViews: inspected, findings }, null, 2));
if (findings.length) process.exitCode = 1;
