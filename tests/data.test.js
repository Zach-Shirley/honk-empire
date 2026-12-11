import test from 'node:test';
import assert from 'node:assert/strict';
import { PERKS, BEAK_MULT, AUTO_RATE, CLICK_UPGRADES, GLOBAL_UPGRADES, buildingUpgrades } from '../src/data.js';

test('perk tables have a value for every level you can buy', () => {
  const max = id => PERKS.find(p => p.id === id).costs.length;
  assert.equal(BEAK_MULT.length, max('beak') + 1);
  assert.equal(AUTO_RATE.length, max('auto') + 1);
  for (const p of PERKS) for (let l = 1; l <= p.costs.length; l++) assert.doesNotMatch(p.desc(l), /undefined|NaN/, `${p.id} level ${l}`);
});

test('no two upgrades share a description', () => {
  const all = [...CLICK_UPGRADES, ...GLOBAL_UPGRADES, ...buildingUpgrades()].map(u => u.desc);
  assert.equal(new Set(all).size, all.length);
});
