import test from 'node:test';
import assert from 'node:assert/strict';
import { products } from '../src/data/catalogue.ts';
import { addToCart, cartKey, cartTotals, changeQuantity, removeFromCart, sanitizeCart } from '../src/data/cart.ts';
const product = products.find(p => p.id === 'city-crossbody');
const available = product.variants.find(v => v.stock > 0);
const selection = { productId: product.id, colour: available.colour, size: available.size };
test('adds and combines identical variants, without merging different colours', () => {
  const items = addToCart(addToCart([], selection), selection);
  assert.equal(items.length, 1);
  assert.equal(items[0].quantity, 2);
  const other = product.variants.find(v => v.colour !== available.colour && v.stock > 0);
  const distinct = addToCart(items, { ...selection, colour: other.colour });
  assert.equal(distinct.length, 2);
  assert.deepEqual(cartTotals(distinct), { count: 3, subtotal: product.price * 3 });
});
test('rejects invalid, sold-out and over-stock selections', () => {
  let items = [];
  for (let n = 0; n < available.stock; n++) items = addToCart(items, selection);
  assert.equal(addToCart(items, selection), null);
  assert.equal(changeQuantity(items, cartKey(selection), available.stock + 1), null);
  assert.equal(changeQuantity(items, cartKey(selection), 0), null);
  assert.equal(changeQuantity(items, cartKey(selection), 1.5), null);
  assert.equal(addToCart([], { ...selection, size: 'invalid' }), null);
  const sold = products.find(p => p.id === 'frame-sunglasses');
  assert.equal(addToCart([], { productId: sold.id, colour: sold.variants[0].colour, size: sold.variants[0].size }), null);
});
test('quantity updates and removal calculate accurate totals', () => {
  const items = changeQuantity(addToCart([], selection), cartKey(selection), 2);
  assert.deepEqual(cartTotals(items), { count: 2, subtotal: 2 * product.price });
  assert.deepEqual(cartTotals(removeFromCart(items, cartKey(selection))), { count: 0, subtotal: 0 });
});
test('storage restoration validates and clamps invalid quantities', () => {
  const stored = [{ ...selection, quantity: 999, price: 1 }, { ...selection, quantity: 2 }, { ...selection, quantity: -1 }, { ...selection, productId: 'invalid', quantity: 2 }, null];
  const restored = sanitizeCart(JSON.parse(JSON.stringify(stored)));
  assert.deepEqual(restored, [{ ...selection, quantity: available.stock }]);
  assert.deepEqual(cartTotals(restored), { count: available.stock, subtotal: product.price * available.stock });
  assert.deepEqual(sanitizeCart({}), []);
});
