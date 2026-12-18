// Exercise the real production client with local-only HTTP fixtures.
const { chromium, expect } = require('@playwright/test');
const { fixtures, id } = require('./fixtures.cjs');
const fs = require('node:fs');
const path = require('node:path');
const output = process.env.VERIFY_OUTPUT || 'verification';
const base = process.env.VERIFY_URL || 'http://127.0.0.1:3001';
const widths = [320, 360, 375, 390, 430, 768, 820, 1024, 1280, 1366, 1440, 1536, 1920, 2560];
const pages = {
  '': '#fuel-email',
  signup: '#signup-username',
  dashboard: '.readiness-gauge strong',
  customers: 'tbody tr',
  nutrition: 'article',
  dietcategory: 'article',
  diet: 'article',
  profile: '.profile-grid',
  missing: '.route-message h1',
};
const errors = [],
  warnings = [],
  violations = [],
  overflow = [];
async function check(page, screen) {
  const bad = await page.evaluate(() => {
    const clipped = document.documentElement.scrollWidth > innerWidth;
    const outside = [
      ...document.querySelectorAll('h1,h2,header,button,.btn,article,input,select,.page-heading,td,dd'),
    ].filter((node) => {
      const box = node.getBoundingClientRect();
      return box.width > 0 && (box.x < -1 || box.right > innerWidth + 1);
    });
    return clipped || outside.length
      ? {
          scrollWidth: document.documentElement.scrollWidth,
          outside: outside.map((n) => n.tagName + '.' + n.className).slice(0, 4),
        }
      : null;
  });
  if (bad) overflow.push({ screen, bad });
}
async function axe(page, screen) {
  if (!(await page.evaluate(() => !!window.axe)))
    await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
  const results = await page.evaluate(async () => {
    const { violations } = await window.axe.run({
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
    });
    return violations.map((v) => ({
      rule: v.id,
      examples: v.nodes.slice(0, 2).map((n) => [n.target, n.failureSummary]),
    }));
  });
  if (results.length) violations.push({ screen, results });
}
async function run() {
  fs.mkdirSync(output, { recursive: true });
  const browser = await chromium.launch({ channel: process.env.CHANNEL || 'chrome' });
  const data = fixtures();
  const shot = (page, name) =>
    page.screenshot({ path: path.join(output, name + '.png'), fullPage: true, animations: 'disabled' });
  try {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
      reducedMotion: 'reduce',
    });
    page.setDefaultTimeout(10000);
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (m) => {
      if (m.type() === 'error' && !/Failed to load resource:.*(503|401)/.test(m.text()))
        errors.push(m.text());
      if (m.type() === 'warning') warnings.push(m.text());
    });
    page.on('response', (r) => {
      if (r.status() >= 400 && !r.url().includes('/api/')) errors.push(r.url());
    });
    let fail = false;
    let mealReads = 0;
    await page.route('**/api/**', async (route) => {
      const request = route.request(),
        part = new URL(request.url()).pathname.split('/')[2];
      if (part === 'auth')
        return route.fulfill({
          json: {
            token: 'fixture-token',
            user: { username: 'Jamie Coach', email: 'coach@example.test' },
          },
        });
      if (part === 'diets') mealReads++;
      if (fail) return route.fulfill({ status: 503, json: { message: 'Private database error' } });
      if (request.method() !== 'GET' || request.headers().authorization !== 'Bearer fixture-token')
        throw Error('Unexpected request');
      return route.fulfill({ json: data[part] });
    });
    await page.goto(base + '/nutrition');
    await expect(page.locator('#fuel-email')).toBeVisible();
    await page.keyboard.press('Tab');
    await expect(page.getByText('Skip to sign in')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('#fuel-signin')).toBeFocused();
    await page.locator('#fuel-email').fill('coach@example.test');
    await page.locator('#fuel-password').fill('test-password');
    await page.keyboard.press('Enter');
    await expect(page.locator('article')).toBeVisible();
    await expect(page).toHaveURL(base + '/nutrition');
    await page.reload();
    await expect(page.locator('article')).toBeVisible();
    for (const [key, selector] of Object.entries(pages)) {
      const name = key || 'login';
      await page.goto(base + '/' + key);
      await page.locator(selector).first().waitFor();
      if (key === 'dashboard') await expect(page.locator(selector)).toHaveText('100%');
      await page.evaluate(() => document.fonts.ready);
      for (const width of widths) {
        await page.setViewportSize({ width, height: width < 440 ? 812 : width === 820 ? 1024 : 900 });
        await page.evaluate(
          () =>
            new Promise((resolve) =>
              requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
            ),
        );
        await check(page, name + width);
        if ([390, 1440].includes(width)) await axe(page, name + width);
        if ([320, 820].includes(width) || (width === 2560 && (!key || key === 'dashboard')))
          await shot(page, name + '-' + width);
      }
      console.log(name, 'tested');
    }
    await page.goto(base + '/profile');
    await page.evaluate(() =>
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: {
          writeText: async (value) => {
            window.copiedEmail = value;
          },
        },
      }),
    );
    await page.getByRole('button', { name: 'Copy email address' }).click();
    await expect(page.getByRole('status')).toContainText('Email address copied');
    expect(await page.evaluate(() => window.copiedEmail)).toBe('coach@example.test');
    await page.goto(base + '/customers');
    const customer = page.getByRole('button', { name: 'Alex Morgan', exact: true });
    await customer.click();
    await expect(page.getByText('Medical conditions and notes')).toBeVisible();
    await page.getByRole('button', { name: 'Hide details for Alex Morgan' }).click();
    await expect(customer).toHaveAttribute('aria-expanded', 'false');
    await page.getByRole('button', { name: 'Collapse sidebar' }).click();
    await expect(page.getByRole('button', { name: 'Expand sidebar' })).toBeVisible();
    await page.getByRole('button', { name: 'Expand sidebar' }).click();
    const add = page.getByRole('button', { name: 'Add customer' });
    await add.click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await axe(page, 'dialog');
    const gender = page.locator('#record-gender');
    if (await gender.evaluate((el) => getComputedStyle(el).appearance === 'base-select')) {
      await page.getByLabel('Full name').fill('Unsaved entry');
      await gender.click();
      await expect(page.locator('#record-gender:open')).toHaveCount(1);
      await page.keyboard.press('Escape');
      await expect(page.locator('#record-gender:open')).toHaveCount(0);
      await expect(page.getByLabel('Full name')).toHaveValue('Unsaved entry');
    }
    await page.keyboard.press('Escape');
    await expect(add).toBeFocused();
    await page.setViewportSize({ width: 740, height: 350 });
    await add.click();
    await expect(page.getByRole('button', { name: 'Save changes' })).toBeInViewport();
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: 'Open navigation' }).click();
    await page.getByRole('link', { name: 'Diet categories' }).click();
    await expect(page.locator('.collection-stats').first()).toContainText('370 kcal');
    await page.locator('.category-link').first().click();
    await expect(page.locator('.resource-card')).toHaveCount(1);
    const reads = mealReads;
    await page.getByRole('button', { name: 'All meals' }).click();
    await expect(page.locator('.resource-card')).toHaveCount(2);
    await page.goBack();
    await expect(page.locator('.resource-card')).toHaveCount(1);
    await page.goForward();
    await expect(page.locator('.resource-card')).toHaveCount(2);
    await page.setViewportSize({ width: 1440, height: 900 });
    const sort = page.getByLabel('Sort records');
    await sort.selectOption('protein');
    await expect(page.locator('.resource-card h2').first()).toHaveText('Lentil bowl');
    await page.getByRole('button', { name: 'List view' }).click();
    await expect(page.locator('.list-view article')).toHaveCount(2);
    const cover = page.getByRole('button', { name: /View Lentil bowl/ });
    await expect(cover.locator('img')).toHaveAttribute('src', /prep-board.*\.webp/);
    await cover.click();
    const preview = page.getByRole('dialog', { name: 'Lentil bowl' });
    await expect(preview).toBeVisible();
    await preview.getByRole('button', { name: '1.5', exact: true }).click();
    await expect(preview.locator('.food-energy strong')).toHaveText('660 kcal');
    await expect(preview.locator('.macros dd').first()).toHaveText('42 g');
    await axe(page, 'meal preview');
    await page.keyboard.press('Escape');
    await expect(cover).toBeFocused();
    await expect(page.locator('.resource-card .food-energy strong').first()).toHaveText('440 kcal');
    await sort.selectOption('calories');
    await expect(page.locator('.resource-card h2').first()).toHaveText('Morning oats');
    await page.getByRole('button', { name: 'Grid view' }).click();
    await expect(page.locator('.list-view')).toHaveCount(0);
    await page.setViewportSize({ width: 740, height: 350 });
    await page.getByLabel('Filter by meal types').selectOption('Lunch');
    await expect(page.locator('.resource-card')).toHaveCount(1);
    await cover.click();
    await expect(preview.locator('.food-energy strong')).toHaveText('440 kcal');
    await preview.getByRole('button', { name: 'Close meal preview' }).click();
    expect(mealReads).toBe(reads);
    fail = true;
    await page.goto(base + '/customers');
    await expect(page.getByRole('alert')).toContainText('try again');
    await expect(page.getByText('Private database error')).toHaveCount(0);
    fail = false;
    data.customers = Array.from({ length: 14 }, (_, i) => ({
      ...data.customers[0],
      _id: id(i + 1),
      name: i === 0 ? 'N'.repeat(140) : 'Coach ' + i,
    }));
    await page.setViewportSize({ width: 320, height: 640 });
    await page.getByRole('button', { name: 'Retry' }).click();
    await expect(page.locator('tbody tr')).toHaveCount(12);
    await check(page, 'long customer');
    await page.getByRole('button', { name: 'Next' }).click();
    await expect(page.locator('tbody tr')).toHaveCount(2);
    await page.getByRole('button', { name: 'Previous' }).click();
    await expect(page.locator('tbody tr')).toHaveCount(12);
    data.dietcategory[0].name = 'C'.repeat(128);
    data.diets[0].notes = 'Note'.repeat(100);
    data.diets[0].foodItem = 'B'.repeat(170);
    for (const name of ['diet', 'dietcategory', 'dashboard']) {
      await page.goto(base + '/' + name);
      await page.locator(pages[name]).first().waitFor();
      if (name === 'dashboard') {
        await page.locator('#dashboard-customer').selectOption(id(1));
      }
      await check(page, 'long ' + name);
    }
  } finally {
    const report = { widths, pages: Object.keys(pages), errors, warnings, overflow, violations };
    fs.writeFileSync(path.join(output, 'layout.json'), JSON.stringify(report, null, 2));
    console.log(JSON.stringify(report).slice(0, 1600));
    await browser.close();
  }
  expect({ errors, warnings, overflow, violations }).toEqual({
    errors: [],
    warnings: [],
    overflow: [],
    violations: [],
  });
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
