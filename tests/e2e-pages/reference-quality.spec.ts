import { test, expect } from '@playwright/test';

const base = '/LLM-LABORATORY';

test('Lossで同じ正答の違いを読み、用語から詳細教材へ進める', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(base + '/reference/glossary/loss/');
  await expect(page.locator('main table')).toContainText('0.511');
  await expect(page.locator('main figure')).toContainText('0.288');
  await expect(page.locator('main math')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
    true,
  );
  await page.locator('main .button[href$="/learn/loss/"]').click();
  await expect(page.locator('main')).toContainText('0.16');
});

test('APIの準備とレシピの実行結果をその場で確認できる', async ({ page }) => {
  await page.goto(base + '/reference/api/auto-tokenizer/');
  await page.getByText('この例の準備コード', { exact: true }).click();
  await expect(page.locator('main details pre')).toContainText('revision =');
  await page.goto(base + '/recipes/answer-labels/');
  await page.getByText('実行結果をどう読む？', { exact: true }).click();
  await expect(page.locator('details[open]')).toContainText('最初の回答ID');
});
