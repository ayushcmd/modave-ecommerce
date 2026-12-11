import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowRight } from 'lucide-react';
import { api, ApiError } from '../services/api';
import { useAuth } from '../context/AuthContext';

export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const { user, loading, setUser } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState(''); const [email, setEmail] = useState('');
  const [password, setPassword] = useState(''); const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false); const [busy, setBusy] = useState(false);
  const [error, setError] = useState(''); const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  if (loading) return <div className="page-loading">Loading your account…</div>;
  if (user) return <Navigate to="/profile" replace/>;
  const submit = async (event: FormEvent) => {
    event.preventDefault(); if (busy) return;
    setError(''); setFieldErrors({});
    {
      const errors: Record<string, string[]> = {};
      if (mode === 'register' && (fullName.trim().length < 2 || fullName.trim().length > 80)) errors.fullName = ['Enter your full name.'];
      if (email.trim().length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errors.email = ['Enter a valid email address.'];
      if (password.length < 8 || password.length > 72 || new TextEncoder().encode(password).length > 72) errors.password = ['Use 8–72 characters, within 72 UTF-8 bytes.'];
      if (mode === 'register' && password !== confirmPassword) errors.confirmPassword = ['Passwords do not match.'];
      if (Object.keys(errors).length) { setFieldErrors(errors); return; }
    }
    setBusy(true);
    try {
      const data = mode === 'register' ? await api.register({ fullName: fullName.trim(), email: email.trim().toLowerCase(), password, confirmPassword }) : await api.login({ email: email.trim().toLowerCase(), password });
      setUser(data.user); navigate('/profile', { replace: true });
    } catch (error) { const failure = error as ApiError; setError(failure.message); setFieldErrors(failure.details || {}); }
    finally { setBusy(false); }
  };
  const title = mode === 'register' ? 'Create your account.' : 'Welcome back.';
  return <div className="auth-page"><div className="auth-panel"><p className="eyebrow orange">YOUR STYLE STARTS HERE</p><h1>{title}</h1><p className="muted">{mode === 'register' ? 'A more personal way to discover MODAVÉ.' : 'Sign in to your MODAVÉ account.'}</p>
    <form onSubmit={submit} noValidate>
      {mode === 'register' && <label>Full name<input autoComplete="name" value={fullName} onChange={event => setFullName(event.target.value)} required maxLength={80} aria-invalid={!!fieldErrors.fullName}/>{fieldErrors.fullName && <small role="alert">{fieldErrors.fullName[0]}</small>}</label>}
      <label>Email address<input type="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} required maxLength={254} aria-invalid={!!fieldErrors.email}/>{fieldErrors.email && <small role="alert">{fieldErrors.email[0]}</small>}</label>
      <label>Password<span className="password-wrap"><input type={showPassword ? 'text' : 'password'} autoComplete={mode === 'register' ? 'new-password' : 'current-password'} value={password} onChange={event => setPassword(event.target.value)} required aria-invalid={!!fieldErrors.password}/><button type="button" className="reveal-button" onClick={() => setShowPassword(value => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={18}/> : <Eye size={18}/>}</button></span>{fieldErrors.password && <small role="alert">{fieldErrors.password[0]}</small>}</label>
      {mode === 'register' && <label>Confirm password<input type={showPassword ? 'text' : 'password'} autoComplete="new-password" value={confirmPassword} onChange={event => setConfirmPassword(event.target.value)} required aria-invalid={!!fieldErrors.confirmPassword}/>{fieldErrors.confirmPassword && <small role="alert">{fieldErrors.confirmPassword[0]}</small>}</label>}
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="button button-primary full-width" disabled={busy}>{busy ? 'Please wait…' : mode === 'register' ? 'Create account' : 'Log in'} <ArrowRight size={18}/></button>
    </form><p className="auth-switch">{mode === 'register' ? 'Already have an account?' : 'New to MODAVÉ?'} <Link to={mode === 'register' ? '/login' : '/register'}>{mode === 'register' ? 'Log in' : 'Create an account'}</Link></p>
  </div><div className="auth-art"><div className="auth-art-inner"><span>MODAVÉ / PERSONAL STYLE</span><strong>Wear what<br/><em>moves you.</em></strong><p>Wear Your Style. Define Your Identity.</p></div></div></div>;
}
