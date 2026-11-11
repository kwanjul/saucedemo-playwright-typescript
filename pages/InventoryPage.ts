import { Page, Locator } from '@playwright/test';

export class InventoryPage {
    readonly page: Page;
    readonly pageTitle: Locator;
    readonly hamburgerMenu: Locator;
    readonly logoutMenu: Locator;

    constructor(page: Page) {
        this.page = page;
        this.pageTitle = page.locator('.title');
        this.hamburgerMenu = page.locator('#react-burger-menu-btn');
        this.logoutMenu = page.getByTestId('logout-sidebar-link');
    }

    async getPageTitle(): Promise<string | null> {
        return await this.pageTitle.textContent();
    }

    async logout(): Promise<void> {
        await this.hamburgerMenu.click();
        await this.logoutMenu.click();
    }

}