// Exercise the production client and authenticated food routes without a database connection.
import { chromium, expect } from '@playwright/test';
import { createRequire } from 'node:module';
import { randomBytes } from 'node:crypto';
import { once } from 'node:events';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import dietRoutes from '../../backend/routes/dietRoutes.js';
import nutritionRoutes from '../../backend/routes/nutritionRoutes.js';
import Diet from '../../backend/models/dietModel.js';
import Nutrition from '../../backend/models/nutritionModel.js';
import Category from '../../backend/models/dietCategoryModel.js';
import fixtures from './fixtures.cjs';

const requireBackend = createRequire(new URL('../../backend/package.json', import.meta.url));
const express = requireBackend('express');
const jwt = requireBackend('jsonwebtoken');
const app = express();
app.locals.connectDB = async () => {};
const dir = resolve(import.meta.dirname, '..');
const output = process.env.VERIFY_OUTPUT;
if (output) mkdirSync(output, { recursive: true });
const { customers, dietcategory } = fixtures.fixtures();
process.env.JWT_SECRET = randomBytes(32).toString('hex');
app.post('/api/auth/login', (_, res) =>
  res.json({
    user: { username: 'Jamie Coach', email: 'coach@example.test' },
    token: jwt.sign({ id: 'test' }, process.env.JWT_SECRET, { expiresIn: 300 }),
  }),
);
app.get('/api/customers', (_, res) => res.json(customers));
app.get('/api/dietcategory', (_, res) => res.json(dietcategory));
Category.exists = async () => true;

// One temporary record per library. Mongoose still performs serialization, validation and casting.
for (const [model, route, router] of [
  [Diet, 'diets', dietRoutes],
  [Nutrition, 'nutrition', nutritionRoutes],
]) {
  let row;
  const collection = model.collection;
  collection.insertOne = async (doc) => {
    row = doc;
    return { acknowledged: true, insertedId: doc._id };
  };
  collection.find = () => ({ toArray: async () => (row ? [{ ...row, imageData: undefined }] : []) });
  collection.findOne = async (_, opts) => ({
    ...row,
    imageData: opts.projection?.imageData ? row.imageData : undefined,
  });
  collection.updateOne = async (_, update) => {
    Object.assign(row, update.$set);
    return { acknowledged: true, matchedCount: 1, modifiedCount: 1 };
  };
  collection.findOneAndUpdate = async (_, update) => Object.assign(row, update.$set);
  app.use('/api/' + route, router);
}
app.get('/fixture.webp', (_, res) =>
  res.sendFile(resolve(dir, 'src/images/meals/vegetable-poha-with-curd.webp')),
);
app.use(express.static(resolve(dir, 'build')));
app.get('*', (_, res) => res.sendFile(resolve(dir, 'build/index.html')));
const browser = await chromium.launch({ channel: process.env.CHANNEL || 'chrome' });
const server = app.listen(0, '127.0.0.1');
try {
  await once(server, 'listening');
  const base = 'http://127.0.0.1:' + server.address().port;
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.status() + ' ' + r.url());
  });
  const button = (name) => page.getByRole('button', { name, exact: true });
  const dialog = page.getByRole('dialog');
  const shot = async (name) => {
    if (output) await page.screenshot({ path: resolve(output, name + '.png'), animations: 'disabled' });
  };
  await page.goto(base);
  await page.getByLabel('Email address').fill('coach@example.test');
  await page.locator('#fuel-password').fill('test-password');
  await button('Sign in').click();
  await expect(page.locator('.readiness-gauge strong')).toBeVisible();
  const save = async () => {
    await button('Save changes').click();
    await expect(dialog).toHaveCount(0);
  };
  const photo = dialog.locator('input[type=file]');
  const sample = dialog.locator('.photo-sample img');
  const food = (slug) => resolve(dir, 'src/images/meals/' + slug + '.webp');
  for (const meal of [true, false]) {
    const route = meal ? 'diet' : 'nutrition';
    const name = meal ? 'Paneer tikka lunch' : 'Banana yogurt';
    const cardPhoto = page.locator(meal ? '.meal-cover img' : '.ingredient-art.uploaded');
    await page.setViewportSize({ width: 1440, height: 968 });
    await page.goto(base + '/' + route);
    await button(meal ? 'Add meal' : 'Add nutrition item').click();
    await shot(route + '-add');
    await photo.setInputFiles({
      name: 'bad.jpg',
      mimeType: 'image/jpeg',
      buffer: Buffer.from('invalid'),
    });
    await expect(dialog.getByRole('alert')).toBeVisible();
    await photo.setInputFiles({
      name: 'large.png',
      mimeType: 'image/png',
      buffer: Buffer.alloc(10 * 1024 * 1024 + 1),
    });
    await expect(dialog.getByRole('alert')).toContainText('10 MB');
    await dialog.getByLabel('Food name').fill(name);
    await dialog.getByLabel('Serving size').fill('1 bowl');
    if (meal) {
      await dialog.getByLabel('Meal type').selectOption('Lunch');
      await dialog.getByLabel('Diet category').selectOption({ label: 'Weight Gain' });
    } else {
      await dialog.getByLabel('Food category').selectOption('Dairy');
      await dialog.getByLabel('Food type').selectOption('Veg');
    }
    for (const [id, amount] of Object.entries({
      calories: 345,
      protein: 24,
      carbs: 42,
      fats: 9,
      fiber: 3,
    })) {
      await dialog.locator('#record-' + id).fill(String(amount));
    }
    const chooser = page.waitForEvent('filechooser');
    await button('Upload photo').click();
    await (
      await chooser
    ).setFiles(food(meal ? 'paneer-tikka-rice-bowl' : 'banana-almond-overnight-oats'));
    await expect(sample).toHaveAttribute('src', /^data:image/);
    await save();
    await expect(cardPhoto).toHaveAttribute('src', /^blob:/);
    await page.reload();
    await expect(cardPhoto).toHaveAttribute('src', /^blob:/);
    await cardPhoto.evaluate((i) => i.decode());
    await shot(route + '-card');
    const original = await cardPhoto.evaluate(async (i) => (await (await fetch(i.src)).blob()).size);
    if (meal) {
      await cardPhoto.click();
      await expect(dialog.locator('.preview-photo')).toHaveAttribute(
        'src',
        await cardPhoto.getAttribute('src'),
      );
      await button('Close meal preview').click();
    }
    await button('Edit ' + name).click();
    await expect(sample).toHaveAttribute('src', /^blob:/);
    await shot(route + '-edit');
    await dialog.getByLabel('Serving size').fill('1 large bowl');
    await save();
    await expect(cardPhoto).toHaveAttribute('src', /^blob:/);
    await button('Edit ' + name).click();
    await expect(sample).toHaveAttribute('src', /^blob:/);
    await button('Remove photo').click();
    await expect(sample).toHaveCount(0);
    await button('Undo photo change').click();
    await expect(sample).toHaveAttribute('src', /^blob:/);
    const files = await page.evaluateHandle(async (url) => {
      const transfer = new DataTransfer();
      const blob = await (await fetch(url)).blob();
      transfer.items.add(new File([blob], 'photo.webp', { type: blob.type }));
      return transfer;
    }, '/fixture.webp');
    await dialog.locator('.photo-field').dispatchEvent('drop', { dataTransfer: files });
    await files.dispose();
    await expect(sample).toHaveAttribute('src', /^data:image/);
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      await expect(button('Save changes')).toBeInViewport();
      expect(
        await dialog
          .locator('.MuiDialogContent-root')
          .evaluate((el) => el.scrollWidth <= el.clientWidth),
      ).toBe(true);
      await shot(route + '-' + width);
    }
    await save();
    await page.reload();
    await expect(cardPhoto).toHaveAttribute('src', /^blob:/);
    expect(await cardPhoto.evaluate(async (i) => (await (await fetch(i.src)).blob()).size)).not.toBe(
      original,
    );
    await button('Edit ' + name).click();
    await button('Remove photo').click();
    await save();
    await page.reload();
    await expect(page.getByRole('heading', { name, exact: true })).toBeVisible();
    await expect(page.locator('article img[src^="blob:"]')).toHaveCount(0);
    console.log(route + ' photo checks passed');
  }
  expect(errors).toEqual([]);
} finally {
  await browser.close();
  server.close();
}
