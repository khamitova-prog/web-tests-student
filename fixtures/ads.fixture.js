import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { test as base, expect } from './auth.fixture.js';
import { createAd, publishedId, deleteOwnedAd, endpoint } from '../helpers/advertisements.js';

function newAd() {
  return {
    title: `Лампа ${randomUUID()}`,
    description: 'Настольная лампа с регулируемой яркостью',
    price: '750',
    quantity: '3',
    photo: fileURLToPath(new URL('../assets/test-photo.png', import.meta.url)),
  };
}

export const test = base.extend({
  ads: async ({ request, account }, use) => {
    const ids = new Set();
    try {
      await use({
        async create() {
          const ad = newAd();
          const id = await createAd(request, account, ad);
          ids.add(id);
          return { ...ad, id };
        },
        remember(id) {
          ids.add(id);
        },
      });
    } finally {
      const results = await Promise.allSettled([...ids].map(id => deleteOwnedAd(request, account, id)));
      const errors = results.filter(result => result.status === 'rejected').map(result => result.reason);
      if (errors.length) throw new AggregateError(errors, 'Не удалось удалить тестовые объявления');
    }
  },

  publication: async ({ authedPage, ads, account, request }, use) => {
    const ad = newAd();
    const requests = [];
    const pending = [];
    const track = req => {
      if (req.method() !== 'POST' || new URL(req.url()).pathname !== endpoint) return;
      requests.push(req.url());
      pending.push(req.response().then(async response => {
        if (response?.status() === 201) {
          ad.id = await publishedId(response, request, account, ad.title);
          ads.remember(ad.id);
        }
      }));
    };
    authedPage.on('request', track);
    try {
      await use({ ad, requests, saved: () => Promise.all(pending) });
    } finally {
      authedPage.off('request', track);
      await Promise.all(pending);
    }
  },
});

export { expect };
