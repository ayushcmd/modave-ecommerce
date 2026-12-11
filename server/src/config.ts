import 'dotenv/config';
import { z } from 'zod';

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  MONGODB_URI: z.string().startsWith('mongodb'),
  SESSION_SECRET: z.string().min(32).refine(value => value !== 'replace_with_secure_random_secret'),
  SESSION_MAX_AGE_MS: z.coerce.number().int().min(60000).default(86400000),
  CLIENT_ORIGIN: z.string().url()
});
const parsed = schema.safeParse(process.env);
if (!parsed.success) throw new Error('Invalid server environment. Check server/.env against .env.example.');
export const config = parsed.data;
