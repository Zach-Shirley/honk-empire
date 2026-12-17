import test from 'node:test';
import assert from 'node:assert/strict';
import { STOPS, freshMig, blocked, cleanMig, migMult, flocks, starsTotal, MAX_STARS } from '../src/migrate.js';

test('places open in order and need enough honks', () => {
  const m = freshMig();
  assert.equal(blocked(m, 0, 0), 'honks');
  assert.equal(blocked(m, 0, 1e6), null);
  assert.match(blocked(m, 1, 1e30), /first/);
  m.trips.push({ id: 'reed', end: 1, total: 300 });
  assert.ok(blocked(m, 0, 1e30), 'no double booking');
});

test('a second flock and a bounded permanent bonus', () => {
  const m = freshMig();
  assert.equal(flocks(m), 1);
  for (const s of STOPS) m.stars[s.id] = MAX_STARS;
  assert.equal(flocks(m), 2);
  assert.equal(starsTotal(m), STOPS.length * MAX_STARS);
  assert.ok(migMult(m) < 1.75);
});

test('broken saves are repaired', () => {
  assert.deepEqual(cleanMig(undefined), freshMig());
  const m = cleanMig({ stars: { reed: 99, nope: 2, mill: NaN }, trips: [{ id: 'nope', end: 1, total: 1 }, { id: 'reed', end: null }], flown: 'x' });
  assert.deepEqual(m, { stars: { reed: 3 }, trips: [], flown: 0, backdrop: '' });
});

test('every place has its own scenery and postcard note', async () => {
  const { scene, SCENE_IDS } = await import('../src/scenes.js');
  assert.deepEqual(SCENE_IDS, STOPS.map(s => s.id));
  const art = STOPS.map(s => scene(s.id, 3).replace(/sky\d+/g, ''));
  assert.equal(new Set(art).size, STOPS.length);
  for (const a of art) assert.doesNotMatch(a, /undefined|NaN/);
  for (const s of STOPS) assert.ok(s.card, s.id);
});

test('each place has a souvenir, earned at three stars, one per slot', async () => {
  const { SOUVENIRS, SLOTS, cleanWear } = await import('../src/souvenirs.js');
  assert.deepEqual(SOUVENIRS.map(s => s.id).sort(), STOPS.map(s => s.id).sort());
  for (const s of SOUVENIRS) assert.ok(SLOTS.some(([k]) => k === s.slot), s.id);
  assert.deepEqual(cleanWear({ head: 'mill', face: 'mill', back: 'home', neck: 'nope' }, { mill: 3, home: 2 }), { head: 'mill' });
  assert.deepEqual(cleanWear(undefined, {}), {});
});
