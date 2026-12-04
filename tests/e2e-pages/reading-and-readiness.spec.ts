import { expect, test } from '@playwright/test';

test('主分野の一覧から副分野の論文も同じ分野で検索できる', async ({ page }) => {
  await page.goto('/LLM-LABORATORY/papers/fields/architectures/');
  await expect(page.locator('.catalog-group a[href$="/papers/scalenorm-radius/"]')).toHaveCount(0);
  await page.getByRole('link', {name: /副分野として扱う.*検索する/}).click();
  await expect(page).toHaveURL(/domain=architectures/);
  await page.locator('#site-search').fill('ScaleNorm');
  await expect(page.locator('.search-result[href$="/papers/scalenorm-radius/"]').first()).toBeVisible();
});

test('関連教材の幅を確保し、残りの研究もキーボードで開ける', async ({ page }) => {
  await page.goto('/LLM-LABORATORY/papers/transformer/');
  const related = page.getByRole('complementary', { name: '関連資料' });
  await expect(related.getByRole('heading', { name: '前提教材' })).toBeVisible();
  for (const width of [320, 768, 1440, 2510]) {
    await page.setViewportSize({ width, height: 900 });
    const widths = await related.locator('li:visible').evaluateAll(items =>
      items.map(item => item.getBoundingClientRect().width));
    expect(Math.min(...widths)).toBeGreaterThan(width < 400 ? 200 : 300);
  }
  const group = related.locator('section').filter({ has: page.getByRole('heading', { name: '関連研究' }) });
  await group.locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(group.locator('details a').first()).toBeVisible();
});

test('遅い読み込みでも準備完了後の最初のキー操作が工程に反映される', async ({ page }) => {
  let resume!: () => void;
  const gate = new Promise<void>(resolve => { resume = resolve; });
  await page.route('**/MotionLab.*.js', async route => { await gate; await route.continue(); });
  const ready = page.locator('astro-island:not([ssr])').getByRole('slider');
  try {
    await page.goto('/LLM-LABORATORY/motion/', { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('slider')).toBeVisible();
    await expect(ready).toHaveCount(0);
  } finally {
    resume();
  }
  await ready.press('End');
  await expect(page.locator('[data-step][aria-current="step"]')).toHaveAttribute('data-step', 'decode');
  await ready.press('Home');
  await expect(page.locator('[data-step][aria-current="step"]')).toHaveAttribute('data-step', 'text');
});

test('論文に登場する研究関係図から、根拠付きの辺をたどれる', async ({ page }) => {
  await page.goto('/LLM-LABORATORY/papers/glorot-initialization/');
  const group = page.getByRole('complementary', { name: '関連資料' }).locator('section')
    .filter({ has: page.getByRole('heading', { name: '横断比較・研究関係図' }) });
  await group.locator('a[href$="/research/atlas/signal-scale/"]').click();
  await expect(page.locator('.edge a[href$="/papers/glorot-initialization/"]').first()).toBeVisible();
  await expect(page.getByRole('link', { name: '原典で確認 →' }).first()).toBeVisible();
});
