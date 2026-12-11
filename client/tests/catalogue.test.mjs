import test from 'node:test';
import assert from 'node:assert/strict';
import { categories, products, filterProducts, findVariant, inStock } from '../src/data/catalogue.ts';
test('all four categories contain sample products', () => {
  assert.equal(products.length, 8);
  assert.equal(new Set(products.map(p => p.id)).size, products.length);
  for (const category of categories) assert.equal(filterProducts(category, '').length, 2);
});
test('search and category filtering work together', () => {
  assert.equal(filterProducts('Men', 'COTTON')[0]?.id, 'essential-tee');
  assert.equal(filterProducts('Women', 'cotton').length, 0);
  assert.equal(filterProducts('', '  city bag  ')[0]?.id, 'city-crossbody');
  assert.equal(filterProducts('', 'missing product').length, 0);
});
test('only in-stock colour and size combinations can be selected', () => {
  for (const product of products) {
    for (const variant of product.variants) {
      assert.equal(Boolean(findVariant(product, variant.colour, variant.size)), variant.stock > 0);
    }
    assert.equal(findVariant(product, 'invalid colour', 'invalid size'), undefined);
  }
  assert.equal(inStock(products.find(p => p.id === 'frame-sunglasses')), false);
});
