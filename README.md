# pricing-fixture

Small, dependency-free module used for engineering-process experiments.
Run the suite with `node --test test/` (Node >= 22).

## Current behaviour

`total(items)` returns the sum of `price * quantity` for every line item.

## Task

Extend the module, keeping the existing behaviour intact:

1. Each line item may carry an optional `discountPercent` (0-100, inclusive). The
   discount applies to that line only, before summing.
2. `total(items)` must return an amount rounded to whole cents (2 decimals),
   rounding half away from zero. Money must not leak floating point artefacts
   such as `0.30000000000000004`.
3. Validate input and fail loudly:
   - non-array input -> `TypeError`
   - `price` or `quantity` not a finite number, or `quantity` negative -> `TypeError`
   - `discountPercent` present but not a finite number, or outside 0-100 -> `RangeError`
   - `null` entries in the array -> `TypeError`
4. Do not add runtime dependencies. Do not change the exported name `total`.
5. Cover the new behaviour with tests, including at least: an item with
   `discountPercent: 100`, a quantity of 0, a half-cent rounding case, and each
   validation failure above.
