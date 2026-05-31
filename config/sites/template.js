/**
 * TEMPLATE — copy this file as config/sites/<your-site-id>.js
 * Replace all placeholder values. Remove this comment block.
 *
 * id          : unique kebab-case identifier, used in CLI commands and test paths
 * name        : human-readable label shown in reports
 * environments: define at minimum "test"; add "stage" and "live" as needed
 * loginPath   : set to the login route (e.g. "/login") to enable shared auth tests;
 *               null disables all auth-suite tests for this site
 * selectors   : CSS selectors shared tests use to interact with your site's markup
 */
module.exports = {
  id: 'my-site',
  name: 'My Site',

  environments: {
    test: {
      baseURL: 'https://test.my-site.com',
      auth: {
        email: 'tester@my-site.com',
        password: 'secret',
      },
      expectedTitle: 'My Site',
    },
    stage: {
      baseURL: 'https://stage.my-site.com',
      auth: {
        email: process.env.MY_SITE_STAGE_EMAIL,
        password: process.env.MY_SITE_STAGE_PASSWORD,
      },
      expectedTitle: 'My Site',
    },
    live: {
      baseURL: 'https://my-site.com',
      auth: {
        email: process.env.MY_SITE_LIVE_EMAIL,
        password: process.env.MY_SITE_LIVE_PASSWORD,
      },
      expectedTitle: 'My Site',
    },
  },

  loginPath: '/login',

  selectors: {
    navMenu: 'nav',
    pageHeading: 'h1',
    loginForm: 'form',
    emailInput: 'input[type="email"]',
    passwordInput: 'input[type="password"]',
    submitButton: 'button[type="submit"]',
  },
};
