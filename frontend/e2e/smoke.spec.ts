import { expect, test } from '@playwright/test';

test.describe('PackVision AI Smoke Flows', () => {
  test('landing page displays hero copy and primary CTAs', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText(/Measure Beyond/i)).toBeVisible();
    await expect(page.getByRole('link', { name: /Start Measuring/i }).first()).toBeVisible();
  });

  test('sign-in page renders form and demo buttons', async ({ page }) => {
    await page.goto('/signin');
    await expect(page.getByLabel(/Email Address/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /Sign In/i })).toBeVisible();
  });
});
