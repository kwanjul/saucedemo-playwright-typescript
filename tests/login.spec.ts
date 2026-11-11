import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { users } from '../test-data/users';

test('Verify successful login', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.navigate();
    await loginPage.login(users.standard.username, users.standard.password);

    const inventoryPage = new InventoryPage(page);
    const actualTitle = await inventoryPage.getPageTitle();
    expect(actualTitle).toBe('Products');
});

test('Verify unsuccessful login', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.navigate();
    await loginPage.login(users.standard.username, "WrongPassword");

    await expect(loginPage.errorMessage).toHaveText('Epic sadface: Username and password do not match any user in this service');
});