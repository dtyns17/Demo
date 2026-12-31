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

test('Queue controls preserve FIFO order', async ({ page }) => {
  await page.addInitScript(() => {
    const completed = Object.fromEntries(['z1-l1','z1-l2'].map(id => [id, { stars: 3, xp: 125, completedAt: Date.now() }]));
    localStorage.setItem('the-last-algorithm-progress-v1', JSON.stringify({ completed, totalXp: 250, operations: 6, errors: 0, hints: 0 }));
  });
  await page.reload();
  await page.getByTitle('Request Dispatch').click();
  await expect(page.getByRole('heading', { name: 'Request Dispatch' })).toBeVisible();
  await page.getByRole('button', { name: 'PEEK ◉' }).click();
  await expect(page.getByText(/request đầu hàng là REQ-101/i)).toBeVisible();
  for (let i = 0; i < 4; i++) await page.getByRole('button', { name: 'DEQUEUE ↓' }).click();
  await expect(page.getByText('NHIỆM VỤ HOÀN THÀNH')).toBeVisible();
});

test('Doubly Linked List mission updates the chain', async ({ page }) => {
  await page.addInitScript(() => {
    const ids = ['z1-l1','z1-l2','z1-l3','z1-l4','z1-l5','z2-l1','z2-l2','z2-l3'];
    const completed = Object.fromEntries(ids.map(id => [id, { stars: 3, xp: 125, completedAt: Date.now() }]));
    localStorage.setItem('the-last-algorithm-progress-v1', JSON.stringify({ completed, totalXp: 1000, operations: 20, errors: 0, hints: 0 }));
  });
  await page.reload();
  await page.getByTitle('Bidirectional Data Chain').click();
  await expect(page.getByRole('heading', { name: 'Bidirectional Data Chain' })).toBeVisible();
  await page.getByPlaceholder('4').fill('4');
  await page.getByRole('button', { name: 'INSERT DOUBLY NODE +' }).click();
  await expect(page.getByText('NHIỆM VỤ HOÀN THÀNH')).toBeVisible();
  await expect(page.locator('.result-strip b')).toHaveText(['3','4','2','1']);
});
