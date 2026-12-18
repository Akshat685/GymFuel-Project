import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { randomBytes } from 'node:crypto';
import jwt from 'jsonwebtoken';
import express from 'express';
import sharp from 'sharp';
import DietPlan from '../models/dietModel.js';
import Nutrition from '../models/nutritionModel.js';
import DietCategory from '../models/dietCategoryModel.js';
import dietRoutes from '../routes/dietRoutes.js';
import nutritionRoutes from '../routes/nutritionRoutes.js';

const item = {
  foodItem: 'Chickpea salad',
  protein: 10,
  carbs: 30,
  fats: 5,
  fiber: 6,
  calories: 205,
  servingSize: '1 bowl',
};

for (const [path, router, Model, fields] of [
  ['diets', dietRoutes, DietPlan, { category: '000000000000000000000003', mealType: 'Lunch' }],
  ['nutrition', nutritionRoutes, Nutrition, { category: 'Other', foodType: 'Veg' }],
]) {
  test(path + ' uploads, keeps, replaces and removes protected photos', async (t) => {
    process.env.JWT_SECRET = randomBytes(32).toString('hex');
    const token = jwt.sign({ id: 'test' }, process.env.JWT_SECRET, { expiresIn: 60 });
    const app = express();
    app.locals.connectDB = async () => {};
    app.use('/api/' + path, router);
    const server = app.listen(0, '127.0.0.1');
    await once(server, 'listening');
    t.after(() => server.close());
    const base = 'http://127.0.0.1:' + server.address().port + '/api/' + path;
    const headers = { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' };
    const write = (url, data) =>
      fetch(url, {
        method: url === base ? 'POST' : 'PUT',
        headers,
        body: JSON.stringify(data),
      });

    // Stub only the database boundary, keeping the router, auth, codecs and Mongoose casting.
    let row;
    t.mock.method(DietCategory, 'exists', async () => true);
    t.mock.method(Model.collection, 'insertOne', async (doc) => {
      row = doc;
      return { acknowledged: true, insertedId: doc._id };
    });
    t.mock.method(Model.collection, 'findOne', async (_, options) => {
      const result = { ...row };
      if (!options.projection?.imageData) delete result.imageData;
      return result;
    });
    t.mock.method(Model.collection, 'updateOne', async (_, update) => {
      Object.assign(row, update.$set);
      return { acknowledged: true, matchedCount: 1, modifiedCount: 1 };
    });
    t.mock.method(Model.collection, 'findOneAndUpdate', async (_, update) => {
      Object.assign(row, update.$set);
      return { ...row };
    });

    const png = await sharp({ create: { width: 1500, height: 750, channels: 3, background: 'orange' } })
      .png()
      .withMetadata()
      .toBuffer();
    const image = 'data:image/png;base64,' + png.toString('base64');
    const create = await write(base, { ...item, ...fields, image });
    assert.equal(create.status, 201);
    const result = await create.json();
    const record = result.dietPlan || result;
    assert.ok(record.imageVersion);
    assert.equal(record.imageData, undefined);
    const url = base + '/' + record._id;
    const photo = url + '/image';
    assert.equal((await fetch(photo)).status, 401);
    const read = await fetch(photo, { headers });
    assert.equal(read.status, 200);
    assert.equal(read.headers.get('content-type'), 'image/webp');
    const meta = await sharp(Buffer.from(await read.arrayBuffer())).metadata();
    assert.equal(meta.width, 1200);
    assert.equal(meta.height, 600);
    assert.equal(meta.exif, undefined);
    assert.equal((await write(url, { servingSize: '2 bowls' })).status, 200);
    assert.equal(row.imageVersion, record.imageVersion);
    for (const bad of [
      'data:image/jpeg;base64,AAAA',
      image.replace('png', 'jpeg'),
      'https://example.test/x.png',
      {},
    ]) {
      assert.equal((await write(url, { image: bad })).status, 400);
    }
    assert.equal((await write(url, { image: 'x'.repeat(2250000) })).status, 413);
    assert.equal(row.imageVersion, record.imageVersion);
    const replacement = await sharp(png).negate().jpeg().toBuffer();
    const replace = await write(url, {
      image: 'data:image/jpeg;base64,' + replacement.toString('base64'),
    });
    assert.equal(replace.status, 200);
    assert.notEqual(row.imageVersion, record.imageVersion);
    assert.equal((await write(url, { image: null })).status, 200);
    assert.equal(row.imageData, null);
    assert.equal(row.imageVersion, null);
    assert.equal((await fetch(photo, { headers })).status, 404);
  });
}
