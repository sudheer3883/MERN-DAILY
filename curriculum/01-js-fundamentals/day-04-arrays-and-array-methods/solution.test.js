import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCartTotal,
  filterByCategory,
  applyCategoryDiscount,
  findItemById,
  validateMinimumQuantities,
  hasCategory,
  sortCartByPrice,
  groupBy,
  chunk,
  getCartAnalytics
} from './cartEngine.js';

const sampleCart = [
  { id: 1, name: 'Laptop', price: 1200, quantity: 1, category: 'Electronics' },
  { id: 2, name: 'Mouse', price: 25, quantity: 2, category: 'Electronics' },
  { id: 3, name: 'Desk', price: 300, quantity: 1, category: 'Furniture' },
  { id: 4, name: 'Chair', price: 150, quantity: 2, category: 'Furniture' },
  { id: 5, name: 'Notebook', price: 5, quantity: 5, category: 'Stationery' }
];

test('calculateCartTotal computes correct total price', () => {
  const total = calculateCartTotal(sampleCart);
  // (1200*1) + (25*2) + (300*1) + (150*2) + (5*5) = 1200 + 50 + 300 + 300 + 25 = 1875
  assert.equal(total, 1875);
});

test('filterByCategory filters items correctly case-insensitively', () => {
  const electronics = filterByCategory(sampleCart, 'electronics');
  assert.equal(electronics.length, 2);
  assert.equal(electronics[0].name, 'Laptop');
  assert.equal(electronics[1].name, 'Mouse');
});

test('applyCategoryDiscount applies discount without mutating original cart or items', () => {
  const originalLaptopPrice = sampleCart[0].price;
  const discounted = applyCategoryDiscount(sampleCart, 'Electronics', 10);

  // Check discount applied on electronics (1200 -> 1080, 25 -> 22.5)
  assert.equal(discounted[0].price, 1080);
  assert.equal(discounted[1].price, 22.50);

  // Check furniture untouched
  assert.equal(discounted[2].price, 300);

  // Verify original cart is unmutated
  assert.equal(sampleCart[0].price, originalLaptopPrice);
  assert.notStrictEqual(discounted, sampleCart);
});

test('findItemById finds item or returns undefined', () => {
  const item = findItemById(sampleCart, 3);
  assert.equal(item.name, 'Desk');

  const missing = findItemById(sampleCart, 999);
  assert.equal(missing, undefined);
});

test('validateMinimumQuantities checks quantities correctly', () => {
  assert.equal(validateMinimumQuantities(sampleCart, 1), true);
  assert.equal(validateMinimumQuantities(sampleCart, 2), false);
});

test('hasCategory detects category presence', () => {
  assert.equal(hasCategory(sampleCart, 'Furniture'), true);
  assert.equal(hasCategory(sampleCart, 'Groceries'), false);
});

test('sortCartByPrice sorts ascending and descending immutably', () => {
  const sortedAsc = sortCartByPrice(sampleCart, 'asc');
  assert.equal(sortedAsc[0].price, 5);
  assert.equal(sortedAsc[sortedAsc.length - 1].price, 1200);

  const sortedDesc = sortCartByPrice(sampleCart, 'desc');
  assert.equal(sortedDesc[0].price, 1200);
  assert.equal(sortedDesc[sortedDesc.length - 1].price, 5);

  // Original array remains intact in order
  assert.equal(sampleCart[0].id, 1);
});

test('groupBy groups items by category', () => {
  const grouped = groupBy(sampleCart);
  assert.equal(Object.keys(grouped).length, 3);
  assert.equal(grouped.Electronics.length, 2);
  assert.equal(grouped.Furniture.length, 2);
  assert.equal(grouped.Stationery.length, 1);
});

test('chunk splits array into correct chunk sizes', () => {
  const items = [1, 2, 3, 4, 5];
  const chunked = chunk(items, 2);
  assert.deepEqual(chunked, [[1, 2], [3, 4], [5]]);

  assert.throws(() => chunk(items, 0), /positive integer/);
});

test('getCartAnalytics generates complete analytics report', () => {
  const analytics = getCartAnalytics(sampleCart);
  assert.equal(analytics.totalItems, 1 + 2 + 1 + 2 + 5); // 11
  assert.equal(analytics.totalPrice, 1875);
  assert.equal(analytics.averagePrice, 375); // 1875 / 5
  assert.equal(analytics.mostExpensiveItem.name, 'Laptop');
  assert.equal(analytics.categoryBreakdown['Electronics'], 1250);
});

test('immutability guard: input arrays are never mutated across all functions', () => {
  const testArray = [
    { id: 10, name: 'A', price: 10, quantity: 1, category: 'X' },
    { id: 20, name: 'B', price: 20, quantity: 2, category: 'Y' }
  ];
  const snapshot = JSON.stringify(testArray);

  calculateCartTotal(testArray);
  filterByCategory(testArray, 'X');
  applyCategoryDiscount(testArray, 'X', 50);
  findItemById(testArray, 10);
  validateMinimumQuantities(testArray, 1);
  hasCategory(testArray, 'Y');
  sortCartByPrice(testArray, 'desc');
  groupBy(testArray);
  chunk(testArray, 1);
  getCartAnalytics(testArray);

  assert.equal(JSON.stringify(testArray), snapshot, 'Input array was mutated by one of the methods!');
});
