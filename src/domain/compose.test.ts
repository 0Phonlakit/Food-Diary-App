import assert from 'node:assert/strict';
import { test } from 'node:test';

import { composeFood, resolveFood } from './compose.ts';
import { foodById } from './foods.ts';
import { parseMeal } from './parse.ts';

const parts = (name: string) => composeFood(name)?.components?.map((c) => c.id).sort();

test('egg white is not counted as a whole boiled egg', () => {
  const [item] = parseMeal('ไข่ขาวต้ม 2 ฟอง');
  assert.equal(item.food?.name, 'ไข่ขาวต้ม');
  assert.equal(item.food?.per100.kcal, foodById('egg_white')!.per100.kcal);
  assert.equal(item.grams, 2 * foodById('egg_white')!.units['ฟอง']);
});

test('a soup is built from the typed ingredients only', () => {
  const [item] = parseMeal('แกงจืดสาหร่าย');
  assert.equal(item.food?.name, 'แกงจืดสาหร่าย');
  assert.equal(item.composed, true);
  assert.deepEqual(parts('แกงจืดสาหร่าย'), ['broth', 'seaweed']);
  assert.deepEqual(parts('แกงจืดสาหร่ายใส่หมูสับ'), ['broth', 'minced_pork', 'seaweed']);
});

test('cooking words add what the method needs', () => {
  assert.deepEqual(parts('ผัดคะน้าหมูกรอบ'), ['kale', 'oil', 'pork_belly', 'sauce']);
  assert.deepEqual(parts('ข้าวผัดกุ้ง'), ['oil', 'rice', 'sauce', 'shrimp']);
  for (const name of ['ผัดคะน้าหมูกรอบ', 'ข้าวผัดกุ้ง', 'แกงจืดตำลึง']) {
    assert.equal(composeFood(name)!.components!.reduce((s, c) => s + c.percent, 0), 100, name);
  }
});

test('an unknown word leaves the item unmatched instead of picking a similar dish', () => {
  for (const name of ['แกงจืดมะเฟืองยักษ์', 'ไข่ปลาคาเวียร์ต้ม', 'ผัดไทยไม่ใส่ไข่']) {
    const [item] = parseMeal(name);
    assert.equal(item.food, null, name);
  }
});

test('a composed food can be opened again by its id', () => {
  const food = composeFood('แกงจืดสาหร่าย')!;
  assert.equal(resolveFood(food.id)?.name, 'แกงจืดสาหร่าย');
  assert.equal(resolveFood('rice')?.id, 'rice');
});

test('a known dish still uses its own record', () => {
  assert.equal(parseMeal('แกงจืด')[0].food?.id, 'clear_soup');
  assert.equal(parseMeal('ไข่ต้ม')[0].food?.id, 'egg');
});
