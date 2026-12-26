import assert from 'node:assert/strict';
import { test } from 'node:test';

import { DISH_NAMES } from '../../server/dishes.ts';
import { FOODS } from './foods.ts';

test('the scan server offers exactly the dishes the app knows', () => {
  assert.deepEqual(DISH_NAMES, FOODS.flatMap((f) => (f.english ? [f.english] : [])));
});
