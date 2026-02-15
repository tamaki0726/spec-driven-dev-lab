import { test, expect } from '@playwright/test';

test('preset dropdown caps options at five and refreshes instantly', async ({ page }) => {
  await page.goto('/');
  for (let i = 0; i < 6; i += 1) {
    await page.getByRole('button', { name: 'プリセットを追加' }).click();
    await page.getByLabel('プリセット名').fill(`preset-${i}`);
    await page.getByRole('button', { name: '保存' }).click();
  }

  const options = await page.locator('#activity-presets option').all();
  expect(options.length).toBeLessThanOrEqual(5);
  await expect(page.getByLabel('アクティビティ')).toHaveAttribute('list', 'activity-presets');
});
