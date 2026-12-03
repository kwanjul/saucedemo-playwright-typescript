import { test as base, expect } from '@playwright/test';
import { users } from '../test-data/users';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import { ProductDetailsPage } from '../pages/ProductDetailsPage';

type CustomFixtures = {
    loginPage: LoginPage;
    inventoryPage: InventoryPage;
    authenticatedInventoryPage: InventoryPage;
    cartPage: CartPage;
    productDetailsPage: ProductDetailsPage;
};

export const test = base.extend<CustomFixtures>({
    loginPage: async ({ page }, use) => {
        const loginPage = new LoginPage(page);
        await use(loginPage);
    },

    inventoryPage: async ({ page }, use) => {
        const inventoryPage = new InventoryPage(page);
        await use(inventoryPage);
    },

    authenticatedInventoryPage: async ({ loginPage, inventoryPage }, use) => {
        await loginPage.navigate();
        await loginPage.login(users.standard.username, users.standard.password);
        await expect(inventoryPage.pageTitle).toHaveText('Products');
        await use(inventoryPage);
    },

    cartPage: async ({ page }, use) => {
        const cartPage = new CartPage(page);
        await use(cartPage);
    },

    productDetailsPage: async ({ page }, use) => {
        const productDetailsPage = new ProductDetailsPage(page);
        await use(productDetailsPage);
    }
});

export { expect };
