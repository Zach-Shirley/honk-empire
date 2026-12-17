import test from 'node:test';
import assert from 'node:assert/strict';
import { CHAPTERS, advance } from '../src/chronicle.js';

const state = o => ({ clicks: 0, b: Array(18).fill(0), lifetime: 0, upg: new Set(), ach: new Set(), mig: { stars: {}, flown: 0 }, golds: 0, chalWon: 0, rebirths: 0, perks: {}, eggs: 0, ascensions: 0, crowns: 0, ...o });

test('chapters advance in order and never go back', () => {
  assert.equal(advance(0, state()), 0);
  const first = state({ clicks: 50, lifetime: 1000, b: [1, ...Array(17).fill(0)] });
  assert.equal(advance(0, first), 1);
  assert.equal(advance(5, state()), 5);
  assert.equal(advance(undefined, state()), 0);
  assert.equal(advance(99, state()), CHAPTERS.length);
});

test('a finished game completes every chapter', () => {
  const stars = Object.fromEntries(Array.from({ length: 12 }, (_, i) => ['p' + i, 3]));
  const all = state({ clicks: 1e7, b: Array(18).fill(200), lifetime: 1e30, upg: new Set(Array.from({ length: 99 }, (_, i) => i)), ach: new Set(Array.from({ length: 150 }, (_, i) => i)), mig: { stars, flown: 40 }, golds: 9, chalWon: 99, rebirths: 99, perks: { head: 1 }, eggs: 5000, ascensions: 9, crowns: 40 });
  assert.equal(advance(0, all), CHAPTERS.length);
});
