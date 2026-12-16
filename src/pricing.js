/**
 * Pricing fixture.
 * Behaviour contract lives in README.md and is exercised by test/pricing.test.js.
 */

/**
 * Convert a finite number's shortest decimal representation to an exact
 * integer coefficient and a base-10 scale: value === coefficient / 10^scale.
 * @param {number} value
 * @returns {{coefficient: bigint, scale: number}}
 */
function toDecimal(value) {
  const match = /^(-?)(\d+)(?:\.(\d+))?(?:e([+-]?\d+))?$/i.exec(String(value));
  const sign = match[1] === '-' ? -1n : 1n;
  const fraction = match[3] ?? '';
  const exponent = Number(match[4] ?? 0) - fraction.length;
  const digits = sign * BigInt(match[2] + fraction);
  if (exponent >= 0) {
    return { coefficient: digits * 10n ** BigInt(exponent), scale: 0 };
  }
  return { coefficient: digits, scale: -exponent };
}

/**
 * Validate one line item, failing loudly as described in README.md.
 * @param {unknown} item
 * @param {number} index
 */
function validateItem(item, index) {
  if (item === null || typeof item !== 'object') {
    throw new TypeError(`items[${index}] must be an object`);
  }

  const { price, quantity } = item;
  if (typeof price !== 'number' || !Number.isFinite(price)) {
    throw new TypeError(`items[${index}].price must be a finite number`);
  }
  if (
    typeof quantity !== 'number' ||
    !Number.isFinite(quantity) ||
    quantity < 0
  ) {
    throw new TypeError(
      `items[${index}].quantity must be a non-negative finite number`,
    );
  }

  const discountPercent = item.discountPercent;
  if (discountPercent !== undefined) {
    if (
      typeof discountPercent !== 'number' ||
      !Number.isFinite(discountPercent) ||
      discountPercent < 0 ||
      discountPercent > 100
    ) {
      throw new RangeError(
        `items[${index}].discountPercent must be a finite number between 0 and 100`,
      );
    }
  }
}

/**
 * Round an exact decimal value (coefficient / 10^scale) to whole cents,
 * using half-away-from-zero rounding, and return it as integer cents.
 * @param {bigint} coefficient
 * @param {number} scale
 * @returns {bigint}
 */
function roundToCents(coefficient, scale) {
  if (scale <= 2) {
    return coefficient * 10n ** BigInt(2 - scale);
  }

  const denominator = 10n ** BigInt(scale - 2);
  const negative = coefficient < 0n;
  const abs = negative ? -coefficient : coefficient;
  let cents = abs / denominator;
  const remainder = abs % denominator;
  if (remainder * 2n >= denominator) {
    cents += 1n;
  }
  return negative ? -cents : cents;
}

/**
 * Sum of price * quantity for every line item, with optional per-line
 * discountPercent, rounded to whole cents (half away from zero).
 * @param {Array<{price: number, quantity: number, discountPercent?: number}>} items
 * @returns {number}
 */
export function total(items) {
  if (!Array.isArray(items)) {
    throw new TypeError('items must be an array');
  }

  /** @type {Array<{coefficient: bigint, scale: number}>} */
  const lines = [];
  let maxScale = 0;

  items.forEach((item, index) => {
    validateItem(item, index);

    const price = toDecimal(item.price);
    const quantity = toDecimal(item.quantity);

    let discountCoefficient = 1n;
    let discountScale = 0;
    if (item.discountPercent !== undefined) {
      const discount = toDecimal(item.discountPercent);
      // (100 - discountPercent) / 100, expressed exactly in base 10.
      discountCoefficient =
        100n * 10n ** BigInt(discount.scale) - discount.coefficient;
      discountScale = discount.scale + 2;
    }

    const scale = price.scale + quantity.scale + discountScale;
    const coefficient =
      price.coefficient * quantity.coefficient * discountCoefficient;
    lines.push({ coefficient, scale });
    if (scale > maxScale) {
      maxScale = scale;
    }
  });

  let sum = 0n;
  for (const line of lines) {
    sum += line.coefficient * 10n ** BigInt(maxScale - line.scale);
  }

  const cents = roundToCents(sum, maxScale);
  return Number(cents) / 100;
}
