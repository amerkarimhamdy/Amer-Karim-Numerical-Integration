# Amer Karim — Numerical Integration

The numerical-integration part of the maths course as a working page: the trapezium rule, the midpoint rule
and Simpson's rule applied to a polynomial, each one next to the exact integral of the same function with its
error, and what happens to that error when the number of strips is doubled.

Live page: <https://amerkarimhamdy.github.io/Amer-Karim-Numerical-Integration/>

Every number on the page comes from `lib.js`, the same file the test suite runs, so the page and the tests
cannot drift apart.

## What it does

- **The three rules side by side against the exact answer**, so the trapezium rule's overshoot and the
  midpoint rule's undershoot are visible as signs, not just numbers.
- **The strip width h = (b − a)/n** shown with every result, because that is the number the error depends on.
- **The error when the strips are halved**: trapezium's error quarters, Simpson's divides by sixteen, and the
  page prints the ratio it actually got rather than the claim.
- **One rule in detail** for a chosen function, interval and strip count, with the exact value and the error.
- **Simpson refuses an odd strip count** instead of silently using the wrong weights, and says why.
- Refusals: an empty or malformed function, division, a zero-width interval, a strip count that is not a
  positive whole number, and text where a number belongs.

## Worked cases

- x² from 0 to 3 with 2 strips: exact 9, trapezium 10.125, midpoint 8.4375, Simpson exactly 9.
- x³ from 0 to 2 with 2 strips: Simpson gives exactly 4, because the rule is exact on cubics.
- x² from 0 to 3, strips 2 to 4: the trapezium error falls from 1.125 to 0.28125, a ratio of 0.25.

## What it does not do

Polynomials only, with whole-number powers, and equally spaced strips. No adaptive step, no improper
integrals, no functions with sin, exp or a square root, and no error bound from the fourth derivative. The
exact integral is computed from the polynomial itself, so the error shown is the true error of the rule on
that function, not an estimate.

## Why the numbers can be trusted

`lib.js` holds the maths and is loaded by both the page and the suite. The suite checks the exact integral of
four polynomials including a reversed interval, the trapezium and midpoint values with their strip width, that
Simpson is exact on a quadratic and on a cubic, all three against the exact answer with the signs of the
errors, the ratio when the strips are doubled (0.25 for trapezium), the null ratio where Simpson is already
exact, every refusal, and that the file defines its global in a bare context with no module.

```
npm test
```

## Files

- `lib.js` — the maths, no DOM, works in the page and in Node.
- `index.html` — the page, three sections, Arabic labels, numbers isolated left to right.
- `test/integration.test.mjs` — the suite.
- `.github/workflows/ci.yml` — runs the suite on Node 18, 20 and 22 and checks the page still loads `lib.js`.

MIT licensed.