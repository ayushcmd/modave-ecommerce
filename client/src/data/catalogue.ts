// Sample catalogue, intentionally independent of the account database.
export const categories = ['Men', 'Women', 'Kids', 'Accessories'] as const;
export type Category = typeof categories[number];
export type Variant = { size: string; colour: string; hex: string; stock: number; image: string };
export type Product = { id: string; name: string; category: Category; price: number; description: string; variants: Variant[] };
export const products: Product[] = [
  {
    "id": "essential-tee",
    "name": "Essential cotton tee",
    "category": "Men",
    "price": 699,
    "description": "A relaxed crew-neck tee with a clean silhouette, designed for everyday layering.",
    "variants": [
      {
        "size": "S",
        "colour": "Black",
        "hex": "#252525",
        "stock": 0,
        "image": "https://images.pexels.com/photos/8532638/pexels-photo-8532638.jpeg?auto=compress&cs=tinysrgb&w=1000"
      },
      {
        "size": "M",
        "colour": "Black",
        "hex": "#252525",
        "stock": 3,
        "image": "https://images.pexels.com/photos/8532638/pexels-photo-8532638.jpeg?auto=compress&cs=tinysrgb&w=1000"
      },
      {
        "size": "L",
        "colour": "Black",
        "hex": "#252525",
        "stock": 4,
        "image": "https://images.pexels.com/photos/8532638/pexels-photo-8532638.jpeg?auto=compress&cs=tinysrgb&w=1000"
      },
      {
        "size": "XL",
        "colour": "Black",
        "hex": "#252525",
        "stock": 5,
        "image": "https://images.pexels.com/photos/8532638/pexels-photo-8532638.jpeg?auto=compress&cs=tinysrgb&w=1000"
      },
      {
        "size": "S",
        "colour": "White",
        "hex": "#f3f2ee",
        "stock": 3,
        "image": "https://images.pexels.com/photos/11671964/pexels-photo-11671964.jpeg?auto=compress&cs=tinysrgb&w=1000"
      },
      {
        "size": "M",
        "colour": "White",
        "hex": "#f3f2ee",
        "stock": 4,
        "image": "https://images.pexels.com/photos/11671964/pexels-photo-11671964.jpeg?auto=compress&cs=tinysrgb&w=1000"
      },
      {
        "size": "L",
        "colour": "White",
        "hex": "#f3f2ee",
        "stock": 5,
        "image": "https://images.pexels.com/photos/11671964/pexels-photo-11671964.jpeg?auto=compress&cs=tinysrgb&w=1000"
      },
      {
        "size": "XL",
        "colour": "White",
        "hex": "#f3f2ee",
        "stock": 6,
        "image": "https://images.pexels.com/photos/11671964/pexels-photo-11671964.jpeg?auto=compress&cs=tinysrgb&w=1000"
      }
    ]
  },
  {
    "id": "everyday-overshirt",
    "name": "Everyday overshirt",
    "category": "Men",
    "price": 1499,
    "description": "A structured button-front overshirt with a relaxed fit for easy styling.",
    "variants": [
      {
        "size": "S",
        "colour": "Olive",
        "hex": "#68705a",
        "stock": 3,
        "image": "https://images.pexels.com/photos/16166719/pexels-photo-16166719.jpeg?auto=compress&cs=tinysrgb&w=1000"
      },
      {
        "size": "M",
        "colour": "Olive",
        "hex": "#68705a",
        "stock": 4,
        "image": "https://images.pexels.com/photos/16166719/pexels-photo-16166719.jpeg?auto=compress&cs=tinysrgb&w=1000"
      },
      {
        "size": "L",
        "colour": "Olive",
        "hex": "#68705a",
        "stock": 5,
        "image": "https://images.pexels.com/photos/16166719/pexels-photo-16166719.jpeg?auto=compress&cs=tinysrgb&w=1000"
      },
      {
        "size": "XL",
        "colour": "Olive",
        "hex": "#68705a",
        "stock": 6,
        "image": "https://images.pexels.com/photos/16166719/pexels-photo-16166719.jpeg?auto=compress&cs=tinysrgb&w=1000"
      },
      {
        "size": "S",
        "colour": "Sand",
        "hex": "#b49c80",
        "stock": 4,
        "image": "https://images.pexels.com/photos/7745318/pexels-photo-7745318.jpeg?auto=compress&cs=tinysrgb&w=1000"
      },
      {
        "size": "M",
        "colour": "Sand",
        "hex": "#b49c80",
        "stock": 5,
        "image": "https://images.pexels.com/photos/7745318/pexels-photo-7745318.jpeg?auto=compress&cs=tinysrgb&w=1000"
      },
      {
        "size": "L",
        "colour": "Sand",
        "hex": "#b49c80",
        "stock": 6,
        "image": "https://images.pexels.com/photos/7745318/pexels-photo-7745318.jpeg?auto=compress&cs=tinysrgb&w=1000"
      },
      {
        "size": "XL",
        "colour": "Sand",
        "hex": "#b49c80",
        "stock": 0,
        "image": "https://images.pexels.com/photos/7745318/pexels-photo-7745318.jpeg?auto=compress&cs=tinysrgb&w=1000"
      }
    ]
  },
  {
    "id": "studio-blazer",
    "name": "Studio tailored blazer",
    "category": "Women",
    "price": 2499,
    "description": "A softly structured blazer with clean lapels and an easy, polished silhouette.",
    "variants": [
      {
        "size": "XS",
        "colour": "Sand",
        "hex": "#bd9f7d",
        "stock": 4,
        "image": "https://images.pexels.com/photos/12911882/pexels-photo-12911882.jpeg?auto=compress&cs=tinysrgb&w=1000"
      },
      {
        "size": "S",
        "colour": "Sand",
        "hex": "#bd9f7d",
        "stock": 5,
        "image": "https://images.pexels.com/photos/12911882/pexels-photo-12911882.jpeg?auto=compress&cs=tinysrgb&w=1000"
      },
      {
        "size": "M",
        "colour": "Sand",
        "hex": "#bd9f7d",
        "stock": 6,
        "image": "https://images.pexels.com/photos/12911882/pexels-photo-12911882.jpeg?auto=compress&cs=tinysrgb&w=1000"
      },
      {
        "size": "L",
        "colour": "Sand",
        "hex": "#bd9f7d",
        "stock": 0,
        "image": "https://images.pexels.com/photos/12911882/pexels-photo-12911882.jpeg?auto=compress&cs=tinysrgb&w=1000"
      },
      {
        "size": "XS",
        "colour": "Black",
        "hex": "#25262b",
        "stock": 5,
        "image": "https://images.pexels.com/photos/3917671/pexels-photo-3917671.jpeg?auto=compress&cs=tinysrgb&w=1000"
      },
      {
        "size": "S",
        "colour": "Black",
        "hex": "#25262b",
        "stock": 6,
        "image": "https://images.pexels.com/photos/3917671/pexels-photo-3917671.jpeg?auto=compress&cs=tinysrgb&w=1000"
      },
      {
        "size": "M",
        "colour": "Black",
        "hex": "#25262b",
        "stock": 0,
        "image": "https://images.pexels.com/photos/3917671/pexels-photo-3917671.jpeg?auto=compress&cs=tinysrgb&w=1000"
      },
      {
        "size": "L",
        "colour": "Black",
        "hex": "#25262b",
        "stock": 2,
        "image": "https://images.pexels.com/photos/3917671/pexels-photo-3917671.jpeg?auto=compress&cs=tinysrgb&w=1000"
      }
    ]
  },
  {
    "id": "midi-dress",
    "name": "Flow midi dress",
    "category": "Women",
    "price": 1799,
    "description": "A flowing midi silhouette with a defined waist, made for versatile day-to-evening styling.",
    "variants": [
      {
        "size": "XS",
        "colour": "Black",
        "hex": "#24262b",
        "stock": 5,
        "image": "https://images.pexels.com/photos/7466265/pexels-photo-7466265.jpeg?auto=compress&cs=tinysrgb&w=1000"
      },
      {
        "size": "S",
        "colour": "Black",
        "hex": "#24262b",
        "stock": 6,
        "image": "https://images.pexels.com/photos/7466265/pexels-photo-7466265.jpeg?auto=compress&cs=tinysrgb&w=1000"
      },
      {
        "size": "M",
        "colour": "Black",
        "hex": "#24262b",
        "stock": 0,
        "image": "https://images.pexels.com/photos/7466265/pexels-photo-7466265.jpeg?auto=compress&cs=tinysrgb&w=1000"
      },
      {
        "size": "L",
        "colour": "Black",
        "hex": "#24262b",
        "stock": 2,
        "image": "https://images.pexels.com/photos/7466265/pexels-photo-7466265.jpeg?auto=compress&cs=tinysrgb&w=1000"
      },
      {
        "size": "XS",
        "colour": "Rust",
        "hex": "#a84a31",
        "stock": 6,
        "image": "https://images.pexels.com/photos/12569274/pexels-photo-12569274.jpeg?auto=compress&cs=tinysrgb&w=1000"
      },
      {
        "size": "S",
        "colour": "Rust",
        "hex": "#a84a31",
        "stock": 0,
        "image": "https://images.pexels.com/photos/12569274/pexels-photo-12569274.jpeg?auto=compress&cs=tinysrgb&w=1000"
      },
      {
        "size": "M",
        "colour": "Rust",
        "hex": "#a84a31",
        "stock": 2,
        "image": "https://images.pexels.com/photos/12569274/pexels-photo-12569274.jpeg?auto=compress&cs=tinysrgb&w=1000"
      },
      {
        "size": "L",
        "colour": "Rust",
        "hex": "#a84a31",
        "stock": 3,
        "image": "https://images.pexels.com/photos/12569274/pexels-photo-12569274.jpeg?auto=compress&cs=tinysrgb&w=1000"
      }
    ]
  },
  {
    "id": "playday-hoodie",
    "name": "Playday hoodie",
    "category": "Kids",
    "price": 899,
    "description": "A casual hooded layer for everyday adventures, with a choice of green and lilac styles.",
    "variants": [
      {
        "size": "4–5 Y",
        "colour": "Green",
        "hex": "#667e58",
        "stock": 6,
        "image": "https://images.pexels.com/photos/1858058/pexels-photo-1858058.jpeg?auto=compress&cs=tinysrgb&w=1000"
      },
      {
        "size": "6–7 Y",
        "colour": "Green",
        "hex": "#667e58",
        "stock": 0,
        "image": "https://images.pexels.com/photos/1858058/pexels-photo-1858058.jpeg?auto=compress&cs=tinysrgb&w=1000"
      },
      {
        "size": "8–9 Y",
        "colour": "Green",
        "hex": "#667e58",
        "stock": 2,
        "image": "https://images.pexels.com/photos/1858058/pexels-photo-1858058.jpeg?auto=compress&cs=tinysrgb&w=1000"
      },
      {
        "size": "10–11 Y",
        "colour": "Green",
        "hex": "#667e58",
        "stock": 3,
        "image": "https://images.pexels.com/photos/1858058/pexels-photo-1858058.jpeg?auto=compress&cs=tinysrgb&w=1000"
      },
      {
        "size": "4–5 Y",
        "colour": "Lilac",
        "hex": "#a49bc3",
        "stock": 0,
        "image": "https://images.pexels.com/photos/35804457/pexels-photo-35804457.jpeg?auto=compress&cs=tinysrgb&w=1000"
      },
      {
        "size": "6–7 Y",
        "colour": "Lilac",
        "hex": "#a49bc3",
        "stock": 2,
        "image": "https://images.pexels.com/photos/35804457/pexels-photo-35804457.jpeg?auto=compress&cs=tinysrgb&w=1000"
      },
      {
        "size": "8–9 Y",
        "colour": "Lilac",
        "hex": "#a49bc3",
        "stock": 3,
        "image": "https://images.pexels.com/photos/35804457/pexels-photo-35804457.jpeg?auto=compress&cs=tinysrgb&w=1000"
      },
      {
        "size": "10–11 Y",
        "colour": "Lilac",
        "hex": "#a49bc3",
        "stock": 4,
        "image": "https://images.pexels.com/photos/35804457/pexels-photo-35804457.jpeg?auto=compress&cs=tinysrgb&w=1000"
      }
    ]
  },
  {
    "id": "weekend-joggers",
    "name": "Weekend casual pants",
    "category": "Kids",
    "price": 799,
    "description": "Relaxed everyday trousers for easy, comfortable styling.",
    "variants": [
      {
        "size": "4–5 Y",
        "colour": "Blue",
        "hex": "#48638a",
        "stock": 0,
        "image": "https://images.pexels.com/photos/6093535/pexels-photo-6093535.jpeg?auto=compress&cs=tinysrgb&w=1000"
      },
      {
        "size": "6–7 Y",
        "colour": "Blue",
        "hex": "#48638a",
        "stock": 2,
        "image": "https://images.pexels.com/photos/6093535/pexels-photo-6093535.jpeg?auto=compress&cs=tinysrgb&w=1000"
      },
      {
        "size": "8–9 Y",
        "colour": "Blue",
        "hex": "#48638a",
        "stock": 3,
        "image": "https://images.pexels.com/photos/6093535/pexels-photo-6093535.jpeg?auto=compress&cs=tinysrgb&w=1000"
      },
      {
        "size": "10–11 Y",
        "colour": "Blue",
        "hex": "#48638a",
        "stock": 4,
        "image": "https://images.pexels.com/photos/6093535/pexels-photo-6093535.jpeg?auto=compress&cs=tinysrgb&w=1000"
      },
      {
        "size": "4–5 Y",
        "colour": "Beige",
        "hex": "#c7b79d",
        "stock": 2,
        "image": "https://images.pexels.com/photos/8654764/pexels-photo-8654764.jpeg?auto=compress&cs=tinysrgb&w=1000"
      },
      {
        "size": "6–7 Y",
        "colour": "Beige",
        "hex": "#c7b79d",
        "stock": 3,
        "image": "https://images.pexels.com/photos/8654764/pexels-photo-8654764.jpeg?auto=compress&cs=tinysrgb&w=1000"
      },
      {
        "size": "8–9 Y",
        "colour": "Beige",
        "hex": "#c7b79d",
        "stock": 4,
        "image": "https://images.pexels.com/photos/8654764/pexels-photo-8654764.jpeg?auto=compress&cs=tinysrgb&w=1000"
      },
      {
        "size": "10–11 Y",
        "colour": "Beige",
        "hex": "#c7b79d",
        "stock": 5,
        "image": "https://images.pexels.com/photos/8654764/pexels-photo-8654764.jpeg?auto=compress&cs=tinysrgb&w=1000"
      }
    ]
  },
  {
    "id": "city-crossbody",
    "name": "City crossbody bag",
    "category": "Accessories",
    "price": 1299,
    "description": "A versatile crossbody bag with a clean silhouette and a shoulder strap for everyday styling.",
    "variants": [
      {
        "size": "One size",
        "colour": "Black",
        "hex": "#28292e",
        "stock": 2,
        "image": "https://images.pexels.com/photos/32498610/pexels-photo-32498610.jpeg?auto=compress&cs=tinysrgb&w=1000"
      },
      {
        "size": "One size",
        "colour": "Tan",
        "hex": "#aa7753",
        "stock": 3,
        "image": "https://images.pexels.com/photos/22432989/pexels-photo-22432989.jpeg?auto=compress&cs=tinysrgb&w=1000"
      }
    ]
  },
  {
    "id": "frame-sunglasses",
    "name": "Frame sunglasses",
    "category": "Accessories",
    "price": 599,
    "description": "Contemporary sunglasses with tinted lenses and a bold frame for a modern finishing touch.",
    "variants": [
      {
        "size": "One size",
        "colour": "Black",
        "hex": "#28292e",
        "stock": 0,
        "image": "https://images.pexels.com/photos/8360305/pexels-photo-8360305.jpeg?auto=compress&cs=tinysrgb&w=1000"
      },
      {
        "size": "One size",
        "colour": "Tortoise",
        "hex": "#80513b",
        "stock": 0,
        "image": "https://images.pexels.com/photos/29538708/pexels-photo-29538708.jpeg?auto=compress&cs=tinysrgb&w=1000"
      }
    ]
  }
];
export const priceLabel = (price: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(price);
export const inStock = (product: Product) => product.variants.some(variant => variant.stock > 0);
export function filterProducts(category: string, query: string) {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  return products.filter(product => (!category || product.category === category) && terms.every(term => [product.name, product.description, product.category, ...product.variants.map(variant => variant.colour)].join(' ').toLowerCase().includes(term)));
}
export function findVariant(product: Product, colour: string, size: string) {
  return product.variants.find(variant => variant.colour === colour && variant.size === size && variant.stock > 0);
}
