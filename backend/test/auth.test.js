import { test, describe, mock } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { requireAuth, signToken } from '../middleware/auth.js';
import User from '../models/User.js';

process.env.JWT_SECRET = 'test-secret';

function fakeRes() {
  return {
    statusCode: null,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

describe('requireAuth middleware', () => {
  test('rejects a request with no Authorization header', async () => {
    const req = { headers: {} };
    const res = fakeRes();
    await requireAuth(req, res, () => {});
    assert.equal(res.statusCode, 401);
  });

  test('rejects a header that is not the Bearer scheme', async () => {
    const req = { headers: { authorization: 'Basic abc123' } };
    const res = fakeRes();
    await requireAuth(req, res, () => {});
    assert.equal(res.statusCode, 401);
  });

  test('rejects a malformed/invalid token', async () => {
    const req = { headers: { authorization: 'Bearer not-a-real-token' } };
    const res = fakeRes();
    await requireAuth(req, res, () => {});
    assert.equal(res.statusCode, 401);
  });

  test('rejects a valid token whose user no longer exists', async () => {
    const fakeId = new mongoose.Types.ObjectId();
    mock.method(User, 'findById', async () => null);

    const token = signToken({ _id: fakeId });
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = fakeRes();
    await requireAuth(req, res, () => {});
    assert.equal(res.statusCode, 401);
  });

  test('attaches req.user and calls next() for a valid token', async () => {
    const fakeUser = { _id: new mongoose.Types.ObjectId() };
    mock.method(User, 'findById', async () => fakeUser);

    const token = signToken(fakeUser);
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = fakeRes();
    let nextCalled = false;
    await requireAuth(req, res, () => {
      nextCalled = true;
    });

    assert.ok(nextCalled);
    assert.equal(req.user, fakeUser);
    assert.equal(res.statusCode, null);
  });
});
