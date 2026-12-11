import { beforeAll, afterAll, beforeEach, describe, expect, it } from 'vitest';
import mongoose from 'mongoose';
import request from 'supertest';
import crypto from 'node:crypto';

process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/modave_test';
process.env.SESSION_SECRET = crypto.randomBytes(48).toString('hex');
process.env.CLIENT_ORIGIN = 'http://localhost:5173';
const { createApp } = await import('../src/app.js');
const { User } = await import('../src/models/User.js');
const { config } = await import('../src/config.js');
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
    await second.post('/api/auth/login').set('x-csrf-token', secondToken).send({ email: account.email, password: 'wrong-password' }).expect(401);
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
  it('validates email, confirmation, password byte limits, and typed input', async () => {
    const agent = request.agent(app); const token = await csrf(agent);
    for (const change of [{ email: 'invalid' }, { confirmPassword: 'different' }, { password: 'é'.repeat(37) }, { email: { $ne: null } }, { role: 'admin' }]) {
      await agent.post('/api/auth/register').set('x-csrf-token', token).send({ ...account, ...change }).expect(400);
    }
    await agent.post('/api/auth/login').set('x-csrf-token', token).send({ email: account.email, password: 'x'.repeat(73) }).expect(400);
    await agent.post('/api/auth/login').set('x-csrf-token', token).send({ email: account.email, password: 'é'.repeat(37) }).expect(400);
  });
  it('rejects malformed JSON and non-ASCII CSRF tokens without server errors', async () => {
    const agent = request.agent(app); await csrf(agent);
    await agent.post('/api/auth/login').set('Content-Type', 'application/json').send('{bad').expect(400);
    await agent.post('/api/auth/login').set('x-csrf-token', 'é'.repeat(64)).send({ email: account.email, password: account.password }).expect(403);
    await agent.post('/api/auth/login').set('x-csrf-token', 'a'.repeat(64)).send({ email: account.email, password: account.password }).expect(403);
  });
  it('rotates sessions, protects cookies, and rejects the old cookie after logout', async () => {
    const agent = request.agent(app); const token = await csrf(agent);
    const result = await agent.post('/api/auth/register').set('x-csrf-token', token).send(account).expect(201);
    const cookie = result.headers['set-cookie'][0];
    expect(cookie).toContain('HttpOnly'); expect(cookie).toContain('SameSite=Lax');
    expect(cookie).toContain('Expires=');
    expect(result.headers['cache-control']).toBe('no-store');
    expect((await User.findOne({ email: account.email }))?.passwordHash).toBeUndefined();
    await agent.patch('/api/users/profile').set('x-csrf-token', token).send({}).expect(403);
    await agent.post('/api/auth/logout').set('x-csrf-token', result.body.data.csrfToken).expect(200);
    await request(app).get('/api/users/profile').set('Cookie', cookie.split(';')[0]).expect(401);
  });
  it('persists profile edits in MongoDB and rejects invalid phone and address', async () => {
    const agent = request.agent(app); const token = await csrf(agent);
    const result = await agent.post('/api/auth/register').set('x-csrf-token', token).send(account).expect(201);
    const profile = { fullName: 'Audited Customer', phone: '+91 9876543210', address: { line: 'Test address', city: 'Delhi', state: 'Delhi', pinCode: '110001', country: 'India' } };
    await agent.patch('/api/users/profile').set('x-csrf-token', result.body.data.csrfToken).send({ ...profile, phone: 'invalid' }).expect(400);
    await agent.patch('/api/users/profile').set('x-csrf-token', result.body.data.csrfToken).send({ ...profile, address: { ...profile.address, pinCode: '1'.repeat(21) } }).expect(400);
    await agent.patch('/api/users/profile').set('x-csrf-token', result.body.data.csrfToken).send(profile).expect(200);
    const stored = await User.findById(result.body.data.user.id).lean();
    expect(stored?.fullName).toBe(profile.fullName); expect(stored?.address?.city).toBe('Delhi');
  });
  it('uses Secure cookies behind the production HTTPS proxy', async () => {
    config.NODE_ENV = 'production';
    try {
      const production = createApp();
      const response = await request(production).get('/api/auth/csrf').set('X-Forwarded-Proto', 'https').expect(200);
      expect(response.headers['set-cookie'][0]).toContain('Secure');
      expect(response.headers['set-cookie'][0]).toContain('HttpOnly');
      expect(response.headers['set-cookie'][0]).toContain('SameSite=Lax');
    } finally { config.NODE_ENV = 'test'; }
  });
  it('rate limits repeated authentication attempts with JSON feedback', async () => {
    const limited = createApp(); const agent = request.agent(limited); const token = await csrf(agent);
    for (let attempt = 0; attempt < 20; attempt++) {
      await agent.post('/api/auth/login').set('x-csrf-token', token).send({ email: 'missing@example.com', password: 'invalid-password' }).expect(401);
    }
    const response = await agent.post('/api/auth/login').set('x-csrf-token', token).send({ email: 'missing@example.com', password: 'invalid-password' }).expect(429);
    expect(response.body.error).toBe('Too many attempts. Please try again later.');
  });
});
