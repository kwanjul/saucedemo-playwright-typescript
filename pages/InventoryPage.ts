import { Page, Locator } from '@playwright/test';
import { ProductDetails } from '../types/ProductDetails';

export class InventoryPage {
    static readonly SORT_BY_NAME_A_TO_Z = 'az';
    static readonly SORT_BY_NAME_Z_TO_A = 'za';
    static readonly SORT_BY_PRICE_LOW_TO_HIGH = 'lohi';
    static readonly SORT_BY_PRICE_HIGH_TO_LOW = 'hilo';

    readonly page: Page;
    readonly pageTitle: Locator;
    readonly hamburgerMenu: Locator;
    readonly logoutMenu: Locator;
    readonly shoppingCartBadge: Locator;
    readonly sortDropdown: Locator;
    readonly shoppingCartLink: Locator;

    constructor(page: Page) {
        this.page = page;
        this.pageTitle = page.locator('.title');
        this.hamburgerMenu = page.locator('#react-burger-menu-btn');
        this.logoutMenu = page.getByTestId('logout-sidebar-link');
        this.shoppingCartBadge = page.getByTestId('shopping-cart-badge');
        this.sortDropdown = page.getByTestId('product-sort-container');
        this.shoppingCartLink = page.locator('a.shopping_cart_link');
    }

    async getPageTitle(): Promise<string | null> {
        return await this.pageTitle.textContent();
    }

    async logout(): Promise<void> {
        await this.hamburgerMenu.click();
        await this.logoutMenu.click();
    }

    async navigateToCart(): Promise<void> {
        await this.shoppingCartLink.click();
    }

    private getProductCard(productName: string): Locator {
        return this.page.getByTestId('inventory-item').filter({
            has: this.page.getByTestId('inventory-item-name')
                .getByText(productName, { exact: true })
        });
    }

    private getProductNameLink(productName: string): Locator {
        return this.getProductCard(productName).getByTestId('inventory-item-name');
    }

    async navigateToProductDetails(productName: string): Promise<void> {
        await this.getProductNameLink(productName).click();
    }

    async getProductDetails(productName: string): Promise<ProductDetails> {
        const productCard = this.getProductCard(productName);
        const name = await productCard.getByTestId('inventory-item-name').innerText();
        const description = await productCard.getByTestId('inventory-item-desc').innerText();
        const priceText = await productCard.getByTestId('inventory-item-price').innerText();

        return {
            name: name,
            description: description,
            price: Number(priceText.replace('$', ''))
        };
    }

    getAddToCartButton(productName: string): Locator {
        return this.getProductCard(productName).getByRole('button', { name: 'Add to cart'});
    }

    getRemoveFromCartButton(productName: string): Locator {
        return this.getProductCard(productName).getByRole('button', { name: 'Remove'});
    }

    async addProductToCart(productName: string): Promise<void> {
        await this.getAddToCartButton(productName).click();
    }

    async removeProductFromCart(productName: string): Promise<void> {
        await this.getRemoveFromCartButton(productName).click();
    }

    async sortBy(sortOrder: string): Promise<void> {
        await this.sortDropdown.selectOption(sortOrder);
    }

    async getProductNames(): Promise<string[]> {
        return this.page.getByTestId('inventory-item-name').allTextContents();
    }

    async getProductPrices(): Promise<number[]> {
        const prices = await this.page.getByTestId('inventory-item-price').allTextContents();
        return prices.map(price => Number(price.replace('$', '')));
    }
}