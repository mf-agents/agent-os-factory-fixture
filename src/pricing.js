/**
 * Pricing fixture.
 * Behaviour contract lives in README.md and is exercised by test/pricing.test.js.
 */

/**
 * Sum of price * quantity for every line item.
 * @param {Array<{price: number, quantity: number}>} items
 * @returns {number}
 */
export function total(items) {
  let sum = 0;
  for (const item of items) {
    sum += item.price * item.quantity;
  }
  return sum;
}
