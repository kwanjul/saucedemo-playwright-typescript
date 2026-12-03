import { test, expect } from '../fixtures/base';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import { PRODUCT } from '../test-data/products';
import productData from '../test-data/product-details.json';
import type { ProductDetails } from '../types/ProductDetails';

const products: ProductDetails[] = productData.products;

async function navigateToCartAndVerify(inventoryPage: InventoryPage, cartPage: CartPage): Promise<void> {
    await inventoryPage.navigateToCart();
    await expect(cartPage.pageTitle).toHaveText('Your Cart');
}

test('Verify navigation to shopping cart', async ({ authenticatedInventoryPage: inventoryPage, cartPage }) => {
    await navigateToCartAndVerify(inventoryPage, cartPage);
    await expect(cartPage.continueShoppingButton).toBeVisible();
    await expect(cartPage.checkoutButton).toBeVisible();
});

test('Verify an added product appears in the shopping cart', async ({ authenticatedInventoryPage: inventoryPage, cartPage }) => {
    await inventoryPage.addProductToCart(PRODUCT.BACKPACK);
    await navigateToCartAndVerify(inventoryPage, cartPage);
    await expect(cartPage.getCartItem(PRODUCT.BACKPACK)).toBeVisible();
    await expect(cartPage.cartItems).toHaveCount(1);
});

test('Verify multiple added products appear in the shopping cart', async ({ authenticatedInventoryPage: inventoryPage, cartPage }) => {
    await inventoryPage.addProductToCart(PRODUCT.BACKPACK);
    await inventoryPage.addProductToCart(PRODUCT.BIKE_LIGHT);
    await inventoryPage.addProductToCart(PRODUCT.BOLT_T_SHIRT);

    await navigateToCartAndVerify(inventoryPage, cartPage);
    await expect(cartPage.cartItems).toHaveCount(3);
    await expect(cartPage.getFirstCartItem()).toContainText(PRODUCT.BACKPACK);
    await expect(cartPage.getLastCartItem()).toContainText(PRODUCT.BOLT_T_SHIRT);
    await expect(cartPage.getCartItemByIndex(1)).toContainText(PRODUCT.BIKE_LIGHT);
});

for (const product of products) {
    test(`Verify product details for ${product.name} in shopping cart`, async ({ authenticatedInventoryPage: inventoryPage, cartPage }) => {
        await inventoryPage.addProductToCart(product.name);
        await navigateToCartAndVerify(inventoryPage, cartPage);
        await expect(cartPage.cartItems).toHaveCount(1);
        await expect(cartPage.getCartItemName(product.name)).toHaveText(product.name);
        await expect(cartPage.getCartItemDescription(product.name)).toHaveText(product.description);
        const expectedPriceText = `$${product.price.toFixed(2)}`;
        await expect(cartPage.getCartItemPrice(product.name)).toHaveText(expectedPriceText);
        await expect(cartPage.getCartItemQuantity(product.name)).toHaveText('1');
    });
}

test('Verify a product can be removed from the shopping cart', async ({ authenticatedInventoryPage: inventoryPage, cartPage }) => {
    await inventoryPage.addProductToCart(PRODUCT.BACKPACK);

    await navigateToCartAndVerify(inventoryPage, cartPage);
    await expect(cartPage.cartItems).toHaveCount(1);
    await expect(cartPage.getFirstCartItem()).toContainText(PRODUCT.BACKPACK);

    await cartPage.removeProductFromCart(PRODUCT.BACKPACK);
    await expect(cartPage.cartItems).toHaveCount(0);
    await expect(cartPage.getCartItem(PRODUCT.BACKPACK)).not.toBeAttached();
    await expect(cartPage.shoppingCartBadge).toHaveCount(0);
});

test('Verify that removing one product does not affect remaining products', async ({ authenticatedInventoryPage: inventoryPage, cartPage }) => {
    await inventoryPage.addProductToCart(PRODUCT.BACKPACK);
    await inventoryPage.addProductToCart(PRODUCT.BIKE_LIGHT);
    await inventoryPage.addProductToCart(PRODUCT.BOLT_T_SHIRT);

    await navigateToCartAndVerify(inventoryPage, cartPage);
    await expect(cartPage.cartItems).toHaveCount(3);
    await expect(cartPage.getCartItemName(PRODUCT.BACKPACK)).toHaveText(PRODUCT.BACKPACK);
    await expect(cartPage.getCartItemName(PRODUCT.BIKE_LIGHT)).toHaveText(PRODUCT.BIKE_LIGHT);
    await expect(cartPage.getCartItemName(PRODUCT.BOLT_T_SHIRT)).toHaveText(PRODUCT.BOLT_T_SHIRT);
    await expect(cartPage.getCartItemsExcluding(PRODUCT.BACKPACK)).toHaveCount(2);

    await cartPage.removeProductFromCart(PRODUCT.BACKPACK);
    await expect(cartPage.getCartItem(PRODUCT.BACKPACK)).toHaveCount(0);
    await expect(cartPage.cartItems).toHaveCount(2);
    await expect(cartPage.getCartItem(PRODUCT.BIKE_LIGHT)).toBeVisible();
    await expect(cartPage.getCartItem(PRODUCT.BOLT_T_SHIRT)).toBeVisible();
    await expect(cartPage.shoppingCartBadge).toHaveText('2');
});

test('Verify continue shopping navigation', async ({ page, authenticatedInventoryPage: inventoryPage, cartPage }) => {
    await navigateToCartAndVerify(inventoryPage, cartPage);

    await cartPage.continueShopping();
    await expect(inventoryPage.pageTitle).toHaveText('Products');
    await expect(page).toHaveURL(/\/inventory\.html$/);
});

test('Verify cart contents persist after continuing shopping', async ({ authenticatedInventoryPage: inventoryPage, cartPage }) => {
    await inventoryPage.addProductToCart(PRODUCT.BACKPACK);
    await inventoryPage.addProductToCart(PRODUCT.BIKE_LIGHT);

    await navigateToCartAndVerify(inventoryPage, cartPage);
    await expect(cartPage.cartItems).toHaveCount(2);
    await expect(cartPage.getCartItem(PRODUCT.BACKPACK)).toBeVisible();
    await expect(cartPage.getCartItem(PRODUCT.BIKE_LIGHT)).toBeVisible();

    await cartPage.continueShopping();
    await expect(inventoryPage.pageTitle).toHaveText('Products');
    await expect(inventoryPage.shoppingCartBadge).toHaveText('2');
    await expect(inventoryPage.getRemoveFromCartButton(PRODUCT.BACKPACK)).toBeVisible();
    await expect(inventoryPage.getRemoveFromCartButton(PRODUCT.BIKE_LIGHT)).toBeVisible();

    await navigateToCartAndVerify(inventoryPage, cartPage);
    await expect(cartPage.cartItems).toHaveCount(2);
    await expect(cartPage.getCartItem(PRODUCT.BACKPACK)).toBeVisible();
    await expect(cartPage.getCartItem(PRODUCT.BIKE_LIGHT)).toBeVisible();
});

test('Verify navigation to checkout', async ({ page, authenticatedInventoryPage: inventoryPage, cartPage }) => {
    await inventoryPage.addProductToCart(PRODUCT.BACKPACK);

    await navigateToCartAndVerify(inventoryPage, cartPage);
    await expect(cartPage.cartItems).toHaveCount(1);
    await expect(cartPage.getCartItem(PRODUCT.BACKPACK)).toBeVisible();

    await cartPage.checkout();
    await expect(page).toHaveURL(/\/checkout-step-one\.html$/);
    await expect(page.locator('.title'))
        .toHaveText('Checkout: Your Information');

});

test('Verify initial empty cart state', async ({ authenticatedInventoryPage: inventoryPage, cartPage }) => {
    await expect(inventoryPage.shoppingCartBadge).toHaveCount(0);

    await navigateToCartAndVerify(inventoryPage, cartPage);
    await expect(cartPage.cartItems).toHaveCount(0);
    await expect(cartPage.shoppingCartBadge).toHaveCount(0);
    await expect(cartPage.continueShoppingButton).toBeVisible();
    await expect(cartPage.continueShoppingButton).toBeEnabled();
    await expect(cartPage.checkoutButton).toBeVisible();
});
