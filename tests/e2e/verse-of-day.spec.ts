import { expect, test } from '@playwright/test';

test('daily verse survives reader and homepage navigation', async ({ page }) => {
  await page.goto('/');
  const verse = page.getByRole('region', { name: 'Verse of the Day' });
  await expect(verse).toBeVisible();
  await expect(verse.locator('.daily-verse-quote')).toBeVisible({ timeout: 20000 });
  const firstText = await verse.locator('.daily-verse-quote').innerText();
  await page.getByRole('link', { name: 'Genesis', exact: true }).click();
  await expect(page).toHaveURL(/\/genesis\/$/);
  await page.locator('.brand').click();
  await expect(page).toHaveURL(/\/$/);
  await expect(verse).toBeVisible();
  await expect(verse.locator('.daily-verse-quote')).toHaveText(firstText, { timeout: 20000 });
});

test('verse stays visible when navigating a translation-specific homepage', async ({ page }) => {
  await page.goto('/web/');
  const verse = page.getByRole('region', { name: 'Verse of the Day' });
  await expect(verse).toBeVisible();
  await expect(verse.locator('.daily-verse-reference')).toContainText('WEB', { timeout: 20000 });
  await page.getByRole('link', { name: 'Genesis', exact: true }).click();
  await page.locator('.brand').click();
  await expect(page).toHaveURL(/\/web\/$/);
  await expect(verse.locator('.daily-verse-reference')).toContainText('WEB', { timeout: 20000 });
});
