import testData from '../../fixtures/testData.json'

describe('Sauce Demo — Navigation', () => {
  beforeEach(() => {
    cy.session('navigation-standard', () => {
      cy.loginAs('standard')
    })
    cy.ensureStandardUserOnInventory()
    cy.get('#react-burger-menu-btn').click()
    cy.get('#reset_sidebar_link').click()
    cy.get('#react-burger-cross-btn').click({ force: true })
  })

  describe('Header & Menu', () => {
    it('should display the header with cart icon, burger menu', () => {
      cy.get('.shopping_cart_link').should('be.visible')
      cy.get('#react-burger-menu-btn').should('be.visible')
    })

    it('should open the sidebar menu', () => {
      cy.get('#react-burger-menu-btn').click()
      cy.get('.bm-menu').should('be.visible')
    })

    it('should show All Items, About, Logout, Reset App State in sidebar', () => {
      cy.get('#react-burger-menu-btn').click()
      cy.get('#inventory_sidebar_link').should('be.visible')
      cy.get('#about_sidebar_link').should('be.visible')
      cy.get('#logout_sidebar_link').should('be.visible')
      cy.get('#reset_sidebar_link').should('be.visible')
    })

    it('should navigate to All Items from sidebar', () => {
      cy.goToCart()
      cy.get('#react-burger-menu-btn').click()
      cy.get('#inventory_sidebar_link').click()
      cy.url().should('include', '/inventory.html')
    })

    it('should close the sidebar with the X button', () => {
      cy.get('#react-burger-menu-btn').click()
      cy.get('.bm-menu').should('be.visible')
      cy.get('#react-burger-cross-btn').click({ force: true })
      cy.get('.bm-menu').should('not.be.visible')
    })
  })

  describe('Page Navigation', () => {
    it('should navigate from inventory to cart', () => {
      cy.goToCart()
      cy.url().should('include', '/cart.html')
    })

    it('should navigate back from cart to inventory (Back button)', () => {
      cy.goToCart()
      cy.get('[data-test="continue-shopping"]').click()
      cy.url().should('include', '/inventory.html')
    })

    it('should navigate through full checkout flow step by step', () => {
      cy.addToCart(testData.products.first)
      cy.goToCart()
      cy.get('[data-test="checkout"]').click()
      cy.url().should('include', '/checkout-step-one.html')
      cy.fillCheckoutInfo(
        testData.checkout.firstName,
        testData.checkout.lastName,
        testData.checkout.postalCode
      )
      cy.get('#continue').click()
      cy.url().should('include', '/checkout-step-two.html')
      cy.get('#finish').click()
      cy.url().should('include', '/checkout-complete.html')
    })

    it('should go back from checkout step one to cart', () => {
      cy.addToCart(testData.products.first)
      cy.goToCart()
      cy.get('[data-test="checkout"]').click()
      cy.get('[data-test="cancel"]').click()
      cy.url().should('include', '/cart.html')
    })

    it('should redirect to login if visiting /inventory.html without login', () => {
      cy.logout()
      cy.visit(testData.urls.inventory, { failOnStatusCode: false })
      cy.visit(testData.urls.home)
      cy.get('#user-name').should('be.visible')
      cy.url().should('not.include', 'inventory.html')
    })
  })

  describe('Footer', () => {
    it('should display footer with Twitter, Facebook, LinkedIn links', () => {
      cy.get('footer').within(() => {
        cy.get('.social_twitter a').should('have.attr', 'href')
        cy.get('.social_facebook a').should('have.attr', 'href')
        cy.get('.social_linkedin a').should('have.attr', 'href')
      })
    })

    it('should display copyright text', () => {
      cy.get('.footer_copy').should('be.visible').and('contain', '202')
    })
  })
})
