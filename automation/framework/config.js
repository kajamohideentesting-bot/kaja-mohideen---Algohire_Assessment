const path = require('node:path');
const { defineConfig } = require('@playwright/test');

function createConfig(sample) {
  const root = path.resolve(__dirname, '..');
  const output = path.join(root, 'artifacts', sample ? 'setup' : (process.env.QA_RUN_ID || 'assessment'));
  return defineConfig({
    testDir: path.join(root, sample ? 'sample' : 'tests'),
    globalSetup: sample ? undefined : require.resolve('./window'),
    workers: 1,
    retries: 0,
    forbidOnly: true,
    outputDir: path.join(output, 'results'),
    reporter: [
      ['list'],
      ['html', { outputFolder: path.join(output, 'html'), open: 'never' }],
      ['json', { outputFile: path.join(output, 'results.json') }]
    ],
    projects: [...['chromium', 'firefox'].map(browserName => ({
      name: browserName, use: { browserName }
    })), { name: 'edge', use: { channel: 'msedge', headless: false } }],
    use: {
      baseURL: sample ? undefined : process.env.WEB_BASE_URL || 'https://automationintesting.online/',
      timezoneId: 'Asia/Kolkata',
      screenshot: 'only-on-failure',
      trace: sample ? 'on' : 'retain-on-failure'
    }
  });
}

module.exports = { createConfig };
