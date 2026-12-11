export type User = { id: string; fullName: string; email: string; phone: string; address: { line: string; city: string; state: string; pinCode: string; country: string } };
type Envelope<T> = { ok: boolean; data?: T; error?: string; details?: Record<string, string[]> };
export class ApiError extends Error { constructor(message: string, public status: number, public details?: Record<string, string[]>) { super(message); } }
let csrfToken: string | null = null;
async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const changing = options.method && !['GET', 'HEAD'].includes(options.method);
  if (changing && !csrfToken) csrfToken = (await request<{ csrfToken: string }>('/api/auth/csrf')).csrfToken;
  let response: Response;
  try {
    response = await fetch(path, { ...options, credentials: 'same-origin', headers: { 'Content-Type': 'application/json', ...(changing ? { 'X-CSRF-Token': csrfToken! } : {}), ...options.headers } });
  } catch { throw new ApiError('Connection failed. Please try again.', 0); }
  let body: Envelope<T>;
  try { body = await response.json() as Envelope<T>; } catch { throw new ApiError('Unexpected server response.', response.status); }
  if (!response.ok || !body.ok || body.data === undefined) {
    if (response.status === 403) {
      csrfToken = null;
      const session = await fetch('/api/auth/me', { credentials: 'same-origin' }).catch(() => null);
      if (session?.status === 401) window.dispatchEvent(new Event('modave:session-expired'));
    }
    if (response.status === 401 && !['/api/auth/login', '/api/auth/me'].includes(path)) {
      csrfToken = null;
      window.dispatchEvent(new Event('modave:session-expired'));
    }
    throw new ApiError(body.error || 'Something went wrong.', response.status, body.details);
  }
  const value = body.data;
  if (value && typeof value === 'object' && 'csrfToken' in value && typeof value.csrfToken === 'string') csrfToken = value.csrfToken;
  return value;
}
export const api = {
  me: () => request<{ user: User }>('/api/auth/me'),
  profile: () => request<{ user: User }>('/api/users/profile'),
  register: (data: { fullName: string; email: string; password: string; confirmPassword: string }) => request<{ user: User; csrfToken: string }>('/api/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  login: (data: { email: string; password: string }) => request<{ user: User; csrfToken: string }>('/api/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  updateProfile: (data: Pick<User, 'fullName' | 'phone' | 'address'>) => request<{ user: User }>('/api/users/profile', { method: 'PATCH', body: JSON.stringify(data) }),
  logout: async () => { await request<null>('/api/auth/logout', { method: 'POST' }); csrfToken = null; }
};
