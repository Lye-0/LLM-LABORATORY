import { expect, test } from '@playwright/test';

for (const route of [
  'reference/technologies/rotary-position',
  'papers/grouped-query',
  'papers/lora-update',
]) {
  test(route + 'の図・数式・目次を狭幅と広幅で読める', async ({ page }) => {
    await page.goto('/LLM-LABORATORY/' + route + '/');
    const toc = page.getByRole('navigation', { name: 'ページ内目次' });
    expect(await toc.getByRole('link').count()).toBeGreaterThan(2);
    await toc.getByRole('link').nth(1).click();
    await expect(page.locator('h2:target')).toBeVisible();
    for (const width of [320, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const theme of ['dark', 'light']) {
        if ((await page.locator('html').getAttribute('data-theme')) !== theme)
          await page.getByRole('button', { name: '明暗テーマを切り替える' }).click();
        await expect(page.locator('article figure svg').first()).toBeVisible();
        for (const math of await page.locator('article math').all()) {
          await expect(math).toBeVisible();
          await expect(math.locator('merror')).toHaveCount(0);
        }
        expect(await page.locator('article math annotation').count()).toBeGreaterThan(2);
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
        ).toBe(true);
      }
    }
  });
}
