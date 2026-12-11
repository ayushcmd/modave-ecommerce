import { beforeAll, afterAll, beforeEach, describe, expect, it } from 'vitest';
import mongoose from 'mongoose';
import request from 'supertest';

process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/modave_test';
process.env.SESSION_SECRET = 'test-only-secret-value-at-least-32-characters-long';
process.env.CLIENT_ORIGIN = 'http://localhost:5173';
const { createApp } = await import('../src/app.js');
const { User } = await import('../src/models/User.js');
const app = createApp();
const account = { fullName: 'Ada Test', email: 'ada@example.com', password: 'correct-horse-123', confirmPassword: 'correct-horse-123' };

async function csrf(agent: ReturnType<typeof request.agent>) {
  const response = await agent.get('/api/auth/csrf').expect(200);
  return response.body.data.csrfToken as string;
}
beforeAll(async () => {
  if (!process.env.MONGODB_URI?.endsWith('/modave_test')) throw new Error('Refusing to test outside isolated database');
  await mongoose.connect(process.env.MONGODB_URI);
  await User.init();
});
beforeEach(async () => { await User.deleteMany({}); });
afterAll(async () => { await mongoose.disconnect(); });
describe('customer API', () => {
  it('registers, hashes password, persists session, updates own profile, and logs out', async () => {
    const agent = request.agent(app);
    const token = await csrf(agent);
    const registered = await agent.post('/api/auth/register').set('x-csrf-token', token).send({ ...account, email: ' ADA@EXAMPLE.COM ' }).expect(201);
    expect(registered.body.data.user.email).toBe('ada@example.com');
    expect(JSON.stringify(registered.body)).not.toContain('passwordHash');
    const saved = await User.findOne({ email: 'ada@example.com' }).select('+passwordHash');
    expect(saved?.passwordHash).toMatch(/^\$2[aby]\$/);
    expect(saved?.passwordHash).not.toBe(account.password);
    await agent.get('/api/auth/me').expect(200);
    const profile = { fullName: 'Ada Lovelace', phone: '+91 9876543210', address: { line: '12 Main Street', city: 'Mumbai', state: 'Maharashtra', pinCode: '400001', country: 'India' } };
    await agent.patch('/api/users/profile').set('x-csrf-token', registered.body.data.csrfToken).send(profile).expect(200);
    const refreshed = await agent.get('/api/users/profile').expect(200);
    expect(refreshed.body.data.user.fullName).toBe('Ada Lovelace');
    expect(refreshed.body.data.user.address.city).toBe('Mumbai');
    await agent.post('/api/auth/logout').set('x-csrf-token', registered.body.data.csrfToken).expect(200);
    await agent.get('/api/auth/me').expect(401);
  });
  it('rejects invalid input, duplicates, missing CSRF, wrong password, and unauthorized profile access', async () => {
    const agent = request.agent(app); const token = await csrf(agent);
    await agent.post('/api/auth/register').send(account).expect(403);
    await agent.post('/api/auth/register').set('x-csrf-token', token).send({ ...account, password: 'short', confirmPassword: 'short' }).expect(400);
    await agent.post('/api/auth/register').set('x-csrf-token', token).send(account).expect(201);
    const second = request.agent(app); const secondToken = await csrf(second);
    await second.post('/api/auth/register').set('x-csrf-token', secondToken).send(account).expect(409);
    await second.post('/api/auth/login').set('x-csrf-token', secondToken).send({ email: account.email, password: 'wrong' }).expect(401);
    await second.get('/api/users/profile').expect(401);
    await second.patch('/api/users/profile').set('x-csrf-token', secondToken).send({ fullName: 'Hacker', phone: '', address: {}, userId: 'anything' }).expect(401);
  });
  it('does not accept client-controlled fields or modify another account', async () => {
    const first = request.agent(app); const firstToken = await csrf(first);
    await first.post('/api/auth/register').set('x-csrf-token', firstToken).send(account).expect(201);
    const other = request.agent(app); const otherToken = await csrf(other);
    const secondUser = await other.post('/api/auth/register').set('x-csrf-token', otherToken).send({ ...account, email: 'other@example.com' }).expect(201);
    const data = { fullName: 'Changed', phone: '', address: { line: '', city: '', state: '', pinCode: '', country: '' }, userId: secondUser.body.data.user.id };
    await first.patch('/api/users/profile').set('x-csrf-token', (await csrf(first))).send(data).expect(400);
    expect((await User.findById(secondUser.body.data.user.id))?.fullName).toBe('Ada Test');
  });
  it('logs in with the saved password and rejects CSRF-free logout', async () => {
    const creator = request.agent(app); const creatorToken = await csrf(creator);
    await creator.post('/api/auth/register').set('x-csrf-token', creatorToken).send(account).expect(201);
    const customer = request.agent(app); const token = await csrf(customer);
    const login = await customer.post('/api/auth/login').set('x-csrf-token', token).send({ email: ' ADA@EXAMPLE.COM ', password: account.password }).expect(200);
    expect(login.body.data.user.email).toBe(account.email);
    await customer.post('/api/auth/logout').expect(403);
    await customer.get('/api/auth/me').expect(200);
  });
});
