const { test } = require('node:test');
const assert = require('node:assert/strict');
const { paretoCostScale } = require('../components/charts/pareto-cost-scale.ts');

test('cost uses equal spacing for equal ratios and keeps outliers in view', () => {
  const { ticks, scale } = paretoCostScale([15, 100, 1000, 16493], 880);
  assert.ok(scale(15) > 0 && scale(16493) < 880);
  assert.ok(Math.abs((scale(1000) - scale(100)) - (scale(10000) - scale(1000))) < 1e-8);
  assert.ok(ticks.includes(1000) && ticks.includes(20000));
});

test('a single filtered price stays centered with readable ticks', () => {
  const { ticks, scale } = paretoCostScale([350], 368);
  assert.equal(scale(350), 184);
  assert.ok(ticks.length >= 2);
});

test('small screens use fewer ticks without changing the domain', () => {
  const costs = [15, 16493];
  const narrow = paretoCostScale(costs, 368);
  const wide = paretoCostScale(costs, 880);
  assert.ok(narrow.ticks.length < wide.ticks.length);
  assert.ok(Math.abs(narrow.scale(100) / 368 - wide.scale(100) / 880) < 1e-8);
});

test('server and client produce identical SVG positions despite log10 rounding', (t) => {
  const costs = [15.47, 349.16, 1987.33, 16492.76];
  function layout() {
    const { ticks, scale } = paretoCostScale(costs, 368);
    return { ticks, positions: [...ticks, ...costs].map(scale) };
  }

  const server = layout();
  const log10 = Math.log10;
  t.mock.method(Math, 'log10', (x) =>
    x === 1987.33 ? log10(x) + 2 * Number.EPSILON : log10(x),
  );
  assert.deepEqual(layout(), server);
});
