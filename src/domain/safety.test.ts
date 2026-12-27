import assert from 'node:assert/strict';
import { test } from 'node:test';

import { adaptiveTdee } from './insights.ts';
import { parseMeal } from './parse.ts';
import { computePlan, resolvePlan, suggestTarget, type Profile } from './targets.ts';

const male: Profile = {
  sex: 'male', age: 30, heightCm: 170, weightKg: 75, activity: 'light', goal: 'lose',
  rateKgPerWeek: 0.5, pregnant: false, eatingDisorder: false,
};

test('a custom target recomputes macros and saturated fat', () => {
  const plan = resolvePlan(male, 2000);
  assert.deepEqual([plan.kcal, plan.fatG, plan.carbG, plan.satFatG], [2000, 56, 255, 22]);
});

test('a custom target cannot bypass the no-deficit rule or the floor', () => {
  const teen = { ...male, age: 17 };
  assert.equal(resolvePlan(teen, 1500).kcal, computePlan(teen).kcal);
  assert.equal(resolvePlan(male, 900).kcal, 1500);
  assert.equal(suggestTarget(1600, male), 1500);
});

test('the suggested target uses the formula deficit, so it does not spiral', () => {
  assert.equal(suggestTarget(2100, male), 1550);
});

test('intake outside the weighing window is ignored', () => {
  const day = (m: number, d: number) => `2026-0${m}-${String(d).padStart(2, '0')}`;
  const old = Array.from({ length: 14 }, (_, i) => ({ day: day(1, i + 1), kcal: 4000 }));
  const recent = Array.from({ length: 15 }, (_, i) => ({ day: day(3, i + 1), kcal: 1800 }));
  const weights = [{ day: day(3, 1), kg: 75 }, { day: day(3, 15), kg: 74 }];
  assert.equal(adaptiveTdee([...old, ...recent], weights), 2350);
});

test('a name that only starts like a known food is not taken for it', () => {
  const [rice, corn, unknown] = parseMeal('ข้าว 1 ทัพพี, ข้าวโพด 100 กรัม, ข้าวแปลกมาก 100 กรัม');
  assert.equal(rice.food?.id, 'rice');
  assert.equal(corn.food?.id, 'corn');
  assert.equal(unknown.food, null);
});
