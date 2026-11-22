import { test, expect } from '@playwright/test';

for (const width of [390, 1280]) {
  test(`目的からTeacher学習へ進み、目標と更新対象を読む ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/LLM-LABORATORY/maps/methods/');
    await expect(page.locator('#n-goal-teacher')).toContainText('Logits');
    await expect(page.locator('#n-combo-scale')).toContainText('追加scale');
    await expect(page.locator('#n-update-adapter .atlas-method-steps')).toContainText('基底を凍結');
    await page
      .locator('#n-goal-teacher')
      .getByRole('link', { name: '今回のscale学習をたどる' })
      .click();
    await expect(page).toHaveURL(/training\/#s-teacher-scale$/);
    await expect(page.locator('#n-teacher-logits')).toContainText('目標はToken IDではなく');
    await page.locator('#n-logit-mse > details > summary').click();
    await expect(page.getByRole('dialog').locator('.atlas-calculation-primary')).toContainText(
      'MSE',
    );
    await expect(page.getByRole('dialog')).toContainText('正解ID・Causal LM shift');
    await page.keyboard.press('Escape');
    await page.locator('#n-scale-evaluate > details > summary').click();
    const dialog = page.getByRole('dialog');
    await dialog.getByText('コードと行ごとの説明を読む', { exact: true }).click();
    await expect(dialog).toContainText('target_scales = {20: 0.7, 27: 0.5}');
    await expect(dialog).toContainText('両方の前回のgradをNone');
    await dialog.getByRole('button', { name: '閉じる', exact: true }).click();
    await expect(page.locator('#n-scale-evaluate > details > summary')).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
  });
}
test('JavaScriptなしでも方法・手順・Teacher目標の説明が読める', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/LLM-LABORATORY/maps/methods/');
  await expect(page.locator('#n-update-adapter .atlas-method-steps')).toBeVisible();
  await page.goto('/LLM-LABORATORY/maps/training/');
  await page.locator('#n-teacher-logits > details > summary').click();
  await expect(page.locator('#n-teacher-logits .atlas-detail-body')).toContainText('no_grad');
  await context.close();
});
