import { beforeAll, afterAll, test, expect } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from './app.js';

let db;
beforeAll(async () => {
  process.env.JWT_SECRET = 'test-secret';
  db = await MongoMemoryServer.create();
  await mongoose.connect(db.getUri());
}, 120000);
afterAll(async () => {
  await mongoose.disconnect();
  await db.stop();
});

test('rejects requests without login', async () => {
  expect((await request(app).get('/api/incidents')).status).toBe(401);
});

test('rejects invalid incident input', async () => {
  const user = { name: 'Invalid User', email: 'invalid@example.com', password: 'password123' };
  const { body } = await request(app).post('/api/auth/register').send(user);
  const auth = { Authorization: 'Bearer ' + body.token };
  const response = await request(app).post('/api/incidents').set(auth)
    .send({ title: 'X', description: 'API not responding', priority: 'High' });

  expect(response.status).toBe(400);
});

test('enforces status order and roles', async () => {
  const user = { name: 'Test', email: 'test@example.com', password: 'password123' };
  const { body } = await request(app).post('/api/auth/register').send(user);
  const auth = { Authorization: 'Bearer ' + body.token };
  const created = await request(app).post('/api/incidents').set(auth)
    .send({ title: 'Server down', description: 'API not responding', priority: 'High' });
  expect(created.status).toBe(201);
  const url = '/api/incidents/' + created.body._id;
  expect((await request(app).patch(url).set(auth).send({ status: 'Resolved' })).status).toBe(400);
  expect((await request(app).delete(url).set(auth)).status).toBe(403);
});