import './commands.js'

// Avoid global clearCookies/clearLocalStorage here so cy.session() can restore
// cached login. Specs that need a logged-out state clear storage in their own beforeEach.
