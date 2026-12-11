import type { Request, Response } from 'express';
import type { Express } from 'express';

let ready: Promise<Express> | undefined;
async function initialize() {
  process.env.NODE_ENV = 'production';
  process.env.CLIENT_ORIGIN ||= `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL}`;
  const [{ default: mongoose }, { createApp }, { User }] = await Promise.all([
    import('mongoose'), import('../server/src/app.js'), import('../server/src/models/User.js')
  ]);
  await mongoose.connect(process.env.MONGODB_URI!, { serverSelectionTimeoutMS: 5000 });
  await User.init();
  return createApp();
}

export default async function handler(req: Request, res: Response) {
  if (!process.env.MONGODB_URI || !process.env.SESSION_SECRET) {
    if (req.url?.split('?')[0] === '/api/auth/me') {
      return res.status(401).json({ ok: false, error: 'Please sign in.' });
    }
    return res.status(503).json({ ok: false, error: 'Account services are temporarily unavailable. Please try again later.' });
  }
  try {
    ready ||= initialize();
    const app = await ready;
    return app(req, res);
  } catch {
    ready = undefined;
    return res.status(503).json({ ok: false, error: 'Account services are temporarily unavailable. Please try again later.' });
  }
}
