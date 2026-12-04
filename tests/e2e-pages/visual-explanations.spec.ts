import { expect, test } from '@playwright/test';

const papers = '/LLM-LABORATORY/papers/';

test('BigBirdの参照先とColBERTの最大値を描画したセルから読み取れる', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(papers + 'arch-bigbird/');
  const union = page.getByRole('img', { name: /BigBirdの和集合/ });
  const mask = await union
    .locator('rect:not(.row-marker)')
    .evaluateAll((cells) =>
      cells.slice(36, 48).flatMap((cell, key) => (cell.classList.contains('empty') ? [] : [key])),
    );
  expect(mask).toEqual([0, 2, 3, 4, 9]);
  await page.goto(papers + 'eval-colbert/');
  const figure = page.getByRole('figure', { name: /同じ類似度行列/ });
  const panels = figure.locator('table');
  await expect(panels.nth(0).locator('.chosen')).toHaveText(['0.8★', '0.9★']);
  await expect(panels.nth(1).locator('.chosen')).toHaveText(['0.8★', '0.3★', '0.9★']);
});

test('HellaSwagの教育例は選択肢を比較してからキーボードで解説を開ける', async ({ page }) => {
  await page.goto(papers + 'eval-hellaswag/');
  const summary = page.locator('summary').filter({ hasText: '正解と' });
  const example = page.locator('figure').filter({ has: summary });
  await expect(example.locator('ol li')).toHaveCount(4);
  await expect(example.locator('dl')).toBeHidden();
  await summary.focus();
  await page.keyboard.press('Enter');
  await expect(example.locator('dt').filter({ hasText: '正解' })).toContainText('B');
});
