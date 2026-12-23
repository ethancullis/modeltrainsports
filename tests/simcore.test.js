// Run from the repository root with: node --test
// Uses only Node's built-in test runner; no dependencies.
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const Sim = require('../public/simcore.js');

const near = (a, b, tol) => Math.abs(a - b) <= tol;

test('seeded PRNG is deterministic and in [0, 1)', () => {
  const a = Sim.mulberry32(42);
  const b = Sim.mulberry32(42);
  for (let i = 0; i < 1000; i++) {
    const x = a();
    assert.equal(x, b());
    assert.ok(x >= 0 && x < 1);
  }
});

test('input validation accepts 0..15 and rejects everything else', () => {
  for (const ok of [0, 0.1, 3.4, 15]) assert.ok(Sim.isValidXg(ok), String(ok));
  for (const bad of [-0.1, 15.1, NaN, Infinity, '3', null, undefined]) assert.ok(!Sim.isValidXg(bad), String(bad));
  assert.throws(() => Sim.exactRegulation(-1, 2), RangeError);
  assert.throws(() => Sim.simulateRegulation(2, 16, 10), RangeError);
});

test('exact probabilities sum to 1 across the input range', () => {
  for (const h of [0, 0.5, 2.6, 3.4, 7, 15]) {
    for (const a of [0, 0.5, 2.6, 3.4, 7, 15]) {
      const r = Sim.exactRegulation(h, a);
      assert.ok(near(r.home + r.tie + r.away, 1, 1e-9), `${h} vs ${a}`);
    }
  }
});

test('exact probabilities match known values', () => {
  // Both teams score zero: always tied after regulation.
  assert.deepEqual(Sim.exactRegulation(0, 0), { home: 0, tie: 1, away: 0 });
  // One side zero: P(home win) = 1 - e^-lambda, P(tie) = e^-lambda.
  const r = Sim.exactRegulation(2, 0);
  assert.ok(near(r.tie, Math.exp(-2), 1e-12));
  assert.ok(near(r.home, 1 - Math.exp(-2), 1e-12));
  assert.equal(r.away, 0);
  // Symmetry: equal inputs give equal win probabilities.
  const s = Sim.exactRegulation(3, 3);
  assert.ok(near(s.home, s.away, 1e-12));
  // Site defaults (3.4 vs 2.6), independently computed: 54.62% / 15.87% / 29.50%.
  const d = Sim.exactRegulation(3.4, 2.6);
  assert.ok(near(d.home, 0.546244, 1e-5));
  assert.ok(near(d.tie, 0.158711, 1e-5));
  assert.ok(near(d.away, 0.295045, 1e-5));
});

test('Poisson sampler returns 0 for lambda 0 and has the right mean', () => {
  const rng = Sim.mulberry32(7);
  for (let i = 0; i < 100; i++) assert.equal(Sim.samplePoisson(0, rng), 0);
  for (const lambda of [0.5, 3.4, 15]) {
    const n = 50000;
    let sum = 0;
    for (let i = 0; i < n; i++) sum += Sim.samplePoisson(lambda, rng);
    const se = Math.sqrt(lambda / n);
    assert.ok(near(sum / n, lambda, 5 * se), `lambda ${lambda}: mean ${sum / n}`);
  }
});

test('seeded simulation is reproducible and agrees with the exact result', () => {
  const run1 = Sim.simulateRegulation(3.4, 2.6, 10000, Sim.mulberry32(2026));
  const run2 = Sim.simulateRegulation(3.4, 2.6, 10000, Sim.mulberry32(2026));
  assert.deepEqual(run1, run2);
  assert.equal(run1.home + run1.tie + run1.away, 10000);

  const big = Sim.simulateRegulation(3.4, 2.6, 200000, Sim.mulberry32(1));
  const exact = Sim.exactRegulation(3.4, 2.6);
  for (const k of ['home', 'tie', 'away']) {
    const se = Math.sqrt((exact[k] * (1 - exact[k])) / big.trials);
    assert.ok(near(big.shares[k], exact[k], 5 * se), `${k}: ${big.shares[k]} vs ${exact[k]}`);
  }
});

test('boundary inputs: zero goals and the 15 xG cap', () => {
  const zero = Sim.simulateRegulation(0, 0, 1000, Sim.mulberry32(3));
  assert.equal(zero.tie, 1000);
  const cap = Sim.simulateRegulation(15, 0, 1000, Sim.mulberry32(4));
  assert.equal(cap.away, 0);
  assert.ok(cap.home >= 999);
});

test('percent formatting uses one decimal place', () => {
  assert.equal(Sim.formatPercent(0.546244), '54.6%');
  assert.equal(Sim.formatPercent(0), '0.0%');
  assert.equal(Sim.formatPercent(1), '100.0%');
});
