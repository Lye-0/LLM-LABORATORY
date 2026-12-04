import { test, expect } from '@playwright/test';

const base = '/LLM-LABORATORY';

test('各事典の分野一覧と軽量検索索引が正本の全項目を一度ずつ含む', async ({ page, request }) => {
  const catalog: { url: string; kind: string; alsoTechnology?: boolean }[] = await (
    await request.get(base + '/search-index.json')
  ).json();
  for (const [route, scope, kind] of [
    ['papers/all', 'paper', '論文'],
    ['reference/technologies', 'technology', '技術事典'],
  ]) {
    const expected = catalog
      .filter((e) => e.kind === kind || (scope === 'technology' && e.alsoTechnology))
      .map((e) => e.url)
      .sort();
    const rows: unknown[][] = await (
      await request.get(base + '/search-data/' + scope + '.json')
    ).json();
    expect(rows.map((row) => row[2]).sort()).toEqual(expected);
    await page.goto(base + '/' + route + '/');
    const links = await page
      .locator('.catalog-group .catalog-entries a')
      .evaluateAll((nodes) => nodes.map((a) => a.getAttribute('href')).sort());
    expect(links).toEqual(expected);
    expect(await page.locator('.domain-nav a').count()).toEqual(
      await page.locator('.catalog-group').count(),
    );
  }
});

test('論文と前提教材を往復し、再現実験の状態を読める', async ({ page }) => {
  await page.goto(base + '/papers/');
  const nav = page.locator('.top-nav a');
  await expect(nav).toHaveCount(6);
  expect(await nav.allTextContents()).toEqual(
    ['学ぶ', '動きで学ぶ', '実践する', '調べる', '論文', '研究'].map((x) =>
      expect.stringContaining(x),
    ),
  );
  await page.locator('main a[href$="/papers/fields/attention/"]').click();
  await page.locator('main a[href$="/grouped-query/"]').click();
  await expect(page.locator('header').filter({ hasText: 'EMNLP 2023' })).toContainText(
    '再現実験は未実施',
  );
  await page.locator('main aside a[href$="/learn/kv-cache/"]').click();
  const back = page.locator('main aside a[href$="/papers/grouped-query/"]');
  if (!(await back.isVisible())) await page.locator('main aside details summary').click();
  await back.click();
  await expect(page.locator('h1')).toContainText('GQA');
});

test('検索条件を直接開き、解除して続きを読める', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(base + '/search/?kind=論文&domain=attention&year=2023&q=GQA');
  await expect(page.locator('.search-result[href$="/papers/grouped-query/"]')).toContainText('GQA');
  await page.reload();
  await expect(page.getByLabel('キーワードを検索')).toHaveValue('GQA');
  await page.getByRole('button', { name: '条件を解除' }).click();
  await expect(page.locator('.search-result')).toHaveCount(30);
  await page.getByRole('button', { name: '続きを表示' }).click();
  await expect(page.locator('.search-result')).toHaveCount(60);
});

test('事典入口と記事一覧で見出しと説明が横幅を使う', async ({ page }) => {
  for (const width of [320, 1440, 2510]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(base + '/reference/');
    const entry = page.locator('main a[href$="/reference/technologies/"]');
    expect(
      await entry.evaluate((a) => {
        const bounds = a.getBoundingClientRect();
        return (
          a.getClientRects().length === 1 &&
          [...a.children].every((child) => {
            const r = child.getBoundingClientRect();
            return (
              r.left >= bounds.left &&
              r.right <= bounds.right &&
              r.top >= bounds.top &&
              r.bottom <= bounds.bottom
            );
          })
        );
      }),
    ).toBe(true);
    for (const route of ['reference/technologies', 'papers/all']) {
      await page.goto(base + '/' + route + '/');
      const titles = page.locator('main .catalog-entries a h3');
      expect(await titles.count()).toBeGreaterThan(0);
      for (const title of await titles.all()) {
        expect(
          await title.evaluate((h) => h.clientWidth / h.closest('a')!.clientWidth),
        ).toBeGreaterThan(0.8);
      }
    }
  }
});
