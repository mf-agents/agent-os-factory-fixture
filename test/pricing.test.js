import test from 'node:test';
import assert from 'node:assert/strict';
import { total } from '../src/pricing.js';

test('total sums price * quantity across items', () => {
  assert.equal(total([{ price: 10, quantity: 2 }, { price: 2.5, quantity: 4 }]), 30);
});

test('total is zero for an empty cart', () => {
  assert.equal(total([]), 0);
});

test('discountPercent applies only to its own line before summing', () => {
  assert.equal(
    total([
      { price: 100, quantity: 2, discountPercent: 50 },
      { price: 10, quantity: 1 },
    ]),
    110,
  );
});

test('discountPercent 100 makes the line free', () => {
  assert.equal(total([{ price: 50, quantity: 3, discountPercent: 100 }]), 0);
});

test('discountPercent 0 keeps the line unchanged', () => {
  assert.equal(total([{ price: 7.5, quantity: 2, discountPercent: 0 }]), 15);
});

test('quantity of 0 contributes nothing', () => {
  assert.equal(total([{ price: 10, quantity: 0 }, { price: 2.5, quantity: 2 }]), 5);
});

test('rounds half away from zero to whole cents', () => {
  assert.equal(total([{ price: 0.005, quantity: 1 }]), 0.01);
  assert.equal(total([{ price: 1.005, quantity: 1 }]), 1.01);
  assert.equal(total([{ price: 2.675, quantity: 1 }]), 2.68);
  assert.equal(total([{ price: -0.005, quantity: 1 }]), -0.01);
});

test('rounds below half a cent down', () => {
  assert.equal(total([{ price: 0.004, quantity: 1 }]), 0);
});

test('rounds the discounted line amount half away from zero', () => {
  assert.equal(total([{ price: 0.01, quantity: 1, discountPercent: 50 }]), 0.01);
});

test('does not leak floating point artefacts', () => {
  assert.equal(total([{ price: 0.1, quantity: 3 }]), 0.3);
  assert.equal(
    total([
      { price: 0.1, quantity: 1 },
      { price: 0.2, quantity: 1 },
    ]),
    0.3,
  );
  assert.equal(total([{ price: 19.99, quantity: 3 }]), 59.97);
});

test('rejects non-array input with TypeError', () => {
  for (const input of [null, undefined, 'items', 42, {}, new Set()]) {
    assert.throws(() => total(input), TypeError);
  }
});

test('rejects invalid price with TypeError', () => {
  for (const price of [NaN, Infinity, -Infinity, '10', null, undefined]) {
    assert.throws(() => total([{ price, quantity: 1 }]), TypeError);
  }
});

test('rejects invalid quantity with TypeError', () => {
  for (const quantity of [NaN, Infinity, -Infinity, -1, -0.5, '2', null, undefined]) {
    assert.throws(() => total([{ price: 1, quantity }]), TypeError);
  }
});

test('rejects invalid discountPercent with RangeError', () => {
  for (const discountPercent of [NaN, Infinity, -Infinity, -1, 100.01, 101, '10', null]) {
    assert.throws(
      () => total([{ price: 1, quantity: 1, discountPercent }]),
      RangeError,
    );
  }
});

test('rejects null entries with TypeError', () => {
  assert.throws(() => total([null]), TypeError);
  assert.throws(() => total([{ price: 1, quantity: 1 }, null]), TypeError);
});
