import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import { loginUser } from '../controllers/authController.js';
import User from '../models/userModel.js';

test('login waits for MongoDB, shares cold starts and retries after a failed connection', async t => {
  process.env.JWT_SECRET = 'test-only';
  delete process.env.MONGODB_URI;
  const log = t.mock.method(console, 'error', () => {});
  const lookup = t.mock.method(User, 'findOne', () => ({ collation: async () => null }));
  const attempt = Promise.withResolvers();
  const connect = t.mock.method(mongoose, 'connect', async () => mongoose);
  connect.mock.mockImplementationOnce(() => attempt.promise);
  const req = {
    app: { locals: { connectDB } },
    body: { email: 'test@example.invalid', password: 'test-password' },
  };
  async function login() {
    const res = {
      status(code) { this.statusCode = code; return this; },
      json(body) { this.body = body; },
    };
    await loginUser(req, res);
    return res;
  }

  assert.equal((await login()).statusCode, 503);
  assert.equal(connect.mock.callCount(), 0);
  process.env.MONGODB_URI = 'mongodb://example.invalid/test';
  const requests = [login(), login()];
  assert.equal(connect.mock.callCount(), 1);
  assert.equal(lookup.mock.callCount(), 0);
  attempt.reject(new Error('bad auth: private-value'));
  for (const result of await Promise.all(requests)) {
    assert.equal(result.statusCode, 503);
    assert.equal(result.body.code, 'DATABASE_UNAVAILABLE');
    assert.doesNotMatch(JSON.stringify(result.body), /private-value/);
  }
  assert.equal(lookup.mock.callCount(), 0);
  const messages = log.mock.calls.map(call => call.arguments.join(' ')).join('\n');
  assert.match(messages, /MONGODB_URI is missing/);
  assert.match(messages, /authentication failed/);
  assert.doesNotMatch(messages, /private-value/);

  // An unknown account should now return 401 and reuse the recovered connection.
  assert.equal((await login()).statusCode, 401);
  assert.equal((await login()).statusCode, 401);
  assert.equal(connect.mock.callCount(), 2);
  assert.equal(lookup.mock.callCount(), 2);
});
