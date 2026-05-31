const { defineConfig, devices } = require('@playwright/test');
const { getAll, get } = require('./config/sites');
const { DEFAULT_ENV } = require('./config/environments');

const SITE = process.env.SITE;
const ENV = process.env.ENV || DEFAULT_ENV;

function generateProjects() {
  const allSites = getAll();

  if (allSites.length === 0) {
    throw new Error('No sites configured. Add a site file in config/sites/.');
  }

  const activeSites = SITE ? [get(SITE)] : allSites;
  const projects = [];

  for (const site of activeSites) {
    const envList = ENV === 'all' ? Object.keys(site.environments) : [ENV];

    for (const env of envList) {
      const envConfig = site.environments[env];
      if (!envConfig) {
        console.warn(`[skip] ${site.id} has no "${env}" environment.`);
        continue;
      }

      projects.push({
        name: `${site.id}:${env}`,
        use: {
          ...devices['Desktop Chrome'],
          baseURL: envConfig.baseURL,
        },
        testMatch: [
          '**/tests/shared/**/*.spec.js',
          `**/tests/sites/${site.id}/**/*.spec.js`,
        ],
      });
    }
  }

  if (projects.length === 0) {
    throw new Error('No projects generated. Check SITE/ENV values and site configs.');
  }

  return projects;
}

module.exports = defineConfig({
  testDir: '.',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [['html', { open: 'never' }], ['list']],
  use: {
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'on-first-retry',
  },
  projects: generateProjects(),
});
