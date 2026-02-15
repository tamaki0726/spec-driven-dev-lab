import { test, expect } from '@playwright/test';

test('validation errors emit logs and entries persist after reload', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: '記録する' }).click();
  await expect(page.getByText('アクティビティを入力してください')).toBeVisible();

  await page.getByLabel('アクティビティ').fill('swim');
  await page.getByLabel('気分').selectOption('good');
  await page.getByRole('button', { name: '記録する' }).click();
  await page.reload();
  await expect(page.getByText('最新のエントリー')).toBeVisible();
  await expect(page.getByText('validation-error')).toBeVisible();
  await expect(page.getByText('details')).toBeVisible();
});
