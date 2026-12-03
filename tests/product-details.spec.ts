import { test, expect } from '../fixtures/base';
import type { InventoryPage } from '../pages/InventoryPage';
import type { ProductDetailsPage } from '../pages/ProductDetailsPage';
import { PRODUCT } from '../test-data/products';
import productData from '../test-data/product-details.json';
import type { ProductDetails } from '../types/ProductDetails';

const products: ProductDetails[] = productData.products;

async function navigateToProductDetailsPageAndVerify(
    productName: string, 
    inventoryPage: InventoryPage, 
    productDetailsPage: ProductDetailsPage
): Promise<void> {
    await inventoryPage.navigateToProductDetails(productName);
    await expect(productDetailsPage.backToProductsButton).toBeVisible();
    await expect(productDetailsPage.productName).toHaveText(productName);
}

test('Verify navigation to product details page', async ({ page, 
    authenticatedInventoryPage: inventoryPage, productDetailsPage }) => {
    await navigateToProductDetailsPageAndVerify(PRODUCT.BACKPACK, inventoryPage, productDetailsPage);
    await expect(page).toHaveURL(/\/inventory-item\.html/);
    await expect(productDetailsPage.addToCartButton).toBeVisible();
    await expect(productDetailsPage.removeFromCartButton).toHaveCount(0);
    await expect(productDetailsPage.shoppingCartBadge).toHaveCount(0);
});

for (const product of products) {
    test(`Verify product details for ${product.name} on product details page`, 
        async ({ authenticatedInventoryPage: inventoryPage, productDetailsPage }) => {
        await navigateToProductDetailsPageAndVerify(product.name, inventoryPage, productDetailsPage);
        await expect(productDetailsPage.productDescription).toHaveText(product.description);
        const expectedPriceText = `$${product.price.toFixed(2)}`;
        await expect(productDetailsPage.productPrice).toHaveText(expectedPriceText);
        await expect(productDetailsPage.addToCartButton).toBeVisible();
        await expect(productDetailsPage.removeFromCartButton).toHaveCount(0);

        const productImage = productDetailsPage.getProductImage(product.name);
        await expect(productImage).toBeVisible();
        await expect(productImage).toHaveJSProperty('complete', true);
        await expect.poll(async () => {
            return await productImage.evaluate(
                (element: HTMLImageElement) => element.naturalWidth
            );
        }).toBeGreaterThan(0);
    });
}

test('Verify adding a product to the cart from product details page', 
    async ({ authenticatedInventoryPage: inventoryPage, productDetailsPage }) => {
    await navigateToProductDetailsPageAndVerify(PRODUCT.BACKPACK, inventoryPage, productDetailsPage);
    await expect(productDetailsPage.addToCartButton).toBeVisible();
    await expect(productDetailsPage.addToCartButton).toBeEnabled();
    await expect(productDetailsPage.shoppingCartBadge).toHaveCount(0);

    await productDetailsPage.addToCart();
    await expect(productDetailsPage.addToCartButton).toHaveCount(0);
    await expect(productDetailsPage.removeFromCartButton).toBeVisible();
    await expect(productDetailsPage.removeFromCartButton).toBeEnabled();
    await expect(productDetailsPage.shoppingCartBadge).toHaveText('1');
});

test('Verify removing a product from the cart from product details page', 
    async ({ authenticatedInventoryPage: inventoryPage, productDetailsPage }) => {
    await navigateToProductDetailsPageAndVerify(PRODUCT.BACKPACK, inventoryPage, productDetailsPage);
    await productDetailsPage.addToCart();
    await expect(productDetailsPage.shoppingCartBadge).toHaveText('1');
    await expect(productDetailsPage.removeFromCartButton).toBeVisible();
    await expect(productDetailsPage.removeFromCartButton).toBeEnabled();

    await productDetailsPage.removeFromCart();
    await expect(productDetailsPage.removeFromCartButton).toHaveCount(0);
    await expect(productDetailsPage.addToCartButton).toBeVisible();
    await expect(productDetailsPage.addToCartButton).toBeEnabled();
    await expect(productDetailsPage.shoppingCartBadge).toHaveCount(0);
});

test('Verify navigation back to inventory page from product details page', 
    async ({ page, authenticatedInventoryPage: inventoryPage, productDetailsPage }) => {
    await navigateToProductDetailsPageAndVerify(PRODUCT.BACKPACK, inventoryPage, productDetailsPage);
    await expect(productDetailsPage.backToProductsButton).toBeEnabled();

    await productDetailsPage.backToProducts();
    await expect(page).toHaveURL(/\/inventory\.html$/);
    await expect(inventoryPage.pageTitle).toHaveText('Products');
    await expect(inventoryPage.getAddToCartButton(PRODUCT.BACKPACK)).toBeVisible();
    await expect(inventoryPage.getAddToCartButton(PRODUCT.BACKPACK)).toBeEnabled();
    await expect(inventoryPage.shoppingCartBadge).toHaveCount(0);
});

test('Verify cart state persistence across product details, inventory and cart pages', 
    async ({ authenticatedInventoryPage: inventoryPage, productDetailsPage, cartPage }) => {
    await navigateToProductDetailsPageAndVerify(PRODUCT.BACKPACK, inventoryPage, productDetailsPage);
    await productDetailsPage.addToCart();
    await expect(productDetailsPage.shoppingCartBadge).toHaveText('1');

    await productDetailsPage.backToProducts();
    await expect(inventoryPage.pageTitle).toHaveText('Products');
    await expect(inventoryPage.getRemoveFromCartButton(PRODUCT.BACKPACK)).toBeVisible();
    await expect(inventoryPage.getAddToCartButton(PRODUCT.BACKPACK)).toHaveCount(0);
    await expect(inventoryPage.shoppingCartBadge).toHaveText('1');

    await navigateToProductDetailsPageAndVerify(PRODUCT.BACKPACK, inventoryPage, productDetailsPage);
    await expect(productDetailsPage.removeFromCartButton).toBeVisible();
    await expect(productDetailsPage.addToCartButton).toHaveCount(0);
    await expect(productDetailsPage.shoppingCartBadge).toHaveText('1');

    await productDetailsPage.navigateToCart();
    await expect(cartPage.pageTitle).toHaveText('Your Cart');
    await expect(cartPage.cartItems).toHaveCount(1);
    await expect(cartPage.getCartItemName(PRODUCT.BACKPACK)).toHaveText(PRODUCT.BACKPACK);
    await expect(cartPage.getCartItemQuantity(PRODUCT.BACKPACK)).toHaveText('1');
});
