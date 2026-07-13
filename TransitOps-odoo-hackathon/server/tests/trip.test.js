/**
 * tests/trip.test.js
 * Basic test scaffolding for Trip Module
 */

import request from 'supertest';
import app from '../app.js';
import { pool } from '../src/config/database.js';

describe('Trip API', () => {
  afterAll(async () => {
    await pool.end();
  });

  it('should return 401 if accessing protected route without token', async () => {
    const res = await request(app).get('/api/v1/trips');
    expect(res.statusCode).toEqual(401);
    expect(res.body.success).toBe(false);
  });
});
