import assert from 'node:assert/strict';
import { test } from 'node:test';

import { adaptiveTdee, coachReply, exerciseKcal, productToFood } from './insights.ts';
import { computePlan } from './targets.ts';
import { sum } from './nutrients.ts';

test('exercise energy is MET x kg x hours', () => {
  assert.equal(exerciseKcal(8, 75, 30), 300);
});

test('adaptive TDEE needs 14 days and follows the weight trend', () => {
  const days = Array.from({ length: 15 }, (_, i) => ({ day: `2026-01-${String(i + 1).padStart(2, '0')}`, kcal: 1800 }));
  const weights = [{ day: '2026-01-01', kg: 75 }, { day: '2026-01-15', kg: 74 }];
  assert.equal(adaptiveTdee(days.slice(0, 10), weights), null);
  assert.equal(adaptiveTdee(days, weights), 2350);
});

test('barcode product converts sodium to mg and keeps unknowns empty', () => {
  const food = productToFood('123', {
    product_name: 'นมถั่วเหลือง',
    serving_quantity: '250',
    nutriments: { 'energy-kcal_100g': 45, proteins_100g: 3, carbohydrates_100g: 5, fat_100g: 1.5, sodium_100g: 0.05 },
  })!;
  assert.equal(food.per100.sodium, 50);
  assert.equal(food.per100.fiber, null);
  assert.equal(food.serving, 250);
  assert.equal(productToFood('1', { product_name: 'x', nutriments: {} }), null);
});

test('coach answers from the day totals', () => {
  const plan = computePlan({ sex: 'male', age: 30, heightCm: 170, weightKg: 75, activity: 'light', goal: 'lose', rateKgPerWeek: 0.5, pregnant: false, eatingDisorder: false });
  assert.match(coachReply('protein', plan, sum([])), /120 g/);
});

test('coach does not promise a remaining allowance when values are missing', () => {
  const plan = computePlan({ sex: 'male', age: 30, heightCm: 170, weightKg: 75, activity: 'light', goal: 'lose', rateKgPerWeek: 0.5, pregnant: false, eatingDisorder: false });
  const total = sum([{ kcal: 300, protein: 10, carb: 40, fat: 9, satFat: null, sugar: null, fiber: null, sodium: null, cholesterol: null }]);
  for (const topic of ['sodium', 'sugar'] as const) {
    const reply = coachReply(topic, plan, total);
    assert.match(reply, /ไม่มีข้อมูล/);
    assert.doesNotMatch(reply, /ยังเหลือ/);
  }
});
