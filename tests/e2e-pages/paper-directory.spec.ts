import { test, expect } from '@playwright/test';

test('分野と年を選べ、旧分野アンカーと記事見出しが固定ヘッダーの下に見える', async ({ page }) => {
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/LLM-LABORATORY/papers/#domain-attention');
    const field = page.locator('#domain-attention');
    await expect(field).toBeInViewport();
    await field.click();
    await expect(page.locator('h1')).toHaveText('Attentionの論文');
    await page.locator('main a[href$="/grouped-query/"]').click();
    const toc = page.getByRole('navigation', { name: 'ページ内目次' });
    await toc.getByRole('link').nth(2).click();
    const header = page.locator('.site-header');
    await expect(header).toHaveCount(1);
    await expect.poll(async () => {
      const bar = await header.boundingBox(), heading = await page.locator('h2:target').boundingBox();
      return !!bar && !!heading && bar.y === 0 && heading.y >= bar.height && heading.y < 900;
    }).toBe(true);
    await page.goto('/LLM-LABORATORY/papers/');
    await page.getByRole('navigation', { name: '初出年' }).getByRole('link', { name: '2023年' }).click();
    await expect(page).toHaveURL(/year=2023/);
    await expect(page.locator('.search-result').first()).toBeVisible();
  }
});
