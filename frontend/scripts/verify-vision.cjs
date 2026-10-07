const { chromium, expect } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');
process.chdir(path.join(__dirname, '..'));
const output = process.env.VERIFY_OUTPUT || 'verification/vision-ui-2026-10-07';
const url = process.env.VERIFY_URL || 'http://127.0.0.1:3001';
(async () => {
  fs.mkdirSync(output, { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome' });
  const report = { scenarios: {}, errors: [], warnings: [] };
  try {
    for (const scenario of ['desktop', 'mobile', 'reduced-motion', 'save-data']) {
      const mobile = scenario === 'mobile';
      const context = await browser.newContext({ viewport: mobile ? { width:390, height:844 } : { width:1440, height:900 }, isMobile:mobile, hasTouch:mobile, reducedMotion: scenario === 'reduced-motion' ? 'reduce' : 'no-preference' });
      const page = await context.newPage();
      page.on('pageerror', error => report.errors.push(error.message));
      page.on('console', message => { if (message.type() === 'error') report.errors.push(message.text()); if (message.type() === 'warning') report.warnings.push(message.text()); });
      if (scenario === 'save-data') await page.addInitScript(() => Object.defineProperty(navigator, 'connection', { value: { saveData:true, addEventListener(){}, removeEventListener(){} } }));
      await page.route('**/api/**', route => {
        const pathname = new URL(route.request().url()).pathname;
        if (pathname.endsWith('/login')) return route.fulfill({ json: { token:'fixture-token', user:{ username:'Aman', email:'coach@example.test' } } });
        return route.fulfill({ json: pathname === '/api/customers' ? [{ _id:'1', name:'Alex', age:28, height:175, weight:70 }] : [] });
      });
      await page.goto(url);
      await page.getByLabel('Email address').fill('coach@example.test');
      await page.getByLabel('Password', {exact:true}).fill('test-password');
      await page.getByRole('button', {name:'Sign in',exact:true}).click();
      await expect(page.locator('.readiness-gauge strong')).toHaveText('25%');
      await expect(page.getByText('Build your first collection')).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      const box = await page.locator('.vision-welcome').boundingBox();
      for (let i = 0; i < 9; i++) await page.mouse.move(box.x + 30 + (i % 4) * 85, box.y + 70 + (i % 3) * 60, { steps: 3 });
      if (scenario === 'desktop') {
        await expect(page.locator('.cursor-trail-item').first()).toBeVisible();
        const count = await page.locator('.cursor-trail-item').count();
        expect(count).toBeLessThanOrEqual(12); // Six live items plus bounded exit transitions.
        expect(await page.locator('.cursor-trail-item img').first().evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true);
        await page.screenshot({ path:path.join(output,'cursor-trail.png') });
        await page.waitForTimeout(1600);
        await expect(page.locator('.cursor-trail-item')).toHaveCount(0);
        report.scenarios[scenario] = { cursorTrail:true, idleCleanup:true, actualReadiness:25, emptyLibrary:true };
      } else {
        await expect(page.locator('.cursor-trail-item')).toHaveCount(0);
        report.scenarios[scenario] = { cursorTrailDisabled:true, actualReadiness:25, emptyLibrary:true };
      }
      await page.screenshot({path:path.join(output,'vision-empty-' + scenario + '.png'), fullPage:true, animations:'disabled'});
      await context.close();
    }
  } finally { await browser.close(); }
  fs.writeFileSync(path.join(output,'vision-results.json'),JSON.stringify(report,null,2));
  console.log(JSON.stringify(report,null,2));
  expect(report.errors).toEqual([]); expect(report.warnings).toEqual([]);
})().catch(error=>{console.error(error);process.exitCode=1});
