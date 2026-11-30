import { Page, Locator } from '@playwright/test';

export class ProductDetailsPage {
    readonly page: Page;
    readonly backToProductsButton: Locator;
    readonly productName: Locator;
    readonly productDescription: Locator;
    readonly productPrice: Locator;
    readonly addToCartButton: Locator;
    readonly removeFromCartButton: Locator;
    readonly shoppingCartBadge: Locator;
    readonly shoppingCartLink: Locator;

    constructor(page: Page) {
        this.page = page;
        this.backToProductsButton = page.getByRole('button', { name: 'Back to products', exact: true });
        this.productName = page.getByTestId('inventory-item-name');
        this.productDescription = page.getByTestId('inventory-item-desc');
        this.productPrice = page.getByTestId('inventory-item-price');
        this.addToCartButton = page.getByRole('button', { name: 'Add to cart', exact: true });
        this.removeFromCartButton = page.getByRole('button', { name: 'Remove', exact: true });
        this.shoppingCartBadge = page.getByTestId('shopping-cart-badge');
        this.shoppingCartLink = page.locator('a.shopping_cart_link');
    }

    async backToProducts(): Promise<void> {
        await this.backToProductsButton.click();
    }

    async addToCart(): Promise<void> {
        await this.addToCartButton.click();
    }

    async removeFromCart(): Promise<void> {
        await this.removeFromCartButton.click();
    }

    async navigateToCart(): Promise<void> {
        await this.shoppingCartLink.click();
    }

    getProductImage(productName: string): Locator {
        return this.page.getByAltText(productName, { exact: true });
    }
}
