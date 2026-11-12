import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { users } from '../test-data/users';
import { PRODUCT } from '../test-data/products';

let loginPage: LoginPage;
let inventoryPage: InventoryPage;

test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.navigate();
    await loginPage.login(users.standard.username, users.standard.password);

    inventoryPage = new InventoryPage(page);
    await expect(inventoryPage.pageTitle).toHaveText('Products');
});

async function addProductToCartAndVerify(productName: string): Promise<void> {
    await inventoryPage.addProductToCart(productName);
    await expect(inventoryPage.getRemoveFromCartButton(productName)).toBeVisible();
}

async function removeProductFromCartAndVerify(productName: string): Promise<void> {
    await inventoryPage.removeProductFromCart(productName);
    await expect(inventoryPage.getAddToCartButton(productName)).toBeVisible();
}

test('Verify successful logout', async ({ page }) => {
    await inventoryPage.logout();
    await expect(page).toHaveURL('/');
    await expect(loginPage.usernameInput).toBeVisible();
});

test('Verify user can add a product to the shopping cart', async () => {
    await addProductToCartAndVerify(PRODUCT.BACKPACK);
    await expect(inventoryPage.shoppingCartBadge).toHaveText('1');
});

test('Verify user can remove a product from the shopping cart', async () => {
    await addProductToCartAndVerify(PRODUCT.BACKPACK);
    await removeProductFromCartAndVerify(PRODUCT.BACKPACK);
    await expect(inventoryPage.shoppingCartBadge).toBeHidden();
});

test('Verify user can add multiple products to the shopping cart', async () => {
    await addProductToCartAndVerify(PRODUCT.BACKPACK);
    await addProductToCartAndVerify(PRODUCT.BIKE_LIGHT);
    await expect(inventoryPage.shoppingCartBadge).toHaveText('2');
});

test('Verify removing one product leaves other products in the cart', async () => {
    await addProductToCartAndVerify(PRODUCT.BACKPACK);
    await addProductToCartAndVerify(PRODUCT.BIKE_LIGHT);
    await expect(inventoryPage.shoppingCartBadge).toHaveText('2');

    await removeProductFromCartAndVerify(PRODUCT.BACKPACK);
    await expect(inventoryPage.getRemoveFromCartButton(PRODUCT.BIKE_LIGHT)).toBeVisible();
    await expect(inventoryPage.shoppingCartBadge).toHaveText('1');
});