import type { Food } from './foods.ts';
import type { Nutrients, Total } from './nutrients.ts';
import type { Plan } from './targets.ts';

export function exerciseKcal(met: number, weightKg: number, minutes: number): number {
  return Math.round((met * weightKg * minutes) / 60);
}

const dayNumber = (day: string): number => Date.parse(`${day}T00:00:00Z`) / 86_400_000;

export function adaptiveTdee(
  intake: { day: string; kcal: number }[],
  weights: { day: string; kg: number }[],
): number | null {
  if (weights.length < 2) return null;
  const sorted = [...weights].sort((a, b) => a.day.localeCompare(b.day));
  const first = sorted[0];
  const last = sorted[sorted.length - 1];
  const days = dayNumber(last.day) - dayNumber(first.day);
  const window = intake.filter((d) => d.day >= first.day && d.day <= last.day);
  if (days < 14 || window.length < 14) return null;
  const average = window.reduce((s, d) => s + d.kcal, 0) / window.length;
  return Math.round(average - ((last.kg - first.kg) * 7700) / days);
}

export type OffProduct = {
  product_name?: string;
  serving_quantity?: number | string;
  nutriments?: Record<string, number | string | undefined>;
};

export function productToFood(code: string, product: OffProduct): Food | null {
  const source = product.nutriments ?? {};
  const read = (key: string, factor = 1): number | null => {
    const raw = source[`${key}_100g`];
    const n = raw === undefined || raw === '' ? NaN : Number(raw);
    return Number.isFinite(n) && n >= 0 ? n * factor : null;
  };
  const per100: Nutrients = {
    kcal: read('energy-kcal'),
    protein: read('proteins'),
    carb: read('carbohydrates'),
    fat: read('fat'),
    satFat: read('saturated-fat'),
    sugar: read('sugars'),
    fiber: read('fiber'),
    // Open Food Facts reports these in grams.
    sodium: read('sodium', 1000),
    cholesterol: read('cholesterol', 1000),
  };
  if (per100.kcal === null) return null;
  return {
    id: `barcode:${code}`,
    name: product.product_name?.trim() || `สินค้า ${code}`,
    aliases: [],
    per100,
    serving: Number(product.serving_quantity) || 100,
    units: {},
    origin: 'barcode',
  };
}

export type Topic = 'today' | 'protein' | 'sodium' | 'sugar';

export function coachReply(topic: Topic, plan: Plan, total: Total): string {
  const n = (v: number) => Math.round(v);
  const { values } = total;
  const gap = (key: 'protein' | 'fiber' | 'sodium' | 'sugar') =>
    total.missing[key] > 0 ? ' (บางรายการไม่มีข้อมูล ยอดจริงอาจสูงกว่านี้)' : '';
  if (topic === 'protein') {
    const left = plan.proteinG - n(values.protein);
    return left > 0
      ? `วันนี้ยังขาดโปรตีน ${left} g จากเป้า ${plan.proteinG} g ลองเพิ่มอกไก่ ปลา ไข่ หรือเต้าหู้${gap('protein')}`
      : `โปรตีนครบเป้า ${plan.proteinG} g แล้ว`;
  }
  if (topic === 'sodium') {
    if (values.sodium > plan.sodiumMg) {
      return `โซเดียม ${n(values.sodium)} mg เกินเพดาน ${plan.sodiumMg} mg มื้อถัดไปเลี่ยงน้ำซุปและน้ำจิ้ม`;
    }
    return total.missing.sodium > 0
      ? `โซเดียมเท่าที่ทราบ ${n(values.sodium)} mg มีบางรายการไม่มีข้อมูล จึงบอกยอดคงเหลือไม่ได้`
      : `โซเดียมยังเหลือ ${n(plan.sodiumMg - values.sodium)} mg`;
  }
  if (topic === 'sugar') {
    if (values.sugar > plan.sugarG) {
      return `น้ำตาล ${n(values.sugar)} g เกิน ${plan.sugarG} g ลองเลือกเครื่องดื่มไม่หวาน`;
    }
    return total.missing.sugar > 0
      ? `น้ำตาลเท่าที่ทราบ ${n(values.sugar)} g มีบางรายการไม่มีข้อมูล จึงบอกยอดคงเหลือไม่ได้`
      : `น้ำตาลยังเหลือ ${n(plan.sugarG - values.sugar)} g`;
  }
  const left = plan.kcal - n(values.kcal);
  return left >= 0
    ? `กินไป ${n(values.kcal)} kcal เหลืออีก ${left} kcal ใยอาหาร ${n(values.fiber)}/${plan.fiberG} g${gap('fiber')}`
    : `วันนี้เกินเป้า ${-left} kcal ไม่เป็นไร กลับมากินตามเป้าพรุ่งนี้ ไม่ต้องอดชดเชย`;
}
