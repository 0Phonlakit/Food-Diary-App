import assert from 'node:assert/strict';
import { test } from 'node:test';

import { bmi, bodyFatNavy, computePlan, type Profile } from './targets.ts';

const male: Profile = {
  sex: 'male',
  age: 30,
  heightCm: 170,
  weightKg: 75,
  activity: 'light',
  goal: 'lose',
  rateKgPerWeek: 0.5,
  pregnant: false,
  eatingDisorder: false,
};

test('worked example matches the design document', () => {
  const plan = computePlan(male);
  assert.equal(Math.round(plan.bmr), 1668);
  assert.equal(Math.round(plan.tdee), 2293);
  assert.equal(plan.kcal, 1740);
  assert.deepEqual([plan.proteinG, plan.fatG, plan.carbG], [120, 48, 206]);
  assert.equal(Math.round(bmi(75, 170) * 10) / 10, 26);
});

test('body fat uses the US Navy formula and switches BMR to Katch-McArdle', () => {
  const pct = bodyFatNavy({ sex: 'male', heightCm: 170, waistCm: 85, neckCm: 38 });
  assert.equal(Math.round(pct! * 10) / 10, 17.8);
  const plan = computePlan({ ...male, bodyFatPct: 17.8 });
  assert.equal(Math.round(plan.bmr), Math.round(370 + 21.6 * 75 * (1 - 0.178)));
});

test('female body fat needs a hip measurement', () => {
  assert.equal(bodyFatNavy({ sex: 'female', heightCm: 160, waistCm: 70, neckCm: 32 }), null);
});

test('calorie floor applies', () => {
  const plan = computePlan({ ...male, sex: 'female', weightKg: 50, heightCm: 155, activity: 'sedentary', rateKgPerWeek: 0.75 });
  assert.equal(plan.kcal, 1200);
  assert.ok(plan.warnings.includes('floor'));
});

test('no deficit for under 18, pregnancy, eating disorder or low BMI', () => {
  for (const patch of [{ age: 17 }, { pregnant: true }, { eatingDisorder: true }, { weightKg: 52 }]) {
    const plan = computePlan({ ...male, ...patch });
    assert.equal(plan.kcal, Math.round(plan.tdee / 10) * 10, JSON.stringify(patch));
    assert.ok(plan.warnings.includes('noDeficit'));
  }
});
