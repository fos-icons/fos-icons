import assert from 'node:assert/strict';
import test from 'node:test';
import { facts, oldNames, refresh } from '../scripts/public-pages.mjs';

test('facts come from the manifest', () => {
  const values = facts();
  assert.match(values.icons, /^\d{1,3}(,\d{3})*$/);
  assert.match(values['icons-about'], /^about \d/);
  assert.match(values.version, /^\d+\.\d+\.\d+$/);
});

test('refresh fills facts and reports stale ones', () => {
  const values = { icons: '2,018' };
  const stale = 'Has <!-- fact:icons -->1,990<!-- /fact --> icons.';
  const result = refresh(stale, values);
  assert.equal(result.text, 'Has <!-- fact:icons -->2,018<!-- /fact --> icons.');
  assert.deepEqual(result.problems, ['`icons` says 1,990, should be 2,018']);
  assert.deepEqual(refresh(result.text, values).problems, []);
  assert.deepEqual(refresh('<!-- fact:nope -->1<!-- /fact -->', values).problems, ['unknown fact `nope`']);
});

test('old style names are caught in prose but not in code or other words', () => {
  assert.equal(oldNames('Icons in Regular, Solid, and Duo Tone.').length, 2);
  assert.equal(oldNames('Hatched icons').length, 1);
  assert.deepEqual(oldNames('SolidJS uses `@fos-icons/solid`. Solid silhouettes stay. Duotone and Duocolor.'), []);
  assert.deepEqual(oldNames('```\nRegular, Solid\n```'), []);
});
