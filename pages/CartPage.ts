import { Page, Locator } from '@playwright/test';

export class CartPage {
    readonly page: Page;
    readonly pageTitle: Locator;
    readonly continueShoppingButton: Locator;
    readonly checkoutButton: Locator;
    readonly cartItems: Locator;
    readonly shoppingCartBadge: Locator;

    constructor(page: Page) {
        this.page = page;
        this.pageTitle = page.getByText('Your Cart', { exact: true });
        this.continueShoppingButton = page.getByRole('button', { name: 'Continue Shopping', exact: true });
        this.checkoutButton = page.getByRole('button', { name: 'Checkout', exact: true });
        this.cartItems = page.getByTestId('inventory-item');
        this.shoppingCartBadge = page.getByTestId('shopping-cart-badge');
    }

    async continueShopping(): Promise<void> {
        await this.continueShoppingButton.click();
    }

    async checkout(): Promise<void> {
        await this.checkoutButton.click();
    }

    async getCartItemCount(): Promise<number> {
        return await this.cartItems.count();
    }

    getCartItem(productName: string): Locator {
        return this.cartItems.filter({ hasText: productName });
    }

    getFirstCartItem(): Locator {
        return this.cartItems.first();
    }

    getLastCartItem(): Locator {
        return this.cartItems.last();
    }

    getCartItemByIndex(index: number): Locator {
        return this.cartItems.nth(index);
    }

    getCartItemName(productName: string): Locator {
        return this.getCartItem(productName).getByTestId('inventory-item-name');
    }

    getCartItemDescription(productName: string): Locator {
        return this.getCartItem(productName).locator('div.inventory_item_desc');
    }

    getCartItemPrice(productName: string): Locator {
        return this.getCartItem(productName).locator('div[class="inventory_item_price"]');
    }

    getCartItemQuantity(productName: string): Locator {
        return this.getCartItem(productName).locator('xpath=.//div[@data-test="item-quantity"]');
    }

    getRemoveFromCartButton(productName: string): Locator {
        return this.getCartItem(productName)
            .getByRole('button', { name: 'Remove', exact: true })
            .and(this.page.locator('button[class~="cart_button"]'));
    }

    async removeProductFromCart(productName: string): Promise<void> {
        await this.getRemoveFromCartButton(productName).click();
    }

    getCartItemsExcluding(productName: string): Locator {
        return this.cartItems.filter({ hasNotText: productName });
    }


}