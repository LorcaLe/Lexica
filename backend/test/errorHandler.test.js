import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { errorHandler } from '../middleware/errorHandler.js';

// Minimal fake Express res object: just enough to record what the
// middleware called on it, without needing a real HTTP server.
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

describe('errorHandler middleware', () => {
  test('maps a MongoDB duplicate-key error (11000) to 409', () => {
    const res = fakeRes();
    errorHandler({ code: 11000 }, {}, res, () => {});
    assert.equal(res.statusCode, 409);
    assert.match(res.body.message, /already exists/i);
  });

  test('maps a Mongoose ValidationError to 400 and joins field messages', () => {
    const res = fakeRes();
    const err = {
      name: 'ValidationError',
      errors: {
        english: { message: 'English is required.' },
        german: { message: 'German is required.' },
      },
    };
    errorHandler(err, {}, res, () => {});
    assert.equal(res.statusCode, 400);
    assert.match(res.body.message, /English is required\./);
    assert.match(res.body.message, /German is required\./);
  });

  test('falls back to a generic 500 for unexpected errors', () => {
    const res = fakeRes();
    errorHandler(new Error('boom'), {}, res, () => {});
    assert.equal(res.statusCode, 500);
    assert.match(res.body.message, /went wrong/i);
  });
});
