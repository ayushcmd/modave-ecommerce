import { useEffect, useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { api, ApiError, type User } from '../services/api';
import { useAuth } from '../context/AuthContext';

const fields = [
  { key: 'line', label: 'Address line', autocomplete: 'street-address' },
  { key: 'city', label: 'City', autocomplete: 'address-level2' },
  { key: 'state', label: 'State', autocomplete: 'address-level1' },
  { key: 'pinCode', label: 'PIN code', autocomplete: 'postal-code' },
  { key: 'country', label: 'Country', autocomplete: 'country-name' }
] as const;
export function Profile() {
  const { user, loading, setUser, logout } = useAuth(); const navigate = useNavigate();
  const [form, setForm] = useState<Pick<User, 'fullName' | 'phone' | 'address'> | null>(null);
  const [busy, setBusy] = useState(false); const [message, setMessage] = useState(''); const [error, setError] = useState('');
  const userId = user?.id;
  useEffect(() => { if (!userId) return; let active = true; api.profile().then(({ user }) => { if (active) { setUser(user); setForm({ fullName: user.fullName, phone: user.phone, address: user.address }); } }).catch((error: ApiError) => { if (active) setError(error.message); }); return () => { active = false; }; }, [userId, setUser]);
  if (loading) return <div className="page-loading">Loading your account…</div>;
  if (!user) return <Navigate to="/login" replace/>;
  const submit = async (event: FormEvent) => { event.preventDefault(); if (!form || busy) return; setBusy(true); setError(''); setMessage('');
    if (form.fullName.trim().length < 2) { setError('Enter your full name.'); setBusy(false); return; }
    if (!/^[+0-9()\s-]{0,20}$/.test(form.phone.trim())) { setError('Enter a valid phone number.'); setBusy(false); return; }
    if (form.address.pinCode.length > 20) { setError('PIN code must be at most 20 characters.'); setBusy(false); return; }
    try { const result = await api.updateProfile(form); setUser(result.user); setForm({ fullName: result.user.fullName, phone: result.user.phone, address: result.user.address }); setMessage('Your profile has been saved.'); }
    catch (failure) { setError((failure as ApiError).message); } finally { setBusy(false); }
  };
  const signOut = async () => { try { await logout(); navigate('/'); } catch { setError('Could not sign out. Please try again.'); } };
  return <div className="profile-page section-wrap"><div className="profile-heading"><p className="eyebrow orange">YOUR ACCOUNT</p><h1>Your profile.</h1><p className="muted">Keep your details up to date for a more personal experience.</p></div><div className="profile-layout"><aside className="profile-aside"><div className="avatar">{user.fullName.slice(0, 1).toUpperCase()}</div><h2>{user.fullName}</h2><p>{user.email}</p><button className="text-button" onClick={signOut}>Log out <ArrowRight size={16}/></button></aside><div className="profile-card"><h2>Personal details</h2><p className="muted">Your account and shipping information.</p>{!form ? <p role={error ? 'alert' : 'status'}>{error || 'Loading details…'}</p> : <form onSubmit={submit}><div className="form-grid"><label>Full name<input autoComplete="name" value={form.fullName} onChange={event => setForm({ ...form, fullName: event.target.value })} required maxLength={80}/></label><label>Email address<input value={user.email} readOnly aria-readonly="true"/></label><label>Phone number<input type="tel" autoComplete="tel" value={form.phone} onChange={event => setForm({ ...form, phone: event.target.value })} maxLength={20} /></label></div><h3>Shipping address</h3><div className="form-grid">{fields.map(field => <label key={field.key} className={field.key === 'line' ? 'wide-field' : ''}>{field.label}<input autoComplete={field.autocomplete} value={form.address[field.key]} onChange={event => setForm({ ...form, address: { ...form.address, [field.key]: event.target.value } })} maxLength={field.key === 'line' ? 160 : field.key === 'pinCode' ? 20 : 80}/></label>)}</div>{error && <p className="form-error" role="alert">{error}</p>}{message && <p className="form-success" role="status">{message}</p>}<button className="button button-primary" disabled={busy}>{busy ? 'Saving…' : 'Save changes'} <ArrowRight size={18}/></button></form>}</div></div></div>;
}
