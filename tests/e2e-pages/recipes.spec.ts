import { test, expect } from '@playwright/test';

const base = '/LLM-LABORATORY';

for (const width of [390, 1280]) {
  test(`目的とAPI名からコードを選び、準備に戻れる（${width}px）`, async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.setViewportSize({ width, height: 850 });
    await page.goto(base + '/recipes/');
    const query = page.getByLabel('目的・API名で検索');
    await query.fill('named_parameters');
    const weightLink = page.locator('a[href$="/recipes/names/"]');
    await expect(weightLink).toBeVisible();
    await expect(weightLink.locator('.recipe-title')).toHaveText('層の重みの名前と行列サイズを調べる');
    const titleBox = await weightLink.locator('.recipe-title').boundingBox();
    const toolsBox = await weightLink.locator('.recipe-tools').boundingBox();
    expect(toolsBox!.y).toBeGreaterThanOrEqual(titleBox!.y + titleBox!.height);
    await query.fill('隠れ状態');
    const detail = page.locator('a[href$="/recipes/last-vector/"]');
    await expect(detail).toBeVisible();
    await query.fill('hidden_state');
    await detail.click();
    await expect(page).toHaveURL(/\/recipes\/last-vector\/$/);
    await expect(page.getByRole('region', { name: '事前準備' })).toContainText('hidden_states');
    const guide = page.locator('details.walkthrough');
    await expect(guide.locator('ol')).toBeHidden();
    await guide.locator('summary').click();
    await expect(guide.locator('ol')).toContainText('バッチ0、末尾位置');
    await expect(page.locator('a[href$="/learn/decoder-stack/"]').last()).toBeVisible();
    const code = await page.locator('pre code').innerText();
    await page.getByRole('button', { name: 'このコードをコピー' }).click();
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied.replace(/\r\n/g, '\n')).toBe(code);
    await page.getByRole('region', { name: '事前準備' }).locator('a[href$="/recipes/hidden/"]').click();
    await expect(page.locator('pre code')).toContainText('output_hidden_states=True');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}
