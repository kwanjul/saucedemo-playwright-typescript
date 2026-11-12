import { Page, Locator } from '@playwright/test';

export class InventoryPage {
    readonly page: Page;
    readonly pageTitle: Locator;
    readonly hamburgerMenu: Locator;
    readonly logoutMenu: Locator;
    readonly shoppingCartBadge: Locator;

    constructor(page: Page) {
        this.page = page;
        this.pageTitle = page.locator('.title');
        this.hamburgerMenu = page.locator('#react-burger-menu-btn');
        this.logoutMenu = page.getByTestId('logout-sidebar-link');
        this.shoppingCartBadge = page.getByTestId('shopping-cart-badge');
    }

    async getPageTitle(): Promise<string | null> {
        return await this.pageTitle.textContent();
    }

    async logout(): Promise<void> {
        await this.hamburgerMenu.click();
        await this.logoutMenu.click();
    }

    private getProductCard(productName: string): Locator {
        return this.page.getByTestId('inventory-item').filter({
            has: this.page.getByTestId('inventory-item-name')
                .getByText(productName, { exact: true })
        });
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
}