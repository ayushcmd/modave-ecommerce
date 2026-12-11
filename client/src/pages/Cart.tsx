import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { cartKey, resolveItem } from '../data/cart';
import { priceLabel } from '../data/catalogue';
import { ProductImage } from '../components/ProductImage';

export function Cart() {
  const { items, count, subtotal, storageAvailable, setQuantity, removeItem } = useCart();
  const [message, setMessage] = useState('');
  useEffect(() => { window.scrollTo(0, 0); }, []);
  const update = (key: string, quantity: number) => {
    setMessage(setQuantity(key, quantity) ? '' : 'That quantity is unavailable. Please select an available amount.');
  };
  return <section className="section-wrap bag-page">
    <Link className="catalogue-back" to="/products"><ArrowLeft size={18}/> Continue shopping</Link>
    <header className="bag-heading"><p className="eyebrow orange">YOUR SELECTION</p><h1>Shopping bag.</h1><p className="muted">{count} {count === 1 ? 'item' : 'items'} in your bag</p></header>
    {!storageAvailable && <p className="muted" role="status">Browser storage is unavailable. Your bag may reset on refresh.</p>}
    {message && <p className="form-error" role="alert">{message}</p>}
    {!items.length ? <div className="bag-empty"><ShoppingBag size={42} aria-hidden="true"/><h2>Your bag is empty.</h2><p className="muted">Find something that feels like you.</p><Link to="/products" className="button button-primary">Explore collections</Link></div> :
    <div className="bag-layout">
      <div className="bag-items" aria-label="Shopping bag items">{items.map(item => {
        const resolved = resolveItem(item);
        if (!resolved) return null;
        const { product, variant } = resolved;
        const key = cartKey(item);
        const label = product.name + ', ' + item.colour + ', ' + item.size;
        return <article className="bag-item" key={key}>
          <Link className="bag-image" to={'/products/' + product.id}><ProductImage src={variant.image} alt={product.name + ' in ' + item.colour} lazy/></Link>
          <div className="bag-item-info">
            <Link to={'/products/' + product.id} className="bag-item-name">{product.name}</Link>
            <p className="muted bag-variant">{item.colour} · {item.size}</p>
            <p className="muted bag-unit-price">{priceLabel(product.price)} each</p>
            <div className="bag-item-actions"><div className="bag-stepper" aria-label={'Quantity for ' + label}>
              <button type="button" aria-label={'Decrease quantity of ' + label} disabled={item.quantity <= 1} onClick={() => update(key, item.quantity - 1)}><Minus size={16}/></button>
              <span aria-live="polite">{item.quantity}</span>
              <button type="button" aria-label={'Increase quantity of ' + label} disabled={item.quantity >= variant.stock} onClick={() => update(key, item.quantity + 1)}><Plus size={16}/></button>
            </div><button type="button" className="bag-remove" aria-label={'Remove ' + label} onClick={() => { removeItem(key); setMessage(''); }}><Trash2 size={15}/> Remove</button></div>
            {item.quantity === variant.stock && <small className="muted">Maximum available quantity reached.</small>}
          </div>
          <strong className="bag-line-total">{priceLabel(product.price * item.quantity)}</strong>
        </article>;
      })}</div>
      <aside className="bag-summary" aria-label="Bag summary"><h2>Bag summary</h2>
        <div className="bag-summary-row"><span>Subtotal ({count} {count === 1 ? 'item' : 'items'})</span><strong>{priceLabel(subtotal)}</strong></div>
        <div className="bag-summary-row bag-total"><span>Bag total</span><strong>{priceLabel(subtotal)}</strong></div>
        <p className="muted">Total of the selected products.</p>
        <Link className="button button-primary full-width" to="/products">Continue shopping</Link>
      </aside>
    </div>}
  </section>;
}
