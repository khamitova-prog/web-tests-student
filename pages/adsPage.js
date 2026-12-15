import { MainPage } from './mainPage.js';

export class AdsPage extends MainPage {
  constructor(page) {
    super(page);
    this.search = page.getByTestId('search-input');
    this.cards = page.getByTestId('advertisement-card').or(page.getByTestId('advertisement-row'));
    this.favoritesTitle = page.getByTestId('favorites-title');
    this.empty = page.getByText('В избранном пока пусто', { exact: true });
    this.favoriteSearch = page.getByTestId('favorites-search');
    this.myTitles = page.getByTestId('my-ad-card-title');
    this.title = page.getByTestId('ad-title');
    this.description = page.getByTestId('ad-description');
    this.price = page.getByTestId('ad-price');
    this.quantity = page.getByTestId('ad-quantity');
  }

  card(ad) {
    return this.cards.filter({ has: this.page.locator(`a[href="/advertisements/${ad.id}"]`) });
  }

  cardTitle(ad) {
    return this.card(ad).getByTestId('ad-card-title');
  }

  heart(ad) {
    return this.card(ad).getByTestId('favorite-button');
  }

  photo(ad) {
    return this.page.getByTestId('ad-detail-page').getByAltText(`${ad.title} - фото 1`, { exact: true }).first();
  }

  async find(ad) {
    await this.open();
    await this.loginButton.or(this.userMenu).waitFor();
    await Promise.all([
      this.page.waitForResponse(response => {
        const url = new URL(response.url());
        return url.pathname === '/api/v1/advertisements' && url.searchParams.get('search') === ad.title;
      }),
      this.search.fill(ad.title),
    ]);
  }

  async openFavorites() {
    await this.page.getByTestId('favorites-link-guest').click();
    await this.favoritesTitle.waitFor();
  }

  async openMyAds() {
    await this.userMenu.click();
    await this.page.getByTestId('my-ads-dropdown-link').click();
  }
}
