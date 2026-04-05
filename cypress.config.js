const { defineConfig } = require('cypress')

module.exports = defineConfig({
  // Screenshots are captured automatically when a test fails
  screenshotOnRunFailure: true,
  video: true,
  defaultCommandTimeout: 6000,
  pageLoadTimeout: 30000,
  viewportWidth: 1280,
  viewportHeight: 720,
  retries: {
    runMode: 2,
    openMode: 0,
  },
  e2e: {
    baseUrl: 'https://www.saucedemo.com',
    setupNodeEvents(on, config) {
      // implement node event listeners here
    },
  },
})
