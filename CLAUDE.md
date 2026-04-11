# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

**Common Cypress commands:**
- `npm run cy:open` - Open Cypress Test Runner
- `npm run cy:run` - Run all tests headless
- `npm run cy:run:navigation` - Run only navigation tests
- `npm run cy:run:forms` - Run only forms tests
- `npm run cy:run:auth` - Run only authentication tests
- `npm run cy:run:ui` - Run only UI tests
- `npm run cy:run:headed` - Run tests in headed mode (visible browser)
- `npm run cy:run:chrome` - Run tests specifically in Chrome browser

**Running a single test:**
Use Cypress Test Runner (`npm run cy:open`) and select the specific test file, or use:
```
npx cypress run --spec "cypress/e2e/auth/auth.cy.js"
```

## Project Structure

```
cypress-e2e-testing-suite/
├── cypress/
│   ├── e2e/                    # Test files organized by feature
│   │   ├── auth/               # Authentication tests
│   │   ├── navigation/         # Navigation tests
│   │   ├── ui/                 # UI interaction tests
│   │   └── forms/              # Form tests
│   ├── fixtures/               # Test data (testData.json)
│   ├── pages/                  # Page Object Models
│   │   └── BasePage.js         # Base POM class + SauceLoginPage
│   ├── support/                # Custom commands and setup
│   │   ├── commands.js         # Custom Cypress commands
│   │   └── e2e.js              # Imports commands.js
│   └── videos/                 # Recorded test videos (auto-generated)
├── cypress.config.js           # Cypress configuration
├── package.json                # Scripts and dependencies
└── cypress-projects.code-workspace  # VS Code workspace
```

## Architecture & Patterns

**Page Object Model (POM):**
- BasePage.js contains common methods (visit, click, type, assertions) that return `this` for chaining
- Specific page classes (like SauceLoginPage) extend BasePage and define selectors/page-specific methods
- Tests import and instantiate page objects rather than using raw selectors

**Custom Commands:**
- Defined in cypress/support/commands.js and imported via cypress/support/e2e.js
- Encapsulate common sequences: login, logout, cart operations, checkout, sorting
- Commands are chainable and return Cypress objects where appropriate

**Test Organization:**
- Tests grouped by feature in cypress/e2e/
- Each test file uses describe() blocks for logical grouping
- beforeEach() hooks for common setup (clearing cookies/localStorage, visiting pages)
- Uses cy.session() for login persistence where appropriate (logout tests)
- Fixtures (testData.json) provide centralized test data (users, URLs, products)

**Configuration Highlights:**
- baseUrl: https://www.saucedemo.com (set in cypress.config.js)
- Screenshots and video enabled automatically on failure
- defaultCommandTimeout: 6s, pageLoadTimeout: 30s
- Retries: 2 attempts in run mode, 0 in open mode
- Viewport: 1280x720

## Best Practices for This Codebase

1. **Extend POM appropriately:** When adding new pages, create classes in cypress/pages/ that extend BasePage
2. **Add reusable commands:** For common action sequences, add to cypress/support/commands.js
3. **Use fixtures:** Store test data in cypress/fixtures/ rather than hardcoding
4. **Leverage cy.session():** For tests requiring authenticated state, use session commands to avoid repeated logins
5. **Follow existing patterns:** Maintain consistency with beforeEach hooks, describe/it organization, and assertion styles
6. **Keep selectors in POM:** Define selectors as properties in page classes, not in test files