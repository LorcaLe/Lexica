import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { validateCreate } from '../middleware/validateVocabulary.js';

// Runs an express-validator middleware chain against a fake req/res pair,
// exactly the way Express would call each function in sequence, but
// without needing a real HTTP server or database connection.
async function runChain(chain, body) {
  const req = { body };
  const res = {
    statusCode: null,
    body: null,
    status(c) {
      this.statusCode = c;
      return this;
    },
    json(p) {
      this.body = p;
      return this;
    },
  };
  for (const middleware of chain) {
    let calledNext = false;
    await middleware(req, res, () => {
      calledNext = true;
    });
    if (!calledNext) break; // validation failed and handleValidation already responded
  }
  return { req, res };
}

describe('validateCreate middleware chain', () => {
  test('escapes HTML in the english field instead of storing it raw', async () => {
    const { req, res } = await runChain(validateCreate, {
      english: '<script>alert(1)</script>',
      german: 'hallo',
      vietnamese: 'xin chào',
    });
    assert.equal(res.statusCode, null); // no validation error → next() reached the controller
    assert.ok(
      !req.body.english.includes('<script>'),
      'raw <script> tag must not survive sanitisation',
    );
  });

  test('coerces the favorite string "true" to a boolean', async () => {
    const { req } = await runChain(validateCreate, {
      english: 'hi',
      german: 'hallo',
      vietnamese: 'chào',
      favorite: 'true',
    });
    assert.equal(req.body.favorite, true);
  });
});
