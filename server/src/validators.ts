import { z } from 'zod';

const fullName = z.string().trim().min(2).max(80);
const email = z.string().trim().toLowerCase().email().max(254);
const password = z.string().min(8).max(72).refine(value => Buffer.byteLength(value, 'utf8') <= 72, 'Password must be at most 72 UTF-8 bytes');
export const registerSchema = z.object({ fullName, email, password, confirmPassword: z.string() }).strict().refine(data => data.password === data.confirmPassword, { path: ['confirmPassword'], message: 'Passwords do not match' });
export const loginSchema = z.object({ email, password: z.string().min(1) }).strict();
export const profileSchema = z.object({
  fullName,
  phone: z.string().trim().regex(/^[+0-9()\s-]{0,20}$/, 'Enter a valid phone number'),
  address: z.object({
    line: z.string().trim().max(160), city: z.string().trim().max(80),
    state: z.string().trim().max(80), pinCode: z.string().trim().max(20),
    country: z.string().trim().max(80)
  }).strict()
}).strict();
