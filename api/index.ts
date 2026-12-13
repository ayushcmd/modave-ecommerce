import type { Request, Response } from 'express';
import type { Express } from 'express';

let ready: Promise<Express> | undefined;
async function initialize(fallbackOrigin?: string) {
  process.env.NODE_ENV = 'production';
  const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  process.env.CLIENT_ORIGIN ||= vercelHost ? `https://${vercelHost}` : fallbackOrigin;
  const [{ default: mongoose }, { createApp }, { User }] = await Promise.all([
    import('mongoose'), import('../server/src/app.js'), import('../server/src/models/User.js')
  ]);
  if (mongoose.connection.readyState !== 1) {
    await mongoose.connect(process.env.MONGODB_URI!, { serverSelectionTimeoutMS: 5000 });
  }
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
    const fallbackOrigin = req.headers.host ? `https://${req.headers.host}` : undefined;
    ready ||= initialize(fallbackOrigin);
    const app = await ready;
    const { default: mongoose } = await import('mongoose');
    if (mongoose.connection.readyState === 0) {
      ready = initialize(fallbackOrigin);
      const reconnectedApp = await ready;
      return reconnectedApp(req, res);
    }
    return app(req, res);
  } catch (error) {
    ready = undefined;
    console.error('API initialization failed:', error instanceof Error ? error.name : 'UnknownError');
    return res.status(503).json({ ok: false, error: 'Account services are temporarily unavailable. Please try again later.' });
  }
}
