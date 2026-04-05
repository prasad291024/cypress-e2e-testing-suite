import { SauceLoginPage } from '../../pages/BasePage.js'
import testData from '../../fixtures/testData.json'

describe('Sauce Demo — Authentication', () => {
  describe('Login Page', () => {
    beforeEach(() => {
      cy.clearCookies()
      cy.clearLocalStorage()
      cy.visit(testData.urls.login)
    })

    it('should display login page with username, password, and login button', () => {
      cy.get('#user-name').should('be.visible')
      cy.get('#password').should('be.visible')
      cy.get('#login-button').should('be.visible')
    })

    it('should show logo and title', () => {
      cy.title().should('eq', 'Swag Labs')
      cy.get('.login_logo').should('be.visible')
    })

    it('should show error for empty credentials', () => {
      cy.get('#login-button').click()
      cy.get('[data-test="error"]').should('be.visible').and('contain', 'Username is required')
    })

    it('should show error for invalid credentials (check error message text)', () => {
      const loginPage = new SauceLoginPage()
      loginPage.loginWith(testData.users.invalid.username, testData.users.invalid.password)
      cy.get('[data-test="error"]')
        .should('be.visible')
        .and('contain', 'Username and password do not match')
    })

    it('should show "locked out" error for locked_out_user', () => {
      cy.get('#user-name').clear().type(testData.users.locked.username)
      cy.get('#password').clear().type(testData.users.locked.password)
      cy.get('#login-button').click()
      cy.get('[data-test="error"]')
        .should('be.visible')
        .and('contain', 'locked out')
    })

    it('should login successfully as standard_user → redirects to /inventory.html', () => {
      cy.login(testData.users.standard.username, testData.users.standard.password)
    })

    it('should login successfully as problem_user', () => {
      cy.loginAs('problem')
    })

    it('should login successfully as performance_glitch_user (use timeout: 10000)', () => {
      cy.visit('/')
      cy.get('#user-name').clear().type(testData.users.performance.username)
      cy.get('#password').clear().type(testData.users.performance.password)
      cy.get('#login-button').click()
      cy.url({ timeout: 10000 }).should('include', '/inventory.html')
    })

    it('should show all accepted usernames on the login page', () => {
      cy.get('#login_credentials').within(() => {
        cy.contains('standard_user').should('exist')
        cy.contains('locked_out_user').should('exist')
        cy.contains('problem_user').should('exist')
        cy.contains('performance_glitch_user').should('exist')
      })
    })
  })

  describe('Logout', () => {
    beforeEach(() => {
      cy.clearCookies()
      cy.clearLocalStorage()
      cy.session('auth-logout-user', () => {
        cy.login(testData.users.standard.username, testData.users.standard.password)
      })
      cy.ensureStandardUserOnInventory()
    })

    it('should logout successfully → URL back to "/"', () => {
      cy.logout()
      cy.url().should('match', /\/$/)
    })

    it('should not access inventory page after logout (redirects to login)', () => {
      cy.logout()
      cy.visit(testData.urls.home)
      cy.get('#user-name').should('be.visible')
      cy.get('#password').should('be.visible')
      cy.url().should('not.include', 'inventory.html')
    })
  })
})
