import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { validateRegister, validateLogin } from '../middleware/validateAuth.js';

// Same fake req/res middleware-chain runner used in validateVocabulary.test.js —
// exercises the express-validator chain directly, without needing a real
// HTTP server or database.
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
    if (!calledNext) break;
  }
  return { req, res };
}

describe('validateRegister middleware chain', () => {
  test('rejects a missing email with 400', async () => {
    const { res } = await runChain(validateRegister, { password: 'longenough' });
    assert.equal(res.statusCode, 400);
    assert.match(res.body.message, /Email is required/);
  });

  test('rejects an invalid email format with 400', async () => {
    const { res } = await runChain(validateRegister, {
      email: 'not-an-email',
      password: 'longenough',
    });
    assert.equal(res.statusCode, 400);
    assert.match(res.body.message, /Email is not valid/);
  });

  test('rejects a password shorter than 8 characters with 400', async () => {
    const { res } = await runChain(validateRegister, { email: 'a@b.com', password: 'short' });
    assert.equal(res.statusCode, 400);
    assert.match(res.body.message, /at least 8 characters/);
  });

  test('passes valid input through to the controller', async () => {
    const { res } = await runChain(validateRegister, {
      email: 'a@b.com',
      password: 'longenough',
    });
    assert.equal(res.statusCode, null); // no response written → next() was reached
  });
});

describe('validateLogin middleware chain', () => {
  test('rejects a missing password with 400', async () => {
    const { res } = await runChain(validateLogin, { email: 'a@b.com' });
    assert.equal(res.statusCode, 400);
    assert.match(res.body.message, /Password is required/);
  });

  test('passes valid input through to the controller', async () => {
    const { res } = await runChain(validateLogin, { email: 'a@b.com', password: 'anything' });
    assert.equal(res.statusCode, null);
  });
});
