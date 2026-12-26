import assert from 'node:assert/strict';
import { test } from 'node:test';

import { FOODS, IS_MOCK, foodById, foodByEnglishName, searchFoods, sourceLabel, withRecipe } from './foods.ts';
import { dayKey, scale, sum } from './nutrients.ts';
import { OFFICIAL } from './official.ts';
import { parseMeal } from './parse.ts';

const SENTENCE =
  'ข้าว 3 ทัพพี, ไก่ย่างไม่มีหนังไก่ 50 กรัม, อกไก่ 0.1 กิโลกรัม, ต้มจืดผักกาดขาวใส่เต้าหู้ขาว หมูสับ และเลือดหมู รวม 130 กรัม, น้ำซุปต้มจืดผักกาด 5 ช้อนชา';

test('the five-item sentence parses into five matched items', () => {
  const items = parseMeal(SENTENCE);
  assert.deepEqual(
    items.map((i) => [i.food?.id, i.grams]),
    [['rice', 180], ['grilled_chicken_skinless', 50], ['chicken_breast', 100], ['soup_cabbage_tofu_pork', 130], ['broth', 25]],
  );
  const total = sum(items.map((i) => scale(i.food!.per100, i.grams!)));
  assert.ok(total.values.kcal > 0, String(total.values.kcal));
});

test('unknown food stays unmatched and no amount uses one serving', () => {
  const [unknown, plain] = parseMeal('ซูชิหน้าแปลก 2 ชิ้น\nข้าวสวย');
  assert.equal(unknown.food, null);
  assert.equal(plain.grams, foodById('rice')!.serving);
});

test('missing nutrients are counted, not treated as zero', () => {
  const half = { ...foodById('rice')!.per100, sugar: null };
  const total = sum([scale(half, 100), scale(foodById('rice')!.per100, 100)]);
  assert.equal(total.missing.sugar, 1);
  assert.equal(total.missing.kcal, 0);
});

test('every recipe resolves and every scan choice maps to a food', () => {
  for (const f of FOODS) assert.ok(f.per100.kcal !== null && f.per100.kcal >= 0, f.id);
  for (const name of ['green curry', 'pad thai', 'som tam (papaya salad)', 'banana in coconut milk']) {
    assert.ok(foodByEnglishName(name), name);
  }
  assert.equal(searchFoods('เขียวหวาน')[0].id, 'green_curry');
});

test('a food with a record uses the record values', () => {
  const dish = foodById('pad_thai')!;
  assert.equal(dish.origin, 'official');
  assert.equal(dish.per100.kcal, OFFICIAL.pad_thai.per100.kcal);
});

test('invented values are never attributed to a publisher', () => {
  if (!IS_MOCK) return;
  for (const f of FOODS) assert.match(sourceLabel(f), /ค่าจำลอง/, f.id);
});

test('a dish without a record is calculated from its ingredients, and a custom split stops being official', () => {
  const soup = foodById('soup_cabbage_tofu_pork')!;
  assert.equal(soup.origin, 'recipe');
  assert.ok(soup.per100.protein !== null);
  const custom = withRecipe(foodById('pad_thai')!, [{ id: 'rice_noodle', percent: 100 }]);
  assert.equal(custom.origin, 'recipe');
  assert.equal(custom.ref, undefined);
  assert.equal(custom.per100.kcal, foodById('rice_noodle')!.per100.kcal);
  assert.equal(foodById('broth')!.origin, 'estimate');
  assert.match(sourceLabel(soup), IS_MOCK ? /ค่าจำลอง/ : /ค่าประมาณ/);
});

test('a broad name never silently picks a different preparation', () => {
  const [belly, dip, noodle, potato] = parseMeal('หมูสามชั้น 50 กรัม, น้ำจิ้ม 20 กรัม, บะหมี่ 100 กรัม, มันฝรั่ง 80 กรัม');
  assert.equal(belly.food?.id, 'pork_belly_boiled');
  for (const item of [dip, noodle, potato]) assert.ok(!item.food || !item.exact, item.raw);
});

test('days are grouped by local date', () => {
  assert.equal(dayKey(new Date(2026, 0, 5, 0, 30)), '2026-01-05');
});
