import test from 'node:test';
import assert from 'node:assert/strict';
import { eggGainOf, eggMultOf, crownGainOf, crownMultOf, clampNum, BAL } from '../src/balance.js';
test('egg gain is capped relative to owned eggs and needs a long enough run', () => {
  assert.equal(eggGainOf(1e30, 0, 100, 1e9), 4 + 15);
  assert.equal(eggGainOf(1e8, 0, 0, 5), 0);
  assert.ok(eggGainOf(1e12, 0, 0, 1e9) >= 1);
});
test('multipliers stay sane and finite', () => {
  assert.ok(eggMultOf(1e6) < 1e6);
  assert.ok(crownMultOf(1000) < 1000);
  assert.equal(crownGainOf(0), 0);
  assert.equal(clampNum(Infinity), BAL.CAP);
  assert.equal(clampNum(NaN), 0);
  assert.equal(clampNum(-5), 0);
});
