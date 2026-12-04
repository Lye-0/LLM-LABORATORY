import { expect, test } from '@playwright/test';

const base = '/LLM-LABORATORY';
test('技術の索引は代表教材へ直接戻り、論文は英語の正式名でも引ける', async ({ page }) => {
  await page.goto(base + '/reference/technologies/');
  await page.locator('main a[href$="/learn/attention/"]').click();
  await expect(page).toHaveURL(/\/learn\/attention\/$/);
  await page.goto(base + '/search/?kind=技術事典&domain=attention');
  await expect(page.locator('.search-result[href$="/learn/attention/"]')).toBeVisible();
  await page.goto(
    base + '/search/?kind=論文&q=' + encodeURIComponent('Decoupled Weight Decay Regularization'),
  );
  await page.locator('.search-result[href$="/papers/adamw/"]').click();
  await expect(page.locator('.bibliography a')).toHaveText('Decoupled Weight Decay Regularization');
  await expect(page.locator('.bibliography')).toContainText('再現実験は未実施');
});

test('大人数の著者一覧と計算図を320pxでも読める', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 850 });
  await page.goto(base + '/papers/mla/');
  await page.locator('.bibliography summary').click();
  await expect(page.locator('.bibliography details p')).toBeVisible();
  await expect(page.locator('article figure').first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
    true,
  );
});
