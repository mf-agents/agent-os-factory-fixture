import test from 'node:test';
import assert from 'node:assert/strict';
import { total } from '../src/pricing.js';

test('total sums price * quantity across items', () => {
  assert.equal(total([{ price: 10, quantity: 2 }, { price: 2.5, quantity: 4 }]), 30);
});

test('total is zero for an empty cart', () => {
  assert.equal(total([]), 0);
});
