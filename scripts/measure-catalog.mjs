import { chromium } from '@playwright/test';
import { performance } from 'node:perf_hooks';

// Pass the root of a locally served production build, including its base path.
const base = new URL(process.argv[2] ?? 'http://127.0.0.1:4381/LLM-LABORATORY/');
if (!base.pathname.endsWith('/')) base.pathname += '/';
const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL });
const runs = {};
const record = (key, start) => (runs[key] ??= []).push(Math.round(performance.now() - start));
const cases = [
  [
    '論文名検索',
    'search/?kind=論文&q=Decoupled%20Weight%20Decay',
    '.search-result[href$="/papers/adamw/"]',
  ],
  ['論文一覧', 'papers/all/', '.catalog-group:last-of-type h3'],
  ['記事の数式', 'papers/train-loftq/', 'article math'],
  ['本文検索', 'search/?kind=本文&q=Temperature', '.search-result'],
];

try {
  for (const [label, path, selector] of cases) {
    for (let i = 0; i < 3; i++) {
      const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
      try {
        const page = await context.newPage();
        const session = await context.newCDPSession(page);
        await session.send('Network.enable');
        await session.send('Network.emulateNetworkConditions', {
          offline: false,
          latency: 150,
          downloadThroughput: 64000,
          uploadThroughput: 16000,
        });
        await session.send('Emulation.setCPUThrottlingRate', { rate: 4 });
        const start = performance.now();
        await page.goto(new URL(path, base).href, { waitUntil: 'commit' });
        await page.locator(selector).first().waitFor({ timeout: 90000 });
        record(label, start);
        if (label === '論文名検索') {
          const edit = performance.now();
          await page.locator('#site-search').fill('FlashAttention');
          await page.locator('.search-result[href$="/papers/flash/"]').waitFor();
          record('再検索', edit);
        }
      } finally {
        await context.close();
      }
    }
  }
  console.log(JSON.stringify(runs, null, 2));
} finally {
  await browser.close();
}
