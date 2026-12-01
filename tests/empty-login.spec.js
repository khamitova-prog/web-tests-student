import { test, expect } from '@playwright/test';

test('Пустая форма показывает ошибки email и пароля', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.locator('[data-marker="login-button-desktop"]').click();
  const form = page.locator('[data-marker="login-form"]');
  await form.locator('[data-marker="login-submit-button"]').click();

  await expect(form.locator('[data-marker="email-error"]')).toHaveText('Email обязателен');
  await expect(form.locator('[data-marker="password-error"]')).toHaveText('Пароль обязателен');
});
