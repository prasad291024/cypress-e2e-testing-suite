import testData from '../../fixtures/testData.json'

describe('Sauce Demo — Cart & Checkout Forms', () => {
  beforeEach(() => {
    cy.session('forms-standard', () => {
      cy.loginAs('standard')
    })
    cy.ensureStandardUserOnInventory()
    cy.get('#react-burger-menu-btn').click()
    cy.get('#reset_sidebar_link').click()
    cy.get('#react-burger-cross-btn').click({ force: true })
  })

  describe('Cart', () => {
    it('should be empty on fresh login', () => {
      cy.get('.shopping_cart_badge').should('not.exist')
    })

    it('should add one product to cart and show it in cart', () => {
      cy.addToCart(testData.products.first)
      cy.goToCart()
      cy.get('.cart_item').should('have.length', 1)
      cy.get('.inventory_item_name').should('contain', testData.products.first)
    })

    it('should add multiple products and show all in cart', () => {
      cy.addToCart(testData.products.first)
      cy.addToCart(testData.products.second)
      cy.addToCart(testData.products.third)
      cy.goToCart()
      cy.get('.cart_item').should('have.length', 3)
    })

    it('should remove a product from the cart page', () => {
      cy.addToCart(testData.products.first)
      cy.addToCart(testData.products.second)
      cy.goToCart()
      cy.get('.cart_item')
        .contains('.inventory_item_name', testData.products.first)
        .closest('.cart_item')
        .find('button')
        .click()
      cy.get('.cart_item').should('have.length', 1)
    })

    it('should show correct product name, description, price in cart', () => {
      cy.addToCart(testData.products.first)
      cy.goToCart()
      cy.get('.cart_item').within(() => {
        cy.get('.inventory_item_name').should('contain', testData.products.first)
        cy.get('.inventory_item_desc').should('be.visible')
        cy.get('.inventory_item_price').should('be.visible').invoke('text').should('match', /^\$\d+\.\d{2}$/)
      })
    })

    it('should continue shopping from cart (goes back to inventory)', () => {
      cy.addToCart(testData.products.first)
      cy.goToCart()
      cy.get('[data-test="continue-shopping"]').click()
      cy.url().should('include', '/inventory.html')
    })

    it('should preserve cart contents after page reload', () => {
      cy.addToCart(testData.products.first)
      cy.addToCart(testData.products.second)
      cy.goToCart()
      cy.reload()
      cy.get('.cart_item').should('have.length', 2)
    })
  })

  describe('Checkout Step 1 — Your Information', () => {
    beforeEach(() => {
      cy.addToCart(testData.products.first)
      cy.goToCart()
      cy.get('[data-test="checkout"]').click()
    })

    it('should display First Name, Last Name, Postal Code fields', () => {
      cy.get('#first-name').should('be.visible')
      cy.get('#last-name').should('be.visible')
      cy.get('#postal-code').should('be.visible')
    })

    it('should show error when submitting empty checkout form', () => {
      cy.get('#continue').click()
      cy.get('[data-test="error"]').should('be.visible')
    })

    it('should show error when First Name is missing', () => {
      cy.get('#last-name').clear().type(testData.checkout.lastName)
      cy.get('#postal-code').clear().type(testData.checkout.postalCode)
      cy.get('#continue').click()
      cy.get('[data-test="error"]').should('contain', 'First Name')
    })

    it('should show error when Last Name is missing', () => {
      cy.get('#first-name').clear().type(testData.checkout.firstName)
      cy.get('#postal-code').clear().type(testData.checkout.postalCode)
      cy.get('#continue').click()
      cy.get('[data-test="error"]').should('contain', 'Last Name')
    })

    it('should show error when Postal Code is missing', () => {
      cy.get('#first-name').clear().type(testData.checkout.firstName)
      cy.get('#last-name').clear().type(testData.checkout.lastName)
      cy.get('#continue').click()
      cy.get('[data-test="error"]').should('contain', 'Postal Code')
    })

    it('should proceed to step 2 with valid info', () => {
      cy.fillCheckoutInfo(
        testData.checkout.firstName,
        testData.checkout.lastName,
        testData.checkout.postalCode
      )
      cy.get('#continue').click()
      cy.url().should('include', '/checkout-step-two.html')
    })
  })

  describe('Checkout Step 2 — Overview', () => {
    beforeEach(() => {
      cy.addToCart(testData.products.first)
      cy.addToCart(testData.products.second)
      cy.goToCart()
      cy.get('[data-test="checkout"]').click()
      cy.fillCheckoutInfo(
        testData.checkout.firstName,
        testData.checkout.lastName,
        testData.checkout.postalCode
      )
      cy.get('#continue').click()
    })

    it('should display correct item name, price in overview', () => {
      cy.get('.cart_item').should('have.length', 2)
      cy.get('.cart_item')
        .contains('.inventory_item_name', testData.products.first)
        .should('exist')
      cy.get('.inventory_item_price').should('have.length.at.least', 2)
    })

    it('should display item total, tax, and grand total', () => {
      cy.get('.summary_subtotal_label').should('be.visible')
      cy.get('.summary_tax_label').should('be.visible')
      cy.get('.summary_total_label').should('be.visible')
    })

    it('should calculate item total correctly (sum of item prices)', () => {
      cy.get('.cart_item .inventory_item_price')
        .then(($prices) => {
          const sum = [...$prices].reduce((acc, el) => {
            return acc + parseFloat(el.innerText.replace('$', ''), 10)
          }, 0)
          cy.get('.summary_subtotal_label')
            .invoke('text')
            .then((text) => {
              const match = text.match(/\$([0-9.]+)/)
              expect(match).to.not.be.null
              const displayed = parseFloat(match[1], 10)
              expect(displayed).to.be.closeTo(sum, 0.01)
            })
        })
    })

    it('should have Finish button', () => {
      cy.get('#finish').should('be.visible')
    })
  })

  describe('Checkout Complete', () => {
    it('should complete a full purchase end-to-end (add item → checkout → finish)', () => {
      cy.addToCart(testData.products.first)
      cy.goToCart()
      cy.get('[data-test="checkout"]').click()
      cy.fillCheckoutInfo(
        testData.checkout.firstName,
        testData.checkout.lastName,
        testData.checkout.postalCode
      )
      cy.get('#continue').click()
      cy.get('#finish').click()
      cy.url().should('include', '/checkout-complete.html')
    })

    it('should display order confirmation message', () => {
      cy.addToCart(testData.products.first)
      cy.goToCart()
      cy.get('[data-test="checkout"]').click()
      cy.fillCheckoutInfo(
        testData.checkout.firstName,
        testData.checkout.lastName,
        testData.checkout.postalCode
      )
      cy.get('#continue').click()
      cy.get('#finish').click()
      cy.get('.complete-header').should('contain', 'Thank you')
    })

    it('should display Back Home button after completion', () => {
      cy.addToCart(testData.products.first)
      cy.goToCart()
      cy.get('[data-test="checkout"]').click()
      cy.fillCheckoutInfo(
        testData.checkout.firstName,
        testData.checkout.lastName,
        testData.checkout.postalCode
      )
      cy.get('#continue').click()
      cy.get('#finish').click()
      cy.get('[data-test="back-to-products"]').should('be.visible')
    })

    it('should return to inventory after clicking Back Home', () => {
      cy.addToCart(testData.products.first)
      cy.goToCart()
      cy.get('[data-test="checkout"]').click()
      cy.fillCheckoutInfo(
        testData.checkout.firstName,
        testData.checkout.lastName,
        testData.checkout.postalCode
      )
      cy.get('#continue').click()
      cy.get('#finish').click()
      cy.get('[data-test="back-to-products"]').click()
      cy.url().should('include', '/inventory.html')
    })
  })
})
