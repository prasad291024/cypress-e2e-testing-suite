/**
 * Base Page Object Model class — chain methods by returning `this`.
 */
class BasePage {
  visit(path) {
    cy.visit(path)
    return this
  }

  click(selector) {
    cy.get(selector).click()
    return this
  }

  type(selector, text) {
    cy.get(selector).clear().type(text)
    return this
  }

  shouldBeVisible(selector) {
    cy.get(selector).should('be.visible')
    return this
  }

  shouldContain(selector, text) {
    cy.get(selector).should('contain', text)
    return this
  }

  urlShouldInclude(path) {
    cy.url().should('include', path)
    return this
  }
}

class SauceLoginPage extends BasePage {
  usernameInput = '#user-name'
  passwordInput = '#password'
  loginButton = '#login-button'
  errorMessage = '[data-test="error"]'

  enterUsername(u) {
    cy.get(this.usernameInput).clear().type(u)
    return this
  }

  enterPassword(p) {
    cy.get(this.passwordInput).clear().type(p)
    return this
  }

  clickLogin() {
    cy.get(this.loginButton).click()
    return this
  }

  getError() {
    return cy.get(this.errorMessage)
  }

  loginWith(username, password) {
    return this.enterUsername(username).enterPassword(password).clickLogin()
  }
}

export default BasePage
export { SauceLoginPage }
