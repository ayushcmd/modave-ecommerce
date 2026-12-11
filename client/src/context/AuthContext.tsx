import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { api, ApiError, type User } from '../services/api';

type AuthState = { user: User | null; loading: boolean; error: string | null; setUser: (user: User | null) => void; logout: () => Promise<void> };
const AuthContext = createContext<AuthState | null>(null);
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { if (user) setError(null); }, [user]);
  useEffect(() => {
    const expired = () => { setUser(null); setError('Your session has expired. Please log in again.'); };
    window.addEventListener('modave:session-expired', expired);
    return () => window.removeEventListener('modave:session-expired', expired);
  }, []);
  useEffect(() => { let active = true; api.me().then(({ user }) => { if (active) setUser(user); }).catch((error: ApiError) => { if (active && error.status !== 401) setError(error.message); }).finally(() => { if (active) setLoading(false); }); return () => { active = false; }; }, []);
  const logout = async () => { await api.logout(); setUser(null); };
  return <AuthContext.Provider value={{ user, loading, error, setUser, logout }}>{children}</AuthContext.Provider>;
}
export function useAuth() { const value = useContext(AuthContext); if (!value) throw new Error('AuthProvider missing'); return value; }
