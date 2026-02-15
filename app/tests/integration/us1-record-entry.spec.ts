import { test, expect } from '@playwright/test';

test.describe('US1 record entry', () => {
  test('records entry via button and Enter', async ({ page }) => {
    await page.goto('/');

    const dateInput = page.getByLabel('日付');
    const moodSelect = page.getByLabel('気分');
    const activityInput = page.getByLabel('アクティビティ');
    const weightInput = page.getByLabel('体重 (kg)');

    await dateInput.fill('2026-02-14');
    await moodSelect.selectOption('good');
    await activityInput.fill('walk');
    await weightInput.fill('60.5');

    await page.getByRole('button', { name: '記録する' }).click();
    await expect(page.getByText('エントリーを保存しました')).toBeVisible();

    await activityInput.fill('yoga');
    await page.keyboard.press('Enter');
    await expect(page.getByText('最新のエントリー')).toBeVisible();
  });

  test('@perf submission duration < 10s and render < 200ms', async ({ page }) => {
    await page.goto('/');

    await page.getByLabel('日付').fill('2026-02-15');
    await page.getByLabel('気分').selectOption('neutral');
    await page.getByLabel('アクティビティ').fill('walk');
    await page.getByRole('button', { name: '記録する' }).click();

    const metrics = await page.evaluate(() => window.__healthTrackerMetrics);
    expect(metrics.submissionDurationMs).toBeLessThan(10_000);
    expect(metrics.renderDurationMs).toBeLessThan(200);
  });
});
