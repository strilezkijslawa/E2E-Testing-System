/**
 * Site config for lestro.com
 * Copy this file to add a new site. See config/sites/template.js for full reference.
 */
module.exports = {
  id: 'lestro',
  name: 'Lestro Site',

  environments: {
    test: {
      baseURL: 'https://lestro.com',
      auth: {
        email: 'test@lestro.com',
        password: 'testpassword',
      },
      expectedTitle: 'Lestro',
    },
    stage: {
      baseURL: 'https://lestro.com',
      auth: {
        email: process.env.LESTRO_STAGE_EMAIL || 'stage@lestro.com',
        password: process.env.LESTRO_STAGE_PASSWORD || 'stagepassword',
      },
      expectedTitle: 'Lestro',
    },
    live: {
      baseURL: 'https://lestro.com',
      auth: {
        email: process.env.LESTRO_LIVE_EMAIL,
        password: process.env.LESTRO_LIVE_PASSWORD,
      },
      expectedTitle: 'Lestro',
    },
  },

  // Set to the login path to enable auth shared tests, or null to skip them
  loginPath: null,

  // CSS selectors used by shared test suites — override for your site's markup
  selectors: {
    navMenu: 'div.right',
    pageHeading: 'h1',
    loginForm: 'form',
    emailInput: 'input[type="email"]',
    passwordInput: 'input[type="password"]',
    submitButton: 'button[type="submit"]',
  },
};
