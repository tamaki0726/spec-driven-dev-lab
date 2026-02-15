import { test, expect } from '@playwright/test';

test.describe('US2 calendar switch', () => {
  test('supports month navigation controls', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('grid', { name: '月間カレンダー' })).toBeVisible();
    await page.getByLabel('月を選択').selectOption('3');
    await page.getByRole('button', { name: '次の月' }).click();
    await page.getByRole('button', { name: '前の月' }).click();
  });

  test('@perf calendar render < 2s', async ({ page }) => {
    await page.goto('/');
    await page.getByLabel('月を選択').selectOption('4');
    const metrics = await page.evaluate(() => window.__healthTrackerMetrics);
    expect(metrics.calendarRenderDurationMs).toBeLessThan(2000);
  });
});
