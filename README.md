# Sauce Demo E2E Test Suite

End-to-end UI tests for [Sauce Demo](https://www.saucedemo.com/) using [Cypress](https://www.cypress.io/). The project includes a Page Object base class, JSON fixtures, custom commands, and specs grouped by feature (authentication, navigation, UI, cart & checkout).

## Folder structure

```
cypress-e2e-testing-suite/
├── cypress/
│   ├── e2e/
│   │   ├── navigation/
│   │   │   └── navigation.cy.js
│   │   ├── forms/
│   │   │   └── forms.cy.js
│   │   ├── auth/
│   │   │   └── auth.cy.js
│   │   └── ui/
│   │       └── ui.cy.js
│   ├── fixtures/
│   │   └── testData.json
│   ├── pages/
│   │   └── BasePage.js
│   └── support/
│       ├── commands.js
│       └── e2e.js
├── cypress.config.js
├── package.json
└── README.md
```

## Setup

1. **Install dependencies** (from this folder):

   ```bash
   npm install
   ```

2. **Base URL** — In `cypress.config.js`, `e2e.baseUrl` is set to **https://www.saucedemo.com**. Change it only if you point tests at another environment.

3. **Test data** — `cypress/fixtures/testData.json` holds Sauce Demo users, routes, product names, checkout fields, and sort option labels. Specs import it with:

   ```javascript
   import testData from '../../fixtures/testData.json'
   ```

4. **Open or run Cypress**:

   ```bash
   npm run cy:open
   ```

   ```bash
   npm run cy:run
   ```

## npm scripts

| Script | Command | What it does |
|--------|---------|--------------|
| `cy:open` | `cypress open` | Interactive Test Runner (pick browser and specs). |
| `cy:run` | `cypress run` | Headless run of all specs (CI-friendly). |
| `cy:run:navigation` | `cypress run --spec "cypress/e2e/navigation/**"` | Only navigation specs. |
| `cy:run:forms` | `cypress run --spec "cypress/e2e/forms/**"` | Only cart & checkout specs. |
| `cy:run:auth` | `cypress run --spec "cypress/e2e/auth/**"` | Only authentication specs. |
| `cy:run:ui` | `cypress run --spec "cypress/e2e/ui/**"` | Only UI & interactions specs. |
| `cy:run:headed` | `cypress run --headed` | Headless off — see the browser. |
| `cy:run:chrome` | `cypress run --browser chrome` | Force Chrome. |

## Test files

| File | Area covered |
|------|----------------|
| `cypress/e2e/auth/auth.cy.js` | Login page (fields, errors, valid users, credentials copy), logout and post-logout access. |
| `cypress/e2e/navigation/navigation.cy.js` | Header, burger menu, sidebar links, inventory ↔ cart ↔ checkout navigation, unauthenticated access, footer links and copyright. |
| `cypress/e2e/ui/ui.cy.js` | Inventory layout (six products, sort options, price format), product detail page, cart badge, mobile/tablet viewports. |
| `cypress/e2e/forms/forms.cy.js` | Cart (add/remove, continue shopping, reload), checkout step-one validation, step-two totals, order complete flow. |

## Sauce Demo test users

| User | Username | Password | Notes |
|------|----------|----------|--------|
| Standard | `standard_user` | `secret_sauce` | Normal shopping flow; used in most `beforeEach` sessions. |
| Locked out | `locked_out_user` | `secret_sauce` | Login rejected with a locked-out error message. |
| Problem | `problem_user` | `secret_sauce` | Logged in successfully; images/UI can look wrong (by design). |
| Performance | `performance_glitch_user` | `secret_sauce` | Logged in successfully; UI can be slow (tests may use a longer timeout). |
| Invalid (fixture) | `invalid_user` | `wrong_password` | Used only for invalid-credentials tests (not a real Sauce Demo account). |

## Custom commands

Defined in `cypress/support/commands.js` and loaded from `e2e.js`.

| Command | Usage example | Purpose |
|---------|----------------|---------|
| `cy.login` | `cy.login('standard_user', 'secret_sauce')` | Visit `/`, fill `#user-name` / `#password`, click `#login-button`, assert URL includes `/inventory.html`. |
| `cy.loginAs` | `cy.loginAs('standard')` | Loads `testData` and logs in as `standard`, `locked`, `problem`, or `performance` (`locked` does not assert inventory). |
| `cy.logout` | `cy.logout()` | Open burger menu, click `#logout_sidebar_link`. |
| `cy.addToCart` | `cy.addToCart('Sauce Labs Backpack')` | Within `.inventory_item`, find by name, click Add to cart. |
| `cy.removeFromCart` | `cy.removeFromCart('Sauce Labs Backpack')` | Same container, click Remove. |
| `cy.getCartCount` | `cy.getCartCount().should('eq', '2')` | Yields text of `.shopping_cart_badge`. |
| `cy.goToCart` | `cy.goToCart()` | Click `.shopping_cart_link`. |
| `cy.sortProducts` | `cy.sortProducts('Name (A to Z)')` | Select option on `.product_sort_container`. |
| `cy.fillCheckoutInfo` | `cy.fillCheckoutInfo('John', 'Doe', '12345')` | Fill `#first-name`, `#last-name`, `#postal-code`. |
| `cy.ensureStandardUserOnInventory` | `cy.ensureStandardUserOnInventory()` | After `cy.session()`, visit home and call `cy.login` if the login form is still shown, then assert `#inventory_container` is visible. |

Authenticated specs combine `cy.session()` with `cy.ensureStandardUserOnInventory()` so cached sessions stay fast while still landing on inventory reliably (direct `cy.visit('/inventory.html')` can return **404** when the browser is not yet authenticated).

## Beginner tips

- **Selectors** — Prefer stable Sauce Demo hooks: `#user-name`, `#password`, `#login-button`, `.inventory_item`, `[data-test="..."]` where used in the app.
- **Flaky tests** — Use Cypress’s retrying assertions (`should`), avoid fixed `cy.wait(ms)` unless unavoidable, and wait on network with `cy.intercept` + aliases when needed.
- **CI** — Use `npm run cy:run`, cache `~/.cache/Cypress`, and install with `npm ci`. Run against Sauce Demo or a mirror you control.
- **Screenshots** — Failures capture screenshots automatically when `screenshotOnRunFailure` is enabled (set in `cypress.config.js`).
- **Video** — `video: true` records runs in headless mode; disable in CI if you need faster, lighter jobs.

## Documentation links

- [Cypress documentation](https://docs.cypress.io/)
- [Best practices](https://docs.cypress.io/app/core-concepts/best-practices)
- [Assertions reference](https://docs.cypress.io/app/references/assertions)
- [Sauce Demo](https://www.saucedemo.com/)
