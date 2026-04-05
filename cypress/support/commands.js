// Custom Cypress commands — Sauce Demo (loaded from e2e.js)

Cypress.Commands.add('login', (username, password) => {
  cy.visit('/')
  cy.get('#user-name').clear().type(username)
  cy.get('#password').clear().type(password)
  cy.get('#login-button').click()
  cy.url().should('include', '/inventory.html')
})

Cypress.Commands.add('loginAs', (userType) => {
  const allowed = ['standard', 'locked', 'problem', 'performance']
  if (!allowed.includes(userType)) {
    throw new Error(`loginAs: userType must be one of ${allowed.join(', ')}`)
  }
  cy.fixture('testData').then((testData) => {
    const user = testData.users[userType]
    if (userType === 'locked') {
      cy.visit('/')
      cy.get('#user-name').clear().type(user.username)
      cy.get('#password').clear().type(user.password)
      cy.get('#login-button').click()
    } else {
      cy.login(user.username, user.password)
    }
  })
})

Cypress.Commands.add('logout', () => {
  cy.get('#react-burger-menu-btn').click()
  cy.get('#logout_sidebar_link').click()
})

Cypress.Commands.add('addToCart', (productName) => {
  cy.get('.inventory_item')
    .contains('.inventory_item_name', productName)
    .closest('.inventory_item')
    .find('button')
    .click()
})

Cypress.Commands.add('removeFromCart', (productName) => {
  cy.get('.inventory_item')
    .contains('.inventory_item_name', productName)
    .closest('.inventory_item')
    .find('button')
    .click()
})

Cypress.Commands.add('getCartCount', () => {
  return cy.get('.shopping_cart_badge').invoke('text')
})

Cypress.Commands.add('goToCart', () => {
  cy.get('.shopping_cart_link').click()
})

Cypress.Commands.add('sortProducts', (optionText) => {
  cy.get('.product_sort_container').select(optionText)
})

Cypress.Commands.add('fillCheckoutInfo', (firstName, lastName, postalCode) => {
  cy.get('#first-name').clear().type(firstName)
  cy.get('#last-name').clear().type(lastName)
  cy.get('#postal-code').clear().type(postalCode)
})

/**
 * After cy.session() restores storage, visit home and call cy.login if the login form
 * is still shown (Sauce Demo may not redirect to inventory from `/` until credentials run again).
 */
Cypress.Commands.add('ensureStandardUserOnInventory', () => {
  cy.fixture('testData').then((d) => {
    cy.visit(d.urls.home)
    cy.get('body').then(($body) => {
      if ($body.find('#user-name').length) {
        cy.login(d.users.standard.username, d.users.standard.password)
      }
    })
    cy.get('#inventory_container', { timeout: 15000 }).should('be.visible')
  })
})
