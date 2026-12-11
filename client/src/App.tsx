import { BrowserRouter, Route, Routes, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { AuthPage } from './pages/Auth';
import { Profile } from './pages/Profile';
import { Catalogue, ProductDetails } from './pages/Catalogue';
import { CartProvider } from './context/CartContext';
import { Cart } from './pages/Cart';
import './styles/cart.css';
function Site() { const { error } = useAuth(); return <Layout>{error && <div className="connection-error" role="alert">{error}</div>}<Routes><Route path="/" element={<Home/>}/><Route path="/products" element={<Catalogue/>}/><Route path="/products/:productId" element={<ProductDetails/>}/><Route path="/cart" element={<Cart/>}/><Route path="/login" element={<AuthPage mode="login"/>}/><Route path="/register" element={<AuthPage mode="register"/>}/><Route path="/profile" element={<Profile/>}/><Route path="*" element={<div className="not-found section-wrap"><p className="eyebrow orange">PAGE NOT FOUND</p><h1>Lost your way?</h1><p>Let's get you back to what inspires you.</p><Link className="button button-primary" to="/">Back to MODAVÉ</Link></div>}/></Routes></Layout>; }
export default function App() { return <ThemeProvider><BrowserRouter><AuthProvider><CartProvider><Site/></CartProvider></AuthProvider></BrowserRouter></ThemeProvider>; }
