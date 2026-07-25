export const config = {
    baseURL: process.env.BASE_URL || 'https://www.saucedemo.com',
    
    // Demo users from SauceDemo
    users: {
      standard: {
        username: 'standard_user',
        password: 'secret_sauce',
      },
      locked: {
        username: 'locked_out_user',
        password: 'secret_sauce',
      },
      performance: {
        username: 'performance_glitch_user',
        password: 'secret_sauce',
      },
    },
  
    // Checkout test data
    checkout: {
      firstName: 'John',
      lastName: 'Doe',
      zipCode: '12345',
    },
  
    // Timeouts
    timeouts: {
      short: 5000,
      medium: 10000,
      long: 30000,
    },
  
    // Selectors
    selectors: {
      // Login page
      usernameInput: '[data-test="username"]',
      passwordInput: '[data-test="password"]',
      loginButton: '[data-test="login-button"]',
      errorMessage: '[data-test="error"]',
  
      // Inventory page
      inventoryContainer: '.inventory_list',
      inventoryItem: '.inventory_item',
      itemName: '.inventory_item_name',
      itemPrice: '.inventory_item_price',
      addToCartButton: '[data-test^="add-to-cart"]',
      removeButton: '[data-test^="remove"]',
  
      // Cart
      cartBadge: '.shopping_cart_badge',
      cartLink: '.shopping_cart_link',
      cartItem: '.cart_item',
  
      // Checkout
      checkoutButton: '[data-test="checkout"]',
      firstNameInput: '[data-test="firstName"]',
      lastNameInput: '[data-test="lastName"]',
      zipCodeInput: '[data-test="postalCode"]',
      continueButton: '[data-test="continue"]',
      finishButton: '[data-test="finish"]',
      confirmationMessage: '.complete-header',
  
      // Common
      logoutLink: '#logout_sidebar_link',
      hamburgerMenu: '#react-burger-menu-btn',
    },
  };