import { test, describe, before, mock } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from '../app.js';
import User from '../models/User.js';
import { signToken } from '../middleware/auth.js';

// These tests only exercise routes/behaviour that runs BEFORE a real
// database read/write is made (input validation, health check, security
// headers, auth checks). The one DB call requireAuth normally makes
// (looking up the user from the token) is stubbed out below, so the
// whole suite stays fast and runnable offline, without a live database.
let app;
let authHeader;

before(() => {
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = 'test-secret';
  app = createApp();

  const fakeUser = { _id: new mongoose.Types.ObjectId() };
  authHeader = `Bearer ${signToken(fakeUser)}`;
  mock.method(User, 'findById', async () => fakeUser);
});

describe('GET /api/health', () => {
  test('reports ok status and a database state', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
    assert.ok(
      ['connected', 'connecting', 'disconnected', 'disconnecting'].includes(res.body.database),
    );
  });
});

describe('Security headers', () => {
  test('helmet sets standard protective headers', async () => {
    const res = await request(app).get('/api/health');
    assert.ok(res.headers['x-content-type-options']);
    assert.ok(
      res.headers['x-dns-prefetch-control'] !== undefined || res.headers['x-content-type-options'],
    );
  });

  test('rate limiter attaches standard rate-limit headers', async () => {
    const res = await request(app).get('/api/health');
    assert.ok(res.headers['ratelimit-limit'] || res.headers['x-ratelimit-limit']);
  });
});

describe('Auth required', () => {
  test('rejects a request with no token with 401', async () => {
    const res = await request(app).get('/api/vocabulary');
    assert.equal(res.status, 401);
  });

  test('rejects a request with a malformed token with 401', async () => {
    const res = await request(app)
      .get('/api/vocabulary')
      .set('Authorization', 'Bearer not-a-real-token');
    assert.equal(res.status, 401);
  });
});

describe('POST /api/vocabulary validation', () => {
  test('rejects a request missing all required fields with 400', async () => {
    const res = await request(app)
      .post('/api/vocabulary')
      .set('Authorization', authHeader)
      .send({});
    assert.equal(res.status, 400);
    assert.match(res.body.message, /English is required/);
    assert.match(res.body.message, /German is required/);
    assert.match(res.body.message, /Vietnamese is required/);
  });

  test('rejects an invalid difficulty value with 400', async () => {
    const res = await request(app).post('/api/vocabulary').set('Authorization', authHeader).send({
      english: 'hello',
      german: 'hallo',
      vietnamese: 'xin chào',
      difficulty: 'Expert',
    });
    assert.equal(res.status, 400);
    assert.match(res.body.message, /Difficulty must be/);
  });
});

describe('Route param validation', () => {
  test('rejects a malformed ObjectId with 400 before touching the database', async () => {
    const res = await request(app)
      .get('/api/vocabulary/not-a-valid-id')
      .set('Authorization', authHeader);
    assert.equal(res.status, 400);
    assert.match(res.body.message, /Invalid vocabulary id/);
  });
});
