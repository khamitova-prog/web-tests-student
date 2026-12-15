import { test, expect } from '../../fixtures/ads.fixture.js';
import { AdsPage } from '../../pages/adsPage.js';

async function addToFavorites(catalog, ad) {
  await catalog.find(ad);
  await expect(catalog.cardTitle(ad)).toHaveText(ad.title);
  await catalog.heart(ad).click();
  await expect(catalog.heart(ad)).toHaveAttribute('aria-pressed', 'true');
}

async function expectFavorite(catalog, ad) {
  await expect(catalog.cardTitle(ad)).toHaveText(ad.title);
  await expect(catalog.heart(ad)).toHaveAttribute('aria-pressed', 'true');
}

async function expectEmpty(catalog) {
  await expect(catalog.empty).toBeVisible();
  await expect(catalog.cards).toHaveCount(0);
}

test('Первое открытие избранного гостем', async ({ page }) => {
  const catalog = new AdsPage(page);
  await catalog.open();
  await catalog.openFavorites();
  await expect(catalog.favoritesTitle).toHaveText('Избранное');
  await expectEmpty(catalog);
});

test('Добавление из каталога сохраняет название и ID', async ({ page, ads }) => {
  const catalog = new AdsPage(page);
  const ad = await ads.create();
  await addToFavorites(catalog, ad);
  await catalog.openFavorites();
  await expectFavorite(catalog, ad);
});

test('Избранное сохраняется после обновления', async ({ page, ads }) => {
  const catalog = new AdsPage(page);
  const ad = await ads.create();
  await addToFavorites(catalog, ad);
  await catalog.openFavorites();
  await expectFavorite(catalog, ad);
  await page.reload();
  await expectFavorite(catalog, ad);
});

test('Удаление из избранного снимает отметку в каталоге', async ({ page, ads }) => {
  const catalog = new AdsPage(page);
  const ad = await ads.create();
  await addToFavorites(catalog, ad);
  await catalog.openFavorites();
  await catalog.heart(ad).click();
  await expectEmpty(catalog);
  await catalog.find(ad);
  await expect(catalog.heart(ad)).toHaveAttribute('aria-pressed', 'false');
});

test('Очистка поиска возвращает оба избранных объявления', async ({ page, ads }) => {
  const catalog = new AdsPage(page);
  const first = await ads.create();
  const second = await ads.create();
  await addToFavorites(catalog, first);
  await addToFavorites(catalog, second);
  await catalog.openFavorites();
  await expect(catalog.cards).toHaveCount(2);
  await catalog.favoriteSearch.fill('Велосипед');
  await expectEmpty(catalog);
  await catalog.favoriteSearch.clear();
  await expect(catalog.cards).toHaveCount(2);
  await expectFavorite(catalog, first);
  await expectFavorite(catalog, second);
});
