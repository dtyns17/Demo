import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test('player can clear the first Stack mission and unlock the next level', async ({ page }) => {
  await expect(page.getByRole('heading', { name: /RESTORE THE/i })).toBeVisible();
  await page.getByRole('button', { name: /TIẾP TỤC NHIỆM VỤ/i }).click();
  await expect(page.getByRole('heading', { name: 'Memory Boot' })).toBeVisible();
  await page.getByRole('button', { name: 'POP ↓' }).click();
  await page.getByRole('button', { name: 'POP ↓' }).click();
  await page.getByRole('button', { name: 'POP ↓' }).click();
  await expect(page.getByText('NHIỆM VỤ HOÀN THÀNH')).toBeVisible();
  await expect(page.getByText('+125 XP')).toBeVisible();
  await expect(page.locator('body')).toContainText('CACHE-C');
  await page.getByRole('button', { name: /NHIỆM VỤ TIẾP THEO/i }).click();
  await expect(page.getByRole('heading', { name: 'Undo Protocol' })).toBeVisible();
});

test('player progress is saved locally and visible in profile', async ({ page }) => {
  await page.getByRole('button', { name: /Hồ sơ kỹ sư/i }).click();
  await expect(page.getByRole('heading', { name: /PLAYER PROFILE/i })).toBeVisible();
  await expect(page.getByText('0/24')).toBeVisible();
});

test('layout stays within a narrow mobile viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  const widths = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, content: document.documentElement.scrollWidth }));
  expect(widths.content).toBeLessThanOrEqual(widths.viewport + 1);
  await expect(page.getByRole('button', { name: /TIẾP TỤC NHIỆM VỤ/i })).toBeVisible();
});
