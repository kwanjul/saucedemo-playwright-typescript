import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { users } from '../test-data/users';
import { PRODUCT } from '../test-data/products';
import productData from '../test-data/product-details.json';
import type { ProductDetails } from '../types/ProductDetails';

let loginPage: LoginPage;
let inventoryPage: InventoryPage;
const products: ProductDetails[] = productData.products;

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

test('Verify products are sorted by name Z to A', async () => {
    await inventoryPage.sortBy(InventoryPage.SORT_BY_NAME_Z_TO_A);
    const actualProductNames = await inventoryPage.getProductNames();
    const expectedProductNames = [...actualProductNames];
    expectedProductNames.sort((a, b) => b.localeCompare(a));
    expect(actualProductNames).toEqual(expectedProductNames);
});

test('Verify products are sorted by name A to Z', async () => {
    await inventoryPage.sortBy(InventoryPage.SORT_BY_NAME_A_TO_Z);
    const actualProductNames = await inventoryPage.getProductNames();
    const expectedProductNames = [...actualProductNames];
    expectedProductNames.sort((a, b) => a.localeCompare(b));
    expect(actualProductNames).toEqual(expectedProductNames);
});

test('Verify products are sorted by price low to high', async () => {
    await inventoryPage.sortBy(InventoryPage.SORT_BY_PRICE_LOW_TO_HIGH);
    const actualProductPrices = await inventoryPage.getProductPrices();
    const expectedProductPrices = [...actualProductPrices];
    expectedProductPrices.sort((a, b) => a - b);
    expect(actualProductPrices).toEqual(expectedProductPrices);
});

test('Verify products are sorted by price high to low', async () => {
    await inventoryPage.sortBy(InventoryPage.SORT_BY_PRICE_HIGH_TO_LOW);
    const actualProductPrices = await inventoryPage.getProductPrices();
    const expectedProductPrices = [...actualProductPrices];
    expectedProductPrices.sort((a, b) => b - a);
    expect(actualProductPrices).toEqual(expectedProductPrices);
});

for (const product of products) {
    test(`Verify product details for ${product.name}`, async () => {
        const actualProductDetails = await inventoryPage.getProductDetails(product.name);
        expect(actualProductDetails.name).toBe(product.name);
        expect(actualProductDetails.description).toBe(product.description);
        expect(actualProductDetails.price).toBe(product.price);
        await expect(inventoryPage.getAddToCartButton(product.name)).toBeVisible();
    });
}