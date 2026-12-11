import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Menu, Moon, Sun, UserRound, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const categories = ['Men', 'Women', 'Kids', 'Accessories'];
export function Layout({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const home = location.pathname === '/';
  const close = () => setOpen(false);
  const signOut = async () => { try { await logout(); setMessage('You have signed out.'); navigate('/'); close(); } catch { setMessage('Could not sign out. Please try again.'); } };
  return <div className="site-shell">
    <header className="site-header"><div className="nav-wrap">
      <Link className="wordmark" to="/" onClick={close}>MODAVÉ<span className="wordmark-dot">.</span></Link>
      <nav className="desktop-nav" aria-label="Main navigation">{categories.map(name => <Link key={name} to={`/#${name.toLowerCase()}`}>{name}</Link>)}</nav>
      <div className="nav-actions">
        <button className="icon-button" onClick={toggle} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}>{theme === 'dark' ? <Sun size={19}/> : <Moon size={19}/>}</button>
        {user ? <><NavLink className="account-link" to="/profile"><UserRound size={18}/><span>{user.fullName.split(' ')[0]}</span></NavLink><button className="text-button desktop-only" onClick={signOut}>Log out</button></> : <><NavLink className="text-button desktop-only" to="/login">Log in</NavLink><NavLink className="nav-join desktop-only" to="/register">Create account</NavLink></>}
        <button className="icon-button mobile-menu-button" onClick={() => setOpen(value => !value)} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open}>{open ? <X size={22}/> : <Menu size={22}/>}</button>
      </div>
    </div>{open && <nav className="mobile-nav" aria-label="Mobile navigation">{categories.map(name => <Link key={name} to={`/#${name.toLowerCase()}`} onClick={close}>{name}</Link>)}{user ? <><Link to="/profile" onClick={close}>My profile</Link><button onClick={signOut}>Log out</button></> : <><Link to="/login" onClick={close}>Log in</Link><Link to="/register" onClick={close}>Create account</Link></>}</nav>}</header>
    {message && <div role="status" className="toast" onClick={() => setMessage('')}>{message}</div>}
    <main>{children}</main>
    <footer className="footer"><div><Link className="wordmark" to="/">MODAVÉ<span className="wordmark-dot">.</span></Link><p>Wear Your Style. Define Your Identity.</p></div><nav aria-label="Footer navigation"><Link to="/">Home</Link>{home ? <a href="#collections">Collections</a> : <Link to="/#collections">Collections</Link>}<Link to={user ? '/profile' : '/login'}>{user ? 'My profile' : 'Log in'}</Link></nav><span>© {new Date().getFullYear()} MODAVÉ</span></footer>
  </div>;
}
