import test from 'node:test';
import assert from 'node:assert';
import { fmt } from '../src/format.js';
import { ACHIEVEMENTS, BUILDINGS } from '../src/data.js';
test('fmt', () => {
  assert.equal(fmt(0), '0'); assert.equal(fmt(999), '999'); assert.equal(fmt(1500), '1.5K');
  assert.equal(fmt(2.5e6), '2.5M'); assert.equal(fmt(1e12), '1T'); assert.equal(fmt(1e60), '1.00e60');
});
test('data', () => { assert.equal(BUILDINGS.length, 14); assert.ok(ACHIEVEMENTS.length > 30); assert.equal(new Set(ACHIEVEMENTS.map(a => a.id)).size, ACHIEVEMENTS.length); });
