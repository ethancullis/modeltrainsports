/*
 * ModelTrain Sports simulator core.
 *
 * Educational demo: independent Poisson scoring for hockey regulation time,
 * driven by manually entered expected goals. Not a trained model, no live data,
 * and no overtime or shootout. Pure functions only (no DOM) so they can be
 * unit-tested under Node with a seeded random number generator.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.ModelTrainSim = api;
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const MIN_XG = 0;
  const MAX_XG = 15;
  const DEFAULT_TRIALS = 10000;

  /** Seeded PRNG (mulberry32). Returns a function producing floats in [0, 1). */
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /** True when x is a finite number inside the supported expected-goal range. */
  function isValidXg(x) {
    return typeof x === 'number' && Number.isFinite(x) && x >= MIN_XG && x <= MAX_XG;
  }

  /** Draw one Poisson(lambda) count (Knuth). Adequate for lambda <= 15. */
  function samplePoisson(lambda, rng) {
    if (lambda === 0) return 0;
    const limit = Math.exp(-lambda);
    let k = 0;
    let p = 1;
    do {
      k++;
      p *= rng();
    } while (p > limit);
    return k - 1;
  }

  /** Poisson probability mass function, computed iteratively for stability. */
  function poissonPmf(lambda, maxGoals) {
    const pmf = new Array(maxGoals + 1);
    pmf[0] = Math.exp(-lambda);
    for (let k = 1; k <= maxGoals; k++) pmf[k] = (pmf[k - 1] * lambda) / k;
    return pmf;
  }

  /**
   * Exact regulation outcome probabilities under independent Poisson scoring.
   * Truncates each team at maxGoals; the truncated tail is < 1e-12 for xG <= 15.
   * Returns { home, tie, away }, which sum to 1 within floating-point tolerance.
   */
  function exactRegulation(homeXg, awayXg, maxGoals) {
    if (!isValidXg(homeXg) || !isValidXg(awayXg)) throw new RangeError('Expected goals must be between 0 and 15.');
    const n = maxGoals || 60;
    const h = poissonPmf(homeXg, n);
    const a = poissonPmf(awayXg, n);
    let home = 0;
    let tie = 0;
    let away = 0;
    for (let i = 0; i <= n; i++) {
      for (let j = 0; j <= n; j++) {
        const p = h[i] * a[j];
        if (i > j) home += p;
        else if (i < j) away += p;
        else tie += p;
      }
    }
    const total = home + tie + away;
    return { home: home / total, tie: tie / total, away: away / total };
  }

  /**
   * Monte Carlo simulation of regulation outcomes.
   * Returns counts and shares: { trials, home, tie, away, shares: { home, tie, away } }.
   */
  function simulateRegulation(homeXg, awayXg, trials, rng) {
    if (!isValidXg(homeXg) || !isValidXg(awayXg)) throw new RangeError('Expected goals must be between 0 and 15.');
    const n = trials || DEFAULT_TRIALS;
    const random = rng || Math.random;
    let home = 0;
    let tie = 0;
    let away = 0;
    for (let i = 0; i < n; i++) {
      const x = samplePoisson(homeXg, random);
      const y = samplePoisson(awayXg, random);
      if (x > y) home++;
      else if (x < y) away++;
      else tie++;
    }
    return { trials: n, home, tie, away, shares: { home: home / n, tie: tie / n, away: away / n } };
  }

  /** Format a probability (0..1) as a percentage with one decimal place. */
  function formatPercent(p) {
    return (p * 100).toFixed(1) + '%';
  }

  return {
    MIN_XG,
    MAX_XG,
    DEFAULT_TRIALS,
    mulberry32,
    isValidXg,
    samplePoisson,
    poissonPmf,
    exactRegulation,
    simulateRegulation,
    formatPercent,
  };
});
