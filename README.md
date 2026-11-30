# SauceDemo — Playwright + TypeScript Automation Framework

[![Playwright Tests](https://github.com/kwanjul/saucedemo-playwright-typescript/actions/workflows/playwright.yml/badge.svg?branch=main)](https://github.com/kwanjul/saucedemo-playwright-typescript/actions/workflows/playwright.yml)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![Playwright](https://img.shields.io/badge/Playwright-1.65-2EAD33)
![Node.js](https://img.shields.io/badge/Node.js-24-339933?logo=node.js&logoColor=white)
![Test cases](https://img.shields.io/badge/Test%20cases-32-blue)

## Live test execution report

**[View the latest Playwright HTML report](https://kwanjul.github.io/saucedemo-playwright-typescript/)** · [GitHub Actions run history](https://github.com/kwanjul/saucedemo-playwright-typescript/actions)

The interactive report is published automatically to GitHub Pages from the CI workflow on the `main` branch. No GitHub account, download or local installation is required to view it.

**Version 1.0 baseline:** 32 automated test cases across three browser projects, with 96 passing executions in the full local regression run on November 30, 2026. See the live report for current results.

## Overview

This portfolio project is a UI test automation framework for [SauceDemo](https://www.saucedemo.com/), built using Playwright Test and TypeScript. It demonstrates maintainable test design, typed Page Objects, data-driven testing, cross-browser regression, automated code-quality checks and continuous test reporting.

The project is part of a series of implementations of the same application in multiple programming languages, demonstrating how common automation design principles translate across technology stacks.

## Technology stack

| Technology | Purpose |
| --- | --- |
| TypeScript 6 | Strongly typed test and framework code |
| Playwright Test 1.65 | Browser automation, test runner, assertions and reporting |
| Node.js 24 / npm | Runtime and dependency management |
| ESLint / typescript-eslint | Static analysis and type-aware linting |
| GitHub Actions | Continuous integration and scheduled regression |
| GitHub Pages | Public HTML report hosting |
| JSON / TypeScript | External test data, constants and interfaces |

## Framework features

- **Page Object Model (POM):** centralizes page-specific locators and interaction methods for Login, Inventory and Shopping Cart.
- **Data-driven testing:** validates the name, description and price of all six products against JSON test data on both the Inventory and Cart pages.
- **Cross-browser execution:** runs the same suite against Chromium, Firefox and WebKit.
- **Test isolation:** uses Playwright's built-in page fixture and fresh browser contexts, with reusable `beforeEach` login setup where appropriate.
- **Synchronization:** uses Playwright's automatic actionability checks and auto-retrying web assertions for UI state validation.
- **Strong typing:** uses typed locators, method parameters, return types, product constants and a `ProductDetails` interface.
- **Code-quality gates:** enforces strict TypeScript checking and type-aware ESLint rules, including detection of floating promises.
- **Failure diagnostics:** retains traces and videos for failed attempts and captures failure screenshots.
- **Continuous reporting:** publishes the latest generated report from `main` and retains downloadable CI reports for 14 days.

## Test coverage

| Test suite | Test cases | Executions across 3 browsers |
| --- | ---: | ---: |
| Login | 2 | 6 |
| Inventory | 15 | 45 |
| Shopping Cart | 15 | 45 |
| **Total** | **32** | **96** |

### Login — 2 tests

- Successful login and validation of the Inventory page.
- Unsuccessful login with an incorrect password and validation of the error message.

### Inventory — 15 tests

- Successful logout and return to the Login page.
- Adding and removing individual products, adding multiple products, and removing one product while retaining others.
- Shopping cart badge and Add to cart / Remove button state validation.
- Sorting by product name (A–Z and Z–A) and price (low–high and high–low).
- Data-driven validation of product names, descriptions, prices and Add to cart buttons for all six products (six tests).

### Shopping Cart — 15 tests

- Navigation to the cart and validation of its controls.
- Single- and multiple-product cart contents, including item ordering.
- Data-driven validation of names, descriptions, formatted prices and quantities for all six products (six tests).
- Removing products, validating DOM removal and verifying that other products remain unaffected.
- Continue Shopping navigation and cart persistence across page transitions.
- Navigation to the first checkout page, including destination URL and page title validation.
- Initial empty cart state, cart badge absence and button availability.

## Framework architecture

```text
saucedemo-playwright-typescript/
├── .github/
│   └── workflows/
│       └── playwright.yml          # CI, artifacts and Pages deployment
├── pages/
│   ├── LoginPage.ts                # Login interactions and locators
│   ├── InventoryPage.ts            # Product catalog and cart interactions
│   └── CartPage.ts                 # Cart items, removal and navigation
├── tests/
│   ├── login.spec.ts
│   ├── inventory.spec.ts
│   └── cart.spec.ts
├── test-data/
│   ├── users.ts                    # Public demo credentials
│   ├── products.ts                 # Reusable product name constants
│   └── product-details.json        # Expected product details
├── types/
│   └── ProductDetails.ts           # Typed product data contract
├── eslint.config.mjs
├── playwright.config.ts
├── tsconfig.json
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```

Test specifications define scenarios and assertions. Page Objects encapsulate selectors and browser interactions. Test data remains separate from test logic, while shared configuration controls browser projects, execution and reporting.

### Example: Page Object interaction and scoped assertions

```typescript
test('Verify an added product appears in the shopping cart', async () => {
    await inventoryPage.addProductToCart(PRODUCT.BACKPACK);
    await navigateToCartAndVerify();
    await expect(cartPage.getCartItem(PRODUCT.BACKPACK)).toBeVisible();
    await expect(cartPage.cartItems).toHaveCount(1);
});
```

### Locator strategies

The framework demonstrates a range of locator APIs using the application itself:

| Strategy | Example usage |
| --- | --- |
| Test IDs | `getByTestId('inventory-item')` using the configured `data-test` attribute |
| Accessible roles | `getByRole('button', { name: 'Remove', exact: true })` |
| Text | `getByText('Your Cart', { exact: true })` |
| CSS selectors | IDs, classes and attribute selectors |
| XPath | Scoped selection of cart item quantity |
| Locator filtering | `filter({ has: ... })`, `hasText`, `hasNotText` |
| Locator chaining | Locate a product card, then a specific child element |
| Locator intersection | `and()` to combine conditions on the same element |
| Positional locators | `first()`, `last()`, `nth()` for ordered cart items |

Role and test-ID selectors are used alongside CSS and XPath to demonstrate different approaches. The suite also exercises exact-text, partial-text, count, visibility, enabled-state, DOM attachment and URL assertions.

## Getting started

### Prerequisites

- [Node.js 24](https://nodejs.org/) and npm
- Git
- Internet access to SauceDemo and the browser download servers

### Installation

```bash
git clone https://github.com/kwanjul/saucedemo-playwright-typescript.git
cd saucedemo-playwright-typescript
npm ci
npx playwright install
```

On Linux, install browser system dependencies as needed:

```bash
npx playwright install --with-deps
```

### Run tests

| Command | Purpose |
| --- | --- |
| `npx playwright test` | Full regression across all three browsers |
| `npx playwright test --project=chromium` | Chromium only (32 tests) |
| `npx playwright test --project=firefox` | Firefox only |
| `npx playwright test --project=webkit` | WebKit only |
| `npx playwright test tests/cart.spec.ts` | Shopping Cart suite |
| `npx playwright test --headed` | Execute with visible browser windows |
| `npx playwright test --ui` | Interactive Playwright UI mode |
| `npx playwright test --project=chromium --debug` | Debug using Playwright Inspector |
| `npx playwright show-report` | Open the locally generated HTML report |

### Code-quality checks

```bash
npm run lint
npm run typecheck
```

The lint configuration includes `@typescript-eslint/no-floating-promises` to catch unhandled promises, such as inadvertently omitting `await` on browser actions or asynchronous assertions. TypeScript is configured with strict checking and `noEmit`.

## Execution configuration

| Setting | Local | CI |
| --- | --- | --- |
| Browser projects | Chromium, Firefox, WebKit | Chromium, Firefox, WebKit |
| Parallel execution | Enabled, default worker count | One worker |
| Retries | 0 | Up to 2 per failed test |
| Reporters | List and HTML | List and HTML |
| Traces | Retain on failure | Retain on failure |
| Screenshots | Only on failure | Only on failure |
| Videos | Retain on failure | Retain on failure |

The target application URL and the `data-test` test-ID convention are defined centrally in `playwright.config.ts`. CI also rejects accidental `test.only` declarations.

## Continuous integration and reporting

The [GitHub Actions workflow](.github/workflows/playwright.yml) runs on Ubuntu 24.04 with Node.js 24. It is triggered by pushes to `main`, pull requests targeting `main`, manual dispatch, and a daily schedule configured for 8:00 AM America/New_York.

```mermaid
flowchart TD
    A[Workflow trigger] --> B[Checkout and install dependencies]
    B --> C[ESLint and TypeScript checks]
    C --> D[Install Playwright browsers]
    D --> E[Cross-browser regression]
    E --> F[HTML report]
    F --> G[Downloadable CI artifact]
    F --> H[Pages artifact on main]
    H --> I[Deploy to GitHub Pages]
```

### Report availability

| Report | Access |
| --- | --- |
| Latest published HTML report | [GitHub Pages](https://kwanjul.github.io/saucedemo-playwright-typescript/) — public, no download required |
| Historical CI reports | [GitHub Actions](https://github.com/kwanjul/saucedemo-playwright-typescript/actions) — downloadable artifacts retained for 14 days; GitHub sign-in may be required |
| Local execution report | `npx playwright show-report` |

The workflow separates testing and deployment into two jobs, granting Pages write and identity-token permissions only to the deployment job. Publication is restricted to `main` and requires successful upload of a generated Pages artifact. Reports from failed test runs can still be published when generated successfully, while failures remain visible in the CI status. Pull requests do not replace the published report. If no report is generated, deployment is skipped and the previous published report remains available.

The public report contains browser-specific results, test steps, execution durations and failure attachments when available. Traces, screenshots and video are intended only for the public demonstration application; the framework should not publish reports containing sensitive data from real systems.

## Roadmap

Version 1.0 covers Login, Inventory and Shopping Cart, including navigation to checkout. Planned extensions include:

- Product Details page coverage.
- Checkout Information, Checkout Overview and Checkout Complete page coverage.
- End-to-end purchase workflows and additional negative scenarios.
- Custom fixtures and continued framework refactoring.

## Related automation portfolio projects

| Framework | Repository |
| --- | --- |
| Playwright + Java | [saucedemo-playwright-java](https://github.com/kwanjul/saucedemo-playwright-java) |
| Playwright + C# | [saucedemo-playwright-csharp](https://github.com/kwanjul/saucedemo-playwright-csharp) |
| Playwright + Python | [saucedemo-playwright-python](https://github.com/kwanjul/saucedemo-playwright-python) |
| REST Assured + Java | [restful-booker-rest-assured-java](https://github.com/kwanjul/restful-booker-rest-assured-java) |

## Author

**Julian Kwan** — Software Quality Engineering / Test Automation

[GitHub profile](https://github.com/kwanjul)

This independent portfolio project is intended for demonstration and learning. SauceDemo is a public sample application provided by Sauce Labs.
