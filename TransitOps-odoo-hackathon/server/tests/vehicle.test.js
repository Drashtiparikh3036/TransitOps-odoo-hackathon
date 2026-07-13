/**
 * tests/vehicle.test.js
 * Basic test scaffolding for Vehicle Module
 */

import request from 'supertest';
import app from '../app.js';
import { pool } from '../src/config/database.js';

describe('Vehicle API', () => {
  afterAll(async () => {
    await pool.end();
  });

  it('should return 401 if accessing protected route without token', async () => {
    const res = await request(app).get('/api/v1/vehicles');
    expect(res.statusCode).toEqual(401);
    expect(res.body.success).toBe(false);
  });
});
