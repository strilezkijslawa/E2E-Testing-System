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

  // List of forms to verify in the shared forms suite.
  // Set to null (or omit) to skip all form checks for this site.
  forms: [
    {
      formId: '#contact-form',           // CSS selector that identifies the <form> element
      route: '/contact',                 // page route where the form is rendered
      submit: 'button[type="submit"]',   // submit button selector (scoped inside the form)
      fields: [                          // selectors checked for visibility inside the form
        'input[name="name"]',
        'input[name="email"]',
        'textarea[name="message"]',
      ],

      // Submit with these values (empty object = submit blank) and assert error indicator appears.
      // Set to null to skip error-checking for this form.
      errorCheck: {
        fill: {},                        // field-selector → value map; {} submits without filling
        indicator: '.form-error',        // selector expected visible after invalid submit
      },

      // Fill with valid data, submit, and assert success indicator or URL change.
      // Set to null to skip success-checking for this form.
      successCheck: {
        fill: {
          'input[name="name"]': 'Test User',
          'input[name="email"]': 'test@example.com',
          'textarea[name="message"]': 'Automated test submission.',
        },
        indicator: '.form-success',      // selector expected visible after success; null if using urlPattern
        urlPattern: null,                // string/regex matched against URL after submit; null if using indicator
      },
    },
  ],

  selectors: {
    navMenu: 'nav',
    pageHeading: 'h1',
    loginForm: 'form',
    emailInput: 'input[type="email"]',
    passwordInput: 'input[type="password"]',
    submitButton: 'button[type="submit"]',
  },
};
