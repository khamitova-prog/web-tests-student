import { BasePage } from './basePage.js';

export class CreatePage extends BasePage {
  constructor(page) {
    super(page);
    this.form = page.getByTestId('create-ad-form');
    this.title = page.getByTestId('title-input');
    this.description = page.getByTestId('description-input');
    this.price = page.getByTestId('price-input');
    this.quantity = page.getByTestId('quantity-input');
    this.preview = page.getByTestId('new-photo-preview-0');
    this.loginHeading = page.getByRole('heading', { name: 'Вход в аккаунт', exact: true });
  }

  async open() {
    await super.open('/advertisements/create');
  }

  error(field) {
    return this.page.getByTestId(`${field}-error`);
  }

  async fill(ad) {
    await this.title.fill(ad.title);
    await this.description.fill(ad.description);
    await this.price.fill(ad.price);
    await this.page.getByTestId('quantity-toggle').click();
    await this.quantity.fill(ad.quantity);
    await this.page.getByTestId('photo-input').setInputFiles(ad.photo);
    await this.preview.waitFor();
  }

  async submit() {
    await this.page.getByTestId('submit-button').click();
  }
}
