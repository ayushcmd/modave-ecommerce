import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Search } from 'lucide-react';
import { categories, filterProducts, findVariant, inStock, priceLabel, products, type Product } from '../data/catalogue';
import { ProductImage } from '../components/ProductImage';
import { useCart } from '../context/CartContext';
import { cartKey } from '../data/cart';
import '../styles/catalogue.css';


export function Catalogue() {
  const [params, setParams] = useSearchParams();
  const rawCategory = params.get('category') || '';
  const category = categories.find(item => item === rawCategory) || '';
  const query = params.get('q') || '';
  const results = filterProducts(category, query);
  useEffect(() => { window.scrollTo(0, 0); }, []);
  function update(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next, { replace: true });
  }
  return <section className="section-wrap catalogue-page">
    <header className="catalogue-heading"><p className="eyebrow orange">THE MODAVÉ EDIT</p><h1>Find your style.</h1><p className="muted">Discover the collection, from everyday essentials to finishing touches.</p></header>
    <div className="catalogue-toolbar">
      <div className="catalogue-filters" aria-label="Filter by category">{['', ...categories].map(name => <button type="button" key={name} aria-pressed={category === name} onClick={() => update('category', name)}>{name || 'All products'}</button>)}</div>
      <label className="catalogue-search"><Search size={18} aria-hidden="true"/><input type="search" aria-label="Search products" placeholder="Search products" value={query} maxLength={100} onChange={event => update('q', event.target.value)}/></label>
    </div>
    <p className="catalogue-count" role="status">{results.length} {results.length === 1 ? 'product' : 'products'}{category ? ' in ' + category : ''}</p>
    {results.length ? <div className="catalogue-grid">{results.map(product => <Link className="product-card" key={product.id} to={'/products/' + product.id}>
      <div className="product-image"><ProductImage key={product.variants[0].image} src={product.variants[0].image} alt={product.name + ' in ' + product.variants[0].colour} lazy/><span className="product-stock">{inStock(product) ? 'In stock' : 'Sold out'}</span></div>
      <div className="product-card-copy"><p className="product-category">{product.category}</p><h2>{product.name}</h2><p className="muted product-description">{product.description}</p><div className="product-price"><strong>{priceLabel(product.price)}</strong><ArrowUpRight size={18} aria-hidden="true"/></div></div>
    </Link>)}</div> : <div className="catalogue-empty"><h2>No products found.</h2><p className="muted">Try a different search or collection.</p><button className="button button-primary" onClick={() => setParams({}, { replace: true })}>Clear filters</button></div>}
  </section>;
}

export function ProductDetails() {
  const { productId } = useParams();
  const product = products.find(item => item.id === productId);
  useEffect(() => { window.scrollTo(0, 0); }, [productId]);
  if (!product) return <section className="not-found section-wrap"><h1>Product not found.</h1><p>Explore the rest of our collection.</p><Link className="button button-primary" to="/products">Browse products</Link></section>;
  return <ProductSelection key={product.id} product={product}/>;
}

function ProductSelection({ product }: { product: Product }) {
  const colours = [...new Set(product.variants.map(item => item.colour))];
  const sizes = [...new Set(product.variants.map(item => item.size))];
  const [colour, setColour] = useState('');
  const [size, setSize] = useState('');
  const [previewColour, setPreviewColour] = useState('');
  const chosen = findVariant(product, colour, size);
  const { items, addItem } = useCart();
  const [bagMessage, setBagMessage] = useState('');
  const selection = { productId: product.id, colour, size };
  const bagQuantity = items.find(item => cartKey(item) === cartKey(selection))?.quantity ?? 0;
  const canAdd = Boolean(chosen && bagQuantity < chosen.stock);
  const image = product.variants.find(item => item.colour === (colour || previewColour)) || product.variants[0];
  return <section className="section-wrap catalogue-page">
    <Link className="catalogue-back" to={'/products?category=' + encodeURIComponent(product.category)}><ArrowLeft size={18}/> Back to {product.category}</Link>
    <div className="product-detail-grid">
      <div><div className="product-detail-image"><ProductImage key={image.image} src={image.image} alt={product.name + ' in ' + image.colour}/></div>{!inStock(product) && colours.length > 1 && <div className="variant-options photo-preview" aria-label="Preview product colours">{colours.map(value => <button type="button" key={value} aria-pressed={image.colour === value} onClick={() => setPreviewColour(value)}>View {value}</button>)}</div>}</div>
      <div className="product-detail-copy">
        <p className="eyebrow orange">{product.category.toUpperCase()} / COLLECTION</p><h1>{product.name}</h1><p className="detail-price">{priceLabel(product.price)}</p><p className="muted">{product.description}</p>
        <fieldset className="variant-field"><legend>Colour{colour ? ': ' + colour : ''}</legend><div className="variant-options">{colours.map(value => {
          const variant = product.variants.find(item => item.colour === value)!;
          const available = product.variants.some(item => item.colour === value && item.stock > 0);
          return <button type="button" key={value} aria-pressed={colour === value} disabled={!available} onClick={() => { setColour(value); setSize(''); setBagMessage(''); }}><span className="colour-swatch" style={{ backgroundColor: variant.hex }} aria-hidden="true"/>{value}</button>;
        })}</div></fieldset>
        <fieldset className="variant-field"><legend>Size{size ? ': ' + size : ''}</legend><div className="variant-options">{sizes.map(value => <button type="button" key={value} aria-pressed={size === value} disabled={!colour || !findVariant(product, colour, value)} onClick={() => { setSize(value); setBagMessage(''); }}>{value}</button>)}</div></fieldset>
        <div className="selection-status" role="status">{!inStock(product) ? 'Currently sold out.' : chosen ? 'In stock — ' + chosen.stock + ' available in ' + chosen.colour + ', ' + chosen.size + '.' : !colour ? 'Choose an available colour to see sizes.' : 'Select an available size.'}</div>
        <div className="bag-add-actions"><button className="button button-primary full-width" type="button" disabled={!canAdd} onClick={() => setBagMessage(addItem(selection) ? 'Added to your bag.' : 'This selection is unavailable or the maximum quantity is already in your bag.')}>{!inStock(product) ? 'Sold out' : chosen && !canAdd ? 'Maximum quantity in bag' : 'Add to Bag'}</button><Link className="bag-view-link" to="/cart">View shopping bag</Link></div>
        {bagMessage && <p className="bag-feedback" role="status">{bagMessage}</p>}
      </div>
    </div>
  </section>;
}
