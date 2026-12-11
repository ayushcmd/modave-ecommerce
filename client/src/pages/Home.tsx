import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import HeroGrainient from '../components/HeroGrainient';

const collections = [
  { name: 'Men', image: '/images/men.jpg', alt: 'Man wearing a dark letterman jacket', text: 'Everyday, redefined.' },
  { name: 'Women', image: '/images/women.jpg', alt: 'Woman in a fashion portrait', text: 'Make every moment yours.' },
  { name: 'Kids', image: '/images/kids.jpg', alt: 'Children in casual clothes at the beach', text: 'Little looks, big energy.' },
  { name: 'Accessories', image: '/images/accessories.jpg', alt: 'Black leather bag against a yellow background', text: 'The finishing touch.' }
];
export function Home() {
  const location = useLocation();
  useEffect(() => { if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView(); }, [location]);
  return <>
    <section className="hero" aria-labelledby="hero-title"><HeroGrainient/><div className="hero-vignette"/><div className="hero-content">
      <p className="eyebrow">FASHION WITHOUT LIMITS</p>
      <h1 id="hero-title">Wear Your Style.<br/><em>Define Your Identity.</em></h1>
      <p className="hero-description">Discover curated fashion for every mood, every moment, and every version of you.</p>
      <div className="hero-ctas"><Link className="button button-primary" to="/products">Explore Collections <ArrowUpRight size={18}/></Link><a className="button button-ghost" href="#about">Discover MODAVÉ <ArrowDown size={17}/></a></div>
      <div className="hero-categories" aria-label="Explore collections">{collections.map(item => <Link key={item.name} to={`/products?category=${encodeURIComponent(item.name)}`}>{item.name}</Link>)}</div>
    </div><div className="hero-index">STYLE / 001</div></section>
    <section id="collections" className="collections section-wrap"><div className="section-heading"><div><p className="eyebrow orange">CURATED FOR YOU</p><h2>Find your next<br/><em>favorite thing.</em></h2></div><p>Four ways to express yourself. Explore the edit that feels like you.</p></div><div className="collection-grid">{collections.map((item, index) => <Link className="collection-card" id={item.name.toLowerCase()} key={item.name} to={`/products?category=${encodeURIComponent(item.name)}`}><img src={item.image} alt={item.alt} loading="lazy"/><div className="collection-overlay"/><div className="collection-card-content"><span>0{index + 1} / COLLECTION</span><div><h3>{item.name}</h3><p>{item.text}</p></div></div></Link>)}</div></section>
    <section id="about" className="about section-wrap"><p className="eyebrow orange">THE MODAVÉ POINT OF VIEW</p><h2>Style is personal.<br/><em>Make it yours.</em></h2><p>Pieces for the many ways you show up in the world. Explore the mood, find your fit, and wear it your way.</p><Link className="button button-primary" to="/register">Join MODAVÉ <ArrowUpRight size={18}/></Link></section>
  </>;
}
