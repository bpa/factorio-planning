import { expect, test } from '@playwright/test';

test('the technology page opens and switches datasets', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Technology costs' })).toBeVisible();
  await expect(page.getByRole('searchbox', { name: 'Technology name' })).toBeVisible();

  const spaceAge = page.getByRole('button', { name: 'Space Age' });
  await spaceAge.click();
  await expect(spaceAge).toHaveAttribute('aria-pressed', 'true');
});
