import crypto from 'node:crypto';
import express, { type ErrorRequestHandler, type RequestHandler } from 'express';
import session from 'express-session';
import MongoStore from 'connect-mongo';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { config } from './config.js';
import { User, toPublicUser } from './models/User.js';
import { loginSchema, profileSchema, registerSchema } from './validators.js';

const cookieName = 'modave.sid';
const asyncHandler = (fn: RequestHandler): RequestHandler => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const csrfToken = () => crypto.randomBytes(32).toString('hex');
const auth: RequestHandler = (req, res, next) => req.session.userId ? next() : res.status(401).json({ ok: false, error: 'Please sign in.' });
const csrf: RequestHandler = (req, res, next) => {
  const received = req.get('x-csrf-token') || '';
  const expected = req.session.csrfToken || '';
  if (!/^[a-f0-9]{64}$/.test(received) || !expected || !crypto.timingSafeEqual(Buffer.from(received), Buffer.from(expected))) {
    res.status(403).json({ ok: false, error: 'Your session has expired. Refresh and try again.' }); return;
  }
  next();
};
function regenerate(req: express.Request): Promise<void> {
  return new Promise((resolve, reject) => req.session.regenerate(error => error ? reject(error) : resolve()));
}
function save(req: express.Request): Promise<void> {
  return new Promise((resolve, reject) => req.session.save(error => error ? reject(error) : resolve()));
}
export function createApp() {
  const app = express();
  if (config.NODE_ENV === 'production') app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(helmet());
  app.use('/api', (_req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
  app.use(express.json({ limit: '16kb' }));
  app.use(session({
    name: cookieName, secret: config.SESSION_SECRET, resave: false, saveUninitialized: false,
    store: MongoStore.create({ mongoUrl: config.MONGODB_URI, ttl: Math.ceil(config.SESSION_MAX_AGE_MS / 1000) }),
    cookie: { httpOnly: true, sameSite: 'lax', secure: config.NODE_ENV === 'production', maxAge: config.SESSION_MAX_AGE_MS, path: '/' }
  }));
  const authLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: 'draft-7', legacyHeaders: false, message: { ok: false, error: 'Too many attempts. Please try again later.' } });
  app.get('/api/health', (_req, res) => res.status(mongoose.connection.readyState === 1 ? 200 : 503).json({ ok: mongoose.connection.readyState === 1 }));
  app.get('/api/auth/csrf', asyncHandler(async (req, res) => {
    if (!req.session.csrfToken) { req.session.csrfToken = csrfToken(); await save(req); }
    res.json({ ok: true, data: { csrfToken: req.session.csrfToken } });
  }));
  app.use('/api', (req, res, next) => ['GET', 'HEAD', 'OPTIONS'].includes(req.method) ? next() : csrf(req, res, next));
  app.post('/api/auth/register', authLimit, asyncHandler(async (req, res) => {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) { res.status(400).json({ ok: false, error: 'Please check your details.', details: parsed.error.flatten().fieldErrors }); return; }
    const { fullName, email, password } = parsed.data;
    if (await User.exists({ email })) { res.status(409).json({ ok: false, error: 'An account with this email already exists.' }); return; }
    const user = await User.create({ fullName, email, passwordHash: await bcrypt.hash(password, 12) });
    await regenerate(req); req.session.userId = user.id; req.session.csrfToken = csrfToken(); await save(req);
    res.status(201).json({ ok: true, data: { user: toPublicUser(user), csrfToken: req.session.csrfToken } });
  }));
  app.post('/api/auth/login', authLimit, asyncHandler(async (req, res) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) { res.status(400).json({ ok: false, error: 'Enter a valid email and password.' }); return; }
    const user = await User.findOne({ email: parsed.data.email }).select('+passwordHash');
    const valid = user && await bcrypt.compare(parsed.data.password, user.passwordHash);
    if (!valid) { res.status(401).json({ ok: false, error: 'Invalid email or password.' }); return; }
    await regenerate(req); req.session.userId = user.id; req.session.csrfToken = csrfToken(); await save(req);
    res.json({ ok: true, data: { user: toPublicUser(user), csrfToken: req.session.csrfToken } });
  }));
  app.post('/api/auth/logout', auth, asyncHandler(async (req, res) => {
    await new Promise<void>((resolve, reject) => req.session.destroy(error => error ? reject(error) : resolve()));
    res.clearCookie(cookieName, { path: '/', httpOnly: true, sameSite: 'lax', secure: config.NODE_ENV === 'production' });
    res.json({ ok: true, data: null });
  }));
  app.get('/api/auth/me', auth, asyncHandler(async (req, res) => {
    const user = await User.findById(req.session.userId);
    if (!user) { res.status(401).json({ ok: false, error: 'Please sign in.' }); return; }
    res.json({ ok: true, data: { user: toPublicUser(user) } });
  }));
  app.get('/api/users/profile', auth, asyncHandler(async (req, res) => {
    const user = await User.findById(req.session.userId);
    if (!user) { res.status(401).json({ ok: false, error: 'Please sign in.' }); return; }
    res.json({ ok: true, data: { user: toPublicUser(user) } });
  }));
  app.patch('/api/users/profile', auth, asyncHandler(async (req, res) => {
    const parsed = profileSchema.safeParse(req.body);
    if (!parsed.success) { res.status(400).json({ ok: false, error: 'Please check your details.', details: parsed.error.flatten().fieldErrors }); return; }
    const user = await User.findByIdAndUpdate(req.session.userId, { $set: { fullName: parsed.data.fullName, phone: parsed.data.phone, address: parsed.data.address } }, { returnDocument: 'after', runValidators: true });
    if (!user) { res.status(401).json({ ok: false, error: 'Please sign in.' }); return; }
    res.json({ ok: true, data: { user: toPublicUser(user) } });
  }));
  app.use('/api', (_req, res) => res.status(404).json({ ok: false, error: 'Endpoint not found.' }));
  const errors: ErrorRequestHandler = (error, _req, res, next) => {
    if (res.headersSent) { next(error); return; }
    if (error?.code === 11000) { res.status(409).json({ ok: false, error: 'An account with this email already exists.' }); return; }
    if (error?.type === 'entity.too.large') { res.status(400).json({ ok: false, error: 'Request is too large.' }); return; }
    if (error?.type === 'entity.parse.failed') { res.status(400).json({ ok: false, error: 'Invalid request. Please check your details.' }); return; }
    console.error('Request failed:', error?.name || 'UnknownError');
    res.status(500).json({ ok: false, error: 'Something went wrong. Please try again.' });
  };
  app.use(errors);
  return app;
}
