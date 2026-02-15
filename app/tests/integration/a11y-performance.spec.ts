import { test, expect } from '@playwright/test';

test('a11y tree and hero render quickly', async ({ page }) => {
  await page.goto('/');
  const tree = await page.accessibility.snapshot();
  expect(tree?.name).toContain('PCブラウザ体調管理カレンダー');

  const duration = await page.evaluate(() => performance.now());
  expect(duration).toBeLessThan(2000);
});
