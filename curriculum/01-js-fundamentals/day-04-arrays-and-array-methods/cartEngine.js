import assert from 'node:assert/strict';

/**
 * Day 04: Arrays and Array Methods - E-commerce Cart & Analytics Engine
 * 
 * Demonstrates:
 * - Immutable array operations (map, filter, reduce, find, some, every, flatMap, slice)
 * - Safe sorting and immutable array transformations
 * - Advanced data aggregation pipelines using reduce
 * - Custom utility methods: groupBy, chunk, unique
 */

/**
 * Calculates total price of cart items (quantity * price).
 * Ensures input array is not mutated.
 * @param {Array} cart - Array of cart items { id, name, price, quantity, category }
 * @returns {number} Total cart value
 */
export function calculateCartTotal(cart) {
  assertArray(cart);
  return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

/**
 * Filters items by category without mutating the original cart.
 * @param {Array} cart - Array of cart items
 * @param {string} category - Category to filter by
 * @returns {Array} New filtered array
 */
export function filterByCategory(cart, category) {
  assertArray(cart);
  return cart.filter(item => item.category.toLowerCase() === category.toLowerCase());
}

/**
 * Applies a discount percentage to products in a specific category.
 * Returns a brand new array with cloned items (zero mutation on original items/array).
 * @param {Array} cart - Array of cart items
 * @param {string} category - Category to discount
 * @param {number} discountPercent - Percentage discount (e.g., 20 for 20%)
 * @returns {Array} New cart array with updated item prices
 */
export function applyCategoryDiscount(cart, category, discountPercent) {
  assertArray(cart);
  if (discountPercent < 0 || discountPercent > 100) {
    throw new Error('Discount percentage must be between 0 and 100');
  }

  return cart.map(item => {
    if (item.category.toLowerCase() === category.toLowerCase()) {
      const discountedPrice = Number((item.price * (1 - discountPercent / 100)).toFixed(2));
      return { ...item, price: discountedPrice };
    }
    return { ...item };
  });
}

/**
 * Finds a specific product by id in the cart.
 * @param {Array} cart - Array of cart items
 * @param {number|string} id - Product id
 * @returns {Object|undefined} Found item or undefined
 */
export function findItemById(cart, id) {
  assertArray(cart);
  return cart.find(item => item.id === id);
}

/**
 * Checks if all items in the cart meet a minimum stock/quantity threshold.
 * @param {Array} cart - Array of cart items
 * @param {number} minQty - Minimum quantity required per item
 * @returns {boolean} True if every item meets or exceeds minQty
 */
export function validateMinimumQuantities(cart, minQty) {
  assertArray(cart);
  if (cart.length === 0) return true;
  return cart.every(item => item.quantity >= minQty);
}

/**
 * Checks if any item in the cart belongs to a given category.
 * @param {Array} cart - Array of cart items
 * @param {string} category - Category to check
 * @returns {boolean} True if at least one item matches
 */
export function hasCategory(cart, category) {
  assertArray(cart);
  return cart.some(item => item.category.toLowerCase() === category.toLowerCase());
}

/**
 * Sorts cart items by price in ascending or descending order.
 * Uses immutable approach (`toSorted` if available or fallback to `slice().sort()`).
 * @param {Array} cart - Array of cart items
 * @param {string} direction - 'asc' or 'desc'
 * @returns {Array} New sorted array
 */
export function sortCartByPrice(cart, direction = 'asc') {
  assertArray(cart);
  const cloned = cart.map(item => ({ ...item }));
  return cloned.sort((a, b) => {
    return direction === 'desc' ? b.price - a.price : a.price - b.price;
  });
}

/**
 * Groups cart items by category using `reduce`.
 * @param {Array} cart - Array of cart items
 * @returns {Object} Dictionary where keys are categories and values are arrays of items
 */
export function groupBy(cart) {
  assertArray(cart);
  return cart.reduce((acc, item) => {
    const cat = item.category;
    if (!acc[cat]) {
      acc[cat] = [];
    }
    acc[cat].push({ ...item });
    return acc;
  }, {});
}

/**
 * Splits an array into chunks of a specified size.
 * @param {Array} array - Input array
 * @param {number} size - Chunk size (must be > 0)
 * @returns {Array<Array>} Array of chunked arrays
 */
export function chunk(array, size) {
  assertArray(array);
  if (size <= 0 || !Number.isInteger(size)) {
    throw new Error('Chunk size must be a positive integer');
  }

  return array.reduce((chunks, item, index) => {
    const chunkIndex = Math.floor(index / size);
    if (!chunks[chunkIndex]) {
      chunks[chunkIndex] = [];
    }
    chunks[chunkIndex].push(
      typeof item === 'object' && item !== null ? { ...item } : item
    );
    return chunks;
  }, []);
}

/**
 * Generates an analytics summary report for the cart.
 * @param {Array} cart - Array of cart items
 * @returns {Object} Summary containing totalItems, totalPrice, averagePrice, categoryBreakdown, mostExpensiveItem
 */
export function getCartAnalytics(cart) {
  assertArray(cart);

  if (cart.length === 0) {
    return {
      totalItems: 0,
      totalPrice: 0,
      averagePrice: 0,
      categoryBreakdown: {},
      mostExpensiveItem: null
    };
  }

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = calculateCartTotal(cart);
  const averagePrice = Number((totalPrice / cart.length).toFixed(2));

  const categoryBreakdown = cart.reduce((acc, item) => {
    acc[item.category] = (acc[item.category] || 0) + (item.price * item.quantity);
    return acc;
  }, {});

  const sortedByPrice = sortCartByPrice(cart, 'desc');
  const mostExpensiveItem = { ...sortedByPrice[0] };

  return {
    totalItems,
    totalPrice,
    averagePrice,
    categoryBreakdown,
    mostExpensiveItem
  };
}

/**
 * Helper to validate array input.
 */
function assertArray(arr) {
  if (!Array.isArray(arr)) {
    throw new TypeError('Expected an array input');
  }
}
