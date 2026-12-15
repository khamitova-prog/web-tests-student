import { test as base, expect } from '@playwright/test';
import { loadCredentials } from '../configs/environment.js';
import { applyAuthToLocalStorage, login } from '../helpers/auth.js';

export const test = base.extend({
  account: async ({ request }, use) => {
    await use(await login(request, loadCredentials()));
  },

  authedPage: async ({ account, page }, use) => {
    await applyAuthToLocalStorage(page, account);
    await use(page);
  },
});

export { expect };
