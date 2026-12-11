import { useState } from 'react';

export function ProductImage({ src, alt, lazy = false }: { src: string; alt: string; lazy?: boolean }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <div className="product-photo-unavailable" role="img" aria-label={alt + ' — image unavailable'}>Image unavailable</div>;
  return <img src={src} alt={alt} loading={lazy ? 'lazy' : 'eager'} decoding="async" onError={() => setFailed(true)}/>;
}
