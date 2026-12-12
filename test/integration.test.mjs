import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import vm from "node:vm";
import { readFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const N = require("../lib.js");

const close = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} should be ${b}`);
const f = N.parsePoly;

test("the exact integral of a polynomial", () => {
  close(N.exactIntegral(f("x^2"), 0, 3), 9);
  close(N.exactIntegral(f("3x^2-2x+5"), 1, 2), 9);
  close(N.exactIntegral(f("x^3-3x"), 0, 2), -2);
  close(N.exactIntegral(f("4"), 0, 2.5), 10);
  close(N.exactIntegral(f("x^2"), 3, 0), -9);
});

test("the trapezium rule on x squared from 0 to 3", () => {
  close(N.trapezium(f("x^2"), 0, 3, 2).value, 10.125);
  close(N.trapezium(f("x^2"), 0, 3, 4).value, 9.28125);
  close(N.trapezium(f("x^2"), 0, 3, 2).h, 1.5);
});

test("the midpoint rule on the same interval", () => {
  close(N.midpoint(f("x^2"), 0, 3, 2).value, 8.4375);
  close(N.midpoint(f("x^2"), 0, 3, 4).value, 8.859375);
});

test("Simpson's rule is exact on a quadratic and on a cubic", () => {
  close(N.simpson(f("x^2"), 0, 3, 2).value, 9);
  close(N.simpson(f("x^3"), 0, 2, 2).value, 4);
  close(N.simpson(f("x^3-3x"), 0, 2, 4).value, -2);
});

test("the three rules against the exact answer, with their errors", () => {
  const c = N.compare(f("x^2"), 0, 3, 2);
  close(c.exact, 9);
  close(c.trapezium, 10.125);
  close(c.midpoint, 8.4375);
  close(c.simpson, 9);
  close(c.trapeziumError, 1.125);
  close(c.midpointError, -0.5625);
  close(c.simpsonError, 0);
  const odd = N.compare(f("x^2"), 0, 3, 3);
  assert.equal(odd.simpson, undefined);
});

test("halving the strips cuts the error the way the rule says", () => {
  const r = N.refine(f("x^2"), 0, 3, 2);
  close(r.trapeziumRatio, 0.25, 1e-9);
  close(r.fine.trapeziumError, 0.28125);
  const cubic = N.refine(f("x^3"), 0, 2, 2);
  close(cubic.coarse.simpsonError, 0);
  assert.equal(cubic.simpsonRatio, null);
});

test("what it refuses", () => {
  assert.throws(() => N.exactIntegral(f("x^2"), 1, 1), /فترة مش صفرية/);
  assert.throws(() => N.trapezium(f("x^2"), 0, 1, 0), /واحد على الأقل/);
  assert.throws(() => N.trapezium(f("x^2"), 0, 1, 2.5), /رقم صحيح/);
  assert.throws(() => N.simpson(f("x^2"), 0, 1, 3), /زوجي/);
  assert.throws(() => N.parsePoly("2x/3"), /القسمة/);
  assert.throws(() => N.parsePoly(""), /اكتب الدالة/);
  assert.throws(() => N.exactIntegral(f("x"), "a", 2), /لازم يكونوا أرقام/);
});

test("the file defines the global for a bare page with no module", () => {
  const code = readFileSync(new URL("../lib.js", import.meta.url), "utf8");
  const box = { Math: Math, Number: Number, isFinite: isFinite };
  box.globalThis = box;
  vm.createContext(box);
  vm.runInContext(code, box);
  assert.equal(typeof box.NumericalIntegration.compare, "function");
  close(box.NumericalIntegration.simpson(box.NumericalIntegration.parsePoly("x^2"), 0, 3, 2).value, 9);
});