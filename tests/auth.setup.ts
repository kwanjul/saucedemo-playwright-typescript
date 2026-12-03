import { test, expect } from '../fixtures/base';
import { users } from '../test-data/users';

test('Authenticate standard user and save storage state', async ({ context, loginPage, inventoryPage }) => {
    await loginPage.navigate();
    await loginPage.login(users.standard.username, users.standard.password);
    await expect(inventoryPage.pageTitle).toHaveText('Products');
    await context.storageState({ path: 'playwright/.auth/user.json' });
});
