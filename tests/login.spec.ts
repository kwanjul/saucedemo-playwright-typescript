import { test, expect } from '../fixtures/base';
import { users } from '../test-data/users';

test.use({
    storageState: {
        cookies: [],
        origins: [],
    },
});

test.beforeEach(async ({ loginPage }) => {
    await loginPage.navigate();
});

test('Verify successful login', async ({ loginPage, inventoryPage }) => {
    await loginPage.login(users.standard.username, users.standard.password);
    await expect(inventoryPage.pageTitle).toHaveText('Products');
});

test('Verify unsuccessful login', async ({ loginPage }) => {
    await loginPage.login(users.standard.username, "WrongPassword");
    await expect(loginPage.errorMessage).toHaveText('Epic sadface: Username and password do not match any user in this service');
});
