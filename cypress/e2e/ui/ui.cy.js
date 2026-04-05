import testData from '../../fixtures/testData.json'

describe('Sauce Demo — UI & Interactions', () => {
  beforeEach(() => {
    cy.session('ui-standard', () => {
      cy.loginAs('standard')
    })
    cy.ensureStandardUserOnInventory()
    cy.get('#react-burger-menu-btn').click()
    cy.get('#reset_sidebar_link').click()
    cy.get('#react-burger-cross-btn').click({ force: true })
  })

  describe('Inventory Page', () => {
    it('should display 6 products', () => {
      cy.get('.inventory_item').should('have.length', 6)
    })

    it('should display product name, description, price, and image for each', () => {
      cy.get('.inventory_item').each(($item) => {
        cy.wrap($item).find('.inventory_item_name').should('be.visible')
        cy.wrap($item).find('.inventory_item_desc').should('be.visible')
        cy.wrap($item).find('.inventory_item_price').should('be.visible')
        cy.wrap($item).find('img.inventory_item_img').should('be.visible')
      })
    })

    it('should display prices in correct format ($X.XX)', () => {
      cy.get('.inventory_item_price').each(($el) => {
        cy.wrap($el).invoke('text').should('match', /^\$\d+\.\d{2}$/)
      })
    })

    it('should sort products A to Z (default)', () => {
      cy.sortProducts(testData.sorting.az)
      cy.get('.inventory_item_name')
        .then(($names) => {
          const texts = [...$names].map((el) => el.innerText.trim())
          const sorted = [...texts].sort((a, b) => a.localeCompare(b))
          expect(texts).to.deep.equal(sorted)
        })
    })

    it('should sort products Z to A', () => {
      cy.sortProducts(testData.sorting.za)
      cy.get('.inventory_item_name')
        .then(($names) => {
          const texts = [...$names].map((el) => el.innerText.trim())
          const sorted = [...texts].sort((a, b) => b.localeCompare(a))
          expect(texts).to.deep.equal(sorted)
        })
    })

    it('should sort products by price low to high', () => {
      cy.sortProducts(testData.sorting.lowhigh)
      cy.get('.inventory_item_price')
        .then(($prices) => {
          const values = [...$prices].map((el) =>
            parseFloat(el.innerText.replace('$', ''), 10)
          )
          const sorted = [...values].sort((a, b) => a - b)
          expect(values).to.deep.equal(sorted)
        })
    })

    it('should sort products by price high to low', () => {
      cy.sortProducts(testData.sorting.highlow)
      cy.get('.inventory_item_price')
        .then(($prices) => {
          const values = [...$prices].map((el) =>
            parseFloat(el.innerText.replace('$', ''), 10)
          )
          const sorted = [...values].sort((a, b) => b - a)
          expect(values).to.deep.equal(sorted)
        })
    })

    it('should display the correct product count after sorting (still 6)', () => {
      cy.sortProducts(testData.sorting.za)
      cy.get('.inventory_item').should('have.length', 6)
    })
  })

  describe('Product Detail Page', () => {
    it('should navigate to product detail page on clicking product name', () => {
      cy.contains('.inventory_item_name', testData.products.first).click()
      cy.url().should('include', 'inventory-item.html')
    })

    it('should display product name, description, price, image on detail page', () => {
      cy.contains('.inventory_item_name', testData.products.second).click()
      cy.get('.inventory_details_name').should('be.visible').and('contain', testData.products.second)
      cy.get('.inventory_details_desc').should('be.visible')
      cy.get('.inventory_details_price').should('be.visible')
      cy.get('img.inventory_details_img').should('be.visible')
    })

    it('should have an Add to Cart button on detail page', () => {
      cy.contains('.inventory_item_name', testData.products.third).click()
      cy.get('#add-to-cart').should('be.visible')
    })

    it('should go back to inventory with Back to Products button', () => {
      cy.contains('.inventory_item_name', testData.products.first).click()
      cy.get('#back-to-products').click()
      cy.url().should('include', '/inventory.html')
    })
  })

  describe('Cart Icon', () => {
    it('should show badge count when item is added to cart', () => {
      cy.addToCart(testData.products.first)
      cy.getCartCount().should('eq', '1')
    })

    it('should increase badge count when multiple items added', () => {
      cy.addToCart(testData.products.first)
      cy.addToCart(testData.products.second)
      cy.getCartCount().should('eq', '2')
    })

    it('should remove badge when all items removed', () => {
      cy.addToCart(testData.products.first)
      cy.get('.shopping_cart_badge').should('exist')
      cy.removeFromCart(testData.products.first)
      cy.get('.shopping_cart_badge').should('not.exist')
    })
  })

  describe('Responsive', () => {
    it('should work on mobile viewport (iphone-x)', () => {
      cy.viewport('iphone-x')
      cy.get('.inventory_item').should('have.length', 6)
      cy.get('#react-burger-menu-btn').should('be.visible')
    })

    it('should work on tablet viewport (ipad-2)', () => {
      cy.viewport('ipad-2')
      cy.get('.inventory_item').should('have.length', 6)
      cy.get('.shopping_cart_link').should('be.visible')
    })
  })
})
