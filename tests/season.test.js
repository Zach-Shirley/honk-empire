import test from 'node:test';
import assert from 'node:assert/strict';
import { SEASONS, seasonOf, findGap } from '../src/season.js';

test('every month has a season with everything it needs', () => {
  const months = Array.from({ length: 12 }, (_, m) => seasonOf(m));
  assert.deepEqual(months, ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter']);
  for (const s of months) for (const k of ['drift', 'find', 'name', 'line']) assert.ok(SEASONS[s][k]);
  assert.ok(findGap(0) >= 60 && findGap(1) <= 180);
});
