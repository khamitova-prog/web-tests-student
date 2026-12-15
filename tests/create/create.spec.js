import { test, expect } from '../../fixtures/ads.fixture.js';
import { CreatePage } from '../../pages/createPage.js';
import { AdsPage } from '../../pages/adsPage.js';

test('Публикация объявления, поиск и просмотр карточки', async ({ authedPage, publication }) => {
  const form = new CreatePage(authedPage);
  const catalog = new AdsPage(authedPage);
  const { ad } = publication;
  await form.open();
  await form.fill(ad);
  await form.submit();
  await expect(authedPage).toHaveURL(/\/my\/advertisements$/);
  await publication.saved();
  expect(ad.id, 'Сервер вернул ID опубликованного объявления').toBeTruthy();
  await catalog.openProfile();
  await authedPage.waitForURL('**/my/profile');
  await catalog.openMyAds();
  await expect(catalog.myTitles).toContainText([new RegExp(`^${ad.title}$`)]);

  await catalog.find(ad);
  await expect(catalog.cardTitle(ad)).toHaveText(ad.title);
  await catalog.cardTitle(ad).click();
  await expect(catalog.title).toHaveText(ad.title);
  await expect(catalog.description).toHaveText(ad.description);
  await expect(catalog.price).toHaveText(`${ad.price} ₽`);
  await expect(catalog.quantity).toHaveText(`В наличии ${ad.quantity} шт.`);
  await expect(catalog.photo(ad)).toBeVisible();
  await expect.poll(() => catalog.photo(ad).evaluate(img => img.naturalWidth), {
    message: 'Фотография объявления должна загрузиться',
  }).toBeGreaterThan(0);
});

test('Пустая форма показывает три ошибки', async ({ authedPage, publication }) => {
  const form = new CreatePage(authedPage);
  await form.open();
  await form.submit();
  await expect(form.form).toBeVisible();
  for (const [field, message] of Object.entries({
    title: 'Введите название объявления',
    description: 'Добавьте описание',
    photo: 'Загрузите хотя бы одну фотографию',
  })) {
    await expect(form.error(field)).toBeVisible();
    await expect(form.error(field)).toHaveText(message);
  }
  expect(publication.requests).toHaveLength(0);
});

for (const [field, value, message] of [
  ['price', '1000001', 'Цена не должна превышать 1 000 000 ₽'],
  ['quantity', '101', 'Количество не должно превышать 100'],
]) {
  test(message, async ({ authedPage, publication }) => {
    const form = new CreatePage(authedPage);
    const ad = { ...publication.ad, [field]: value };
    await form.open();
    await form.fill(ad);
    await form.submit();
    await expect(form.error(field)).toBeVisible();
    await expect(form.error(field)).toHaveText(message);
    for (const name of ['title', 'description', 'price', 'quantity']) {
      await expect(form[name], `Сохранено значение поля ${name}`).toHaveValue(ad[name]);
    }
    await expect(form.preview).toBeVisible();
    expect(publication.requests, 'Запрос на публикацию не должен отправляться').toHaveLength(0);
  });
}

test('Гость перенаправлен на страницу входа', async ({ page }) => {
  const form = new CreatePage(page);
  await form.open();
  await expect(page).toHaveURL(/\/auth\/login(?:\?.*)?$/);
  await expect(form.loginHeading).toBeVisible();
});
